import supertest from "supertest";
import mongoose from "mongoose";

import { app, server } from "../src/app/app.js";
import { after } from "mocha";

import { productModel } from "../src/daos/mongo/product.dao.js";
import { userModel } from "../src/daos/mongo/user.dao.js";
import { cartModel } from "../src/daos/mongo/cart.dao.js";
import { ticketModel } from "../src/daos/mongo/ticket.dao.js";
import { createHash } from "../src/utils/encrypt.util.js";

export const http = supertest.agent(app);

after(async () => {
  await productModel.deleteMany({});
  await userModel.deleteMany({});
  await cartModel.deleteMany({});
  await ticketModel.deleteMany({});
  await mongoose.connection.close();
  server.close();
});

export async function endOfProductTest() {
  await productModel.deleteMany({});
}

export async function endOfUserTest() {
  await userModel.deleteMany({});
}

const TEST_PASSWORD = "test-password-123";

/**
 * Creates a user (with its own cart) directly in the database and returns a
 * supertest agent that is logged in as that user.
 */
export async function createLoggedInUser({ email, role = "user" } = {}) {
  const userEmail =
    email || `${role}-${new mongoose.Types.ObjectId().toString()}@test.com`;
  const cart = await cartModel.create({ products: [] });
  const user = await userModel.create({
    first_name: "Test",
    last_name: role,
    email: userEmail,
    age: 30,
    password: createHash(TEST_PASSWORD),
    role: role,
    cid: String(cart._id),
  });
  const agent = supertest.agent(app);
  await agent
    .post("/api/sessions/login")
    .send({ email: userEmail, password: TEST_PASSWORD })
    .expect(200);
  return { agent, user, cid: String(cart._id) };
}
