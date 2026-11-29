import { after, afterEach, before, beforeEach, describe, it } from "mocha";
import { assert } from "chai";
import supertest from "supertest";

import { app } from "../../src/app/app.js";
import { createLoggedInUser } from "../config.test.js";
import { productModel } from "../../src/daos/mongo/product.dao.js";
import { cartModel } from "../../src/daos/mongo/cart.dao.js";
import { ticketModel } from "../../src/daos/mongo/ticket.dao.js";
import { userModel } from "../../src/daos/mongo/user.dao.js";
import { paymentService } from "../../src/services/payment.service.js";

// Regression tests for the security review findings.

async function createProduct(fields = {}) {
  return productModel.create({
    title: "Zelda",
    description: "Videogame",
    code: "zelda-1",
    price: 25.5,
    stock: 5,
    category: "games",
    thumbnails: [],
    ...fields,
  });
}

async function fillCart(cid, items) {
  await cartModel.findByIdAndUpdate(cid, { products: items });
}

describe("Security review regressions", () => {
  let user;
  let otherUser;
  let admin;

  before(async () => {
    user = await createLoggedInUser();
    otherUser = await createLoggedInUser();
    admin = await createLoggedInUser({ role: "admin" });
  });

  beforeEach(async () => {
    await productModel.deleteMany({});
    await ticketModel.deleteMany({});
    await fillCart(user.cid, []);
    await fillCart(otherUser.cid, []);
  });

  describe("Authentication", () => {
    it("does not let anonymous requests reach the API", async () => {
      const response = await supertest(app).get("/api/products");
      assert.equal(response.status, 302);
      assert.equal(response.header.location, "/auth/login");
    });
  });

  describe("Product writes need the admin role", () => {
    it("rejects product creation by a regular user", async () => {
      const response = await user.agent
        .post("/api/products")
        .send({ title: "Free game", price: 0, stock: 100 });
      assert.equal(response.status, 403);
      assert.equal(await productModel.countDocuments(), 0);
    });

    it("rejects price changes by a regular user", async () => {
      const product = await createProduct();
      const response = await user.agent
        .put(`/api/products/${product._id}`)
        .send({ price: 0.01 });
      assert.equal(response.status, 403);
      const stored = await productModel.findById(product._id).lean();
      assert.equal(stored.price, 25.5);
    });

    it("rejects product deletion by a regular user", async () => {
      const product = await createProduct();
      const response = await user.agent.delete(`/api/products/${product._id}`);
      assert.equal(response.status, 403);
      assert.isNotNull(await productModel.findById(product._id));
    });

    it("rejects invalid prices and stock, even from an admin", async () => {
      const product = await createProduct();
      for (const body of [
        { price: -5 },
        { price: "1" },
        { stock: -1 },
        { stock: 1.5 },
        { title: { $gt: "" } },
      ]) {
        const response = await admin.agent
          .put(`/api/products/${product._id}`)
          .send(body);
        assert.equal(response.status, 400, JSON.stringify(body));
      }
      const stored = await productModel.findById(product._id).lean();
      assert.equal(stored.price, 25.5);
      assert.equal(stored.stock, 5);
    });

    it("only updates whitelisted product fields", async () => {
      const product = await createProduct();
      const otherId = "64b000000000000000000000";
      const response = await admin.agent
        .put(`/api/products/${product._id}`)
        .send({ stock: 7, _id: otherId, injected: "yes" });
      assert.equal(response.status, 200);
      const stored = await productModel.findById(product._id).lean();
      assert.equal(stored.stock, 7);
      assert.notProperty(stored, "injected");
    });
  });

  describe("Carts are only reachable by their owner", () => {
    it("rejects reading another user's cart", async () => {
      const response = await user.agent.get(`/api/carts/${otherUser.cid}`);
      assert.equal(response.status, 403);
    });

    it("rejects changing another user's cart", async () => {
      const product = await createProduct();
      const responses = await Promise.all([
        user.agent.post(`/api/carts/${otherUser.cid}/product/${product._id}`),
        user.agent
          .put(`/api/carts/${otherUser.cid}`)
          .send([{ product: String(product._id), quantity: 1 }]),
        user.agent.delete(`/api/carts/${otherUser.cid}`),
        user.agent.post(`/api/carts/${otherUser.cid}/purchase`).send({
          paymentIntentId: "pi_other",
        }),
      ]);
      responses.forEach((response) => assert.equal(response.status, 403));
      const cart = await cartModel.findById(otherUser.cid).lean();
      assert.lengthOf(cart.products, 0);
    });

    it("lets a user read and change their own cart", async () => {
      const product = await createProduct();
      const added = await user.agent.post(
        `/api/carts/${user.cid}/product/${product._id}`
      );
      assert.equal(added.status, 201);
      const response = await user.agent.get(`/api/carts/${user.cid}`);
      assert.equal(response.status, 200);
      assert.lengthOf(response.body.products, 1);
    });

    it("only lets admins list every cart", async () => {
      assert.equal((await user.agent.get("/api/carts")).status, 403);
      assert.equal((await admin.agent.get("/api/carts")).status, 200);
    });
  });

  describe("Cart quantities must be positive integers", () => {
    it("rejects negative and fractional quantities", async () => {
      const product = await createProduct();
      await fillCart(user.cid, [{ product: product._id, quantity: 1 }]);
      for (const quantity of [-3, 0, 1.5, "2"]) {
        const response = await user.agent
          .put(`/api/carts/${user.cid}/product/${product._id}`)
          .send({ quantity });
        assert.equal(response.status, 400, String(quantity));
      }
      const response = await user.agent
        .put(`/api/carts/${user.cid}`)
        .send([{ product: String(product._id), quantity: -10 }]);
      assert.equal(response.status, 400);
      const cart = await cartModel.findById(user.cid).lean();
      assert.equal(cart.products[0].quantity, 1);
    });

    it("accepts a valid quantity", async () => {
      const product = await createProduct();
      await fillCart(user.cid, [{ product: product._id, quantity: 1 }]);
      const response = await user.agent
        .put(`/api/carts/${user.cid}/product/${product._id}`)
        .send({ quantity: 3 });
      assert.equal(response.status, 200);
      const cart = await cartModel.findById(user.cid).lean();
      assert.equal(cart.products[0].quantity, 3);
    });
  });

  describe("User and order data", () => {
    it("only lets admins list users", async () => {
      assert.equal((await user.agent.get("/api/users")).status, 403);
      const response = await admin.agent.get("/api/users");
      assert.equal(response.status, 200);
      assert.notProperty(response.body.body.data[0], "password");
    });

    it("only returns the logged-in user's receipts", async () => {
      await ticketModel.create([
        {
          code: "mine",
          purchase_datetime: new Date(),
          amount: 10,
          purchaser: user.user.email,
        },
        {
          code: "theirs",
          purchase_datetime: new Date(),
          amount: 20,
          purchaser: otherUser.user.email,
        },
      ]);
      const response = await user.agent.get(
        `/api/carts/profile/receipts?email=${otherUser.user.email}`
      );
      assert.equal(response.status, 200);
      assert.deepEqual(
        response.body.map((ticket) => ticket.code),
        ["mine"]
      );
    });
  });

  describe("Admin role can't be self-assigned", () => {
    after(async () => {
      await userModel.deleteMany({ email: "adminCoder@coder.com" });
    });

    it("registers the old hardcoded admin credentials as a regular user", async () => {
      const response = await supertest(app)
        .post("/api/sessions/register")
        .send({
          firstName: "Mallory",
          lastName: "Test",
          email: "adminCoder@coder.com",
          age: 30,
          password: "adminCod3r123",
          role: "admin",
        });
      assert.equal(response.status, 200);
      const stored = await userModel
        .findOne({ email: "adminCoder@coder.com" })
        .lean();
      assert.equal(stored.role, "user");
    });
  });

  describe("Checkout requires a verified Stripe payment", () => {
    let product;
    let calls;

    function fakePaymentIntent(overrides = {}) {
      return {
        id: "pi_test_123",
        status: "succeeded",
        amount: 5100,
        currency: "cad",
        metadata: { cid: user.cid, uid: String(user.user._id) },
        ...overrides,
      };
    }

    beforeEach(async () => {
      product = await createProduct({ price: 25.5, stock: 5 });
      await fillCart(user.cid, [{ product: product._id, quantity: 2 }]);
      calls = { create: [], refund: [] };
      paymentService.createPaymentIntent = async (args) => {
        calls.create.push(args);
        return { id: "pi_test_123", client_secret: "pi_test_123_secret_x" };
      };
      paymentService.retrievePaymentIntent = async () => fakePaymentIntent();
      paymentService.refundPaymentIntent = async (id) => {
        calls.refund.push(id);
        return { id: "re_test" };
      };
    });

    afterEach(() => {
      delete paymentService.createPaymentIntent;
      delete paymentService.retrievePaymentIntent;
      delete paymentService.refundPaymentIntent;
    });

    async function stock() {
      return (await productModel.findById(product._id).lean()).stock;
    }

    it("computes the PaymentIntent amount on the server", async () => {
      const response = await user.agent
        .post("/api/payments/payment-intents?total=1")
        .send({ total: 1 });
      assert.equal(response.status, 200);
      assert.equal(response.body.client_secret, "pi_test_123_secret_x");
      assert.equal(response.body.amount, 51);
      assert.lengthOf(calls.create, 1);
      assert.equal(calls.create[0].amount, 5100);
      assert.equal(String(calls.create[0].cid), user.cid);
    });

    it("refuses to create a PaymentIntent for a cart that exceeds stock", async () => {
      await fillCart(user.cid, [{ product: product._id, quantity: 6 }]);
      const response = await user.agent.post("/api/payments/payment-intents");
      assert.equal(response.status, 409);
      assert.lengthOf(calls.create, 0);
    });

    it("rejects a purchase without a payment", async () => {
      const response = await user.agent
        .post(`/api/carts/${user.cid}/purchase`)
        .send({});
      assert.equal(response.status, 400);
      assert.equal(await stock(), 5);
      assert.equal(await ticketModel.countDocuments(), 0);
    });

    it("rejects a purchase whose payment hasn't succeeded", async () => {
      paymentService.retrievePaymentIntent = async () =>
        fakePaymentIntent({ status: "requires_payment_method" });
      const response = await user.agent
        .post(`/api/carts/${user.cid}/purchase`)
        .send({ paymentIntentId: "pi_test_123" });
      assert.equal(response.status, 400);
      assert.equal(await stock(), 5);
      assert.equal(await ticketModel.countDocuments(), 0);
    });

    it("rejects a payment made for another user's cart", async () => {
      paymentService.retrievePaymentIntent = async () =>
        fakePaymentIntent({
          metadata: { cid: otherUser.cid, uid: String(otherUser.user._id) },
        });
      const response = await user.agent
        .post(`/api/carts/${user.cid}/purchase`)
        .send({ paymentIntentId: "pi_test_123" });
      assert.equal(response.status, 403);
      assert.equal(await stock(), 5);
    });

    it("refunds and rejects when the amount paid doesn't match the cart", async () => {
      paymentService.retrievePaymentIntent = async () =>
        fakePaymentIntent({ amount: 100 });
      const response = await user.agent
        .post(`/api/carts/${user.cid}/purchase`)
        .send({ paymentIntentId: "pi_test_123" });
      assert.equal(response.status, 409);
      assert.deepEqual(calls.refund, ["pi_test_123"]);
      assert.equal(await stock(), 5);
      const receipts = await user.agent.get("/api/carts/profile/receipts");
      assert.lengthOf(receipts.body, 0);
    });

    it("completes a verified purchase once", async () => {
      const response = await user.agent
        .post(`/api/carts/${user.cid}/purchase`)
        .send({ paymentIntentId: "pi_test_123" });
      assert.equal(response.status, 201);
      assert.equal(response.body.amount, 51);
      assert.equal(response.body.purchaser, user.user.email);
      assert.equal(await stock(), 3);
      const cart = await cartModel.findById(user.cid).lean();
      assert.lengthOf(cart.products, 0);

      // Replaying the same payment must not create another order.
      await fillCart(user.cid, [{ product: product._id, quantity: 2 }]);
      const replay = await user.agent
        .post(`/api/carts/${user.cid}/purchase`)
        .send({ paymentIntentId: "pi_test_123" });
      assert.equal(replay.status, 409);
      assert.equal(await stock(), 3);
      assert.equal(await ticketModel.countDocuments(), 1);
      assert.lengthOf(calls.refund, 0);
    });
  });
});
