import { cartRepository } from "../repositories/cart.repository.js";
import { productRepository } from "../repositories/product.repository.js";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "../errors/errors.js";
import { isPositiveInteger } from "../utils/validation.util.js";

import { Ticket } from "../models/Ticket.js";

import { ticketRepository } from "../repositories/ticket.repository.js";
import { paymentService, PAYMENT_CURRENCY } from "./payment.service.js";

import { randomUUID } from "crypto";

class CartService {
  async getTicketsByEmail(req) {
    try {
      // Only ever return the logged-in user's own receipts.
      const email = req.user && req.user.email;
      if (!email) {
        throw new BadRequestError("User email is required.");
      }
      return await ticketRepository.getTicketsByEmail(email);
    } catch (err) {
      console.error("Error in getTicketsByEmail Service.");
      throw err;
    }
  }

  /**
   * Prices the cart from the products stored in the database. The client
   * never sends a total. Throws if the cart is empty, has invalid quantities
   * or prices, or asks for more than the available stock.
   */
  async quoteCart(cid) {
    const cart = await cartRepository.getCartById(cid);
    if (!cart) {
      throw new NotFoundError("Cart not found.");
    }
    if (!cart.products || cart.products.length === 0) {
      throw new BadRequestError("Cart is empty.");
    }

    const items = [];
    let total = 0;
    for (const item of cart.products) {
      const product = item.product;
      if (!product || !product._id) {
        throw new BadRequestError("Cart contains a product that no longer exists.");
      }
      if (!isPositiveInteger(item.quantity)) {
        throw new BadRequestError("Cart contains an invalid quantity.");
      }
      if (!Number.isFinite(product.price) || product.price < 0) {
        throw new BadRequestError(`Product ${product._id} has no valid price.`);
      }
      if (!(product.stock >= item.quantity)) {
        throw new ConflictError(`Not enough stock for ${product.title}.`);
      }
      items.push({ pid: product._id, quantity: item.quantity });
      total += product.price * item.quantity;
    }

    const amount = Math.round(total * 100);
    if (amount <= 0) {
      throw new BadRequestError("Cart total must be greater than 0.");
    }
    return { items, amount };
  }

  /**
   * Creates the Stripe PaymentIntent for the logged-in user's own cart,
   * using the server-computed total.
   */
  async createPaymentIntent(user) {
    if (!user || !user.cid) {
      throw new BadRequestError("User has no cart.");
    }
    const { amount } = await this.quoteCart(user.cid);
    const paymentIntent = await paymentService.createPaymentIntent({
      amount,
      cid: user.cid,
      user,
    });
    return {
      id: paymentIntent.id,
      client_secret: paymentIntent.client_secret,
      amount: amount / 100,
      currency: PAYMENT_CURRENCY,
    };
  }

  /**
   * Completes a purchase only after checking with Stripe that the given
   * PaymentIntent succeeded, belongs to this cart and user, and paid exactly
   * the current cart total. Each PaymentIntent can create one ticket.
   */
  async postPurchase(req) {
    const { cid } = req.params;
    const user = req.user;
    const paymentIntentId = req.body && req.body.paymentIntentId;

    if (typeof paymentIntentId !== "string" || !paymentIntentId.startsWith("pi_")) {
      throw new BadRequestError("A paymentIntentId is required.");
    }
    if (!user || !user.email) {
      throw new BadRequestError("Invalid purchase parameters.");
    }

    if (await ticketRepository.getTicketByPaymentIntent(paymentIntentId)) {
      throw new ConflictError("Payment has already been used.");
    }

    const paymentIntent = await paymentService.retrievePaymentIntent(
      paymentIntentId
    );
    if (!paymentIntent) {
      throw new BadRequestError("Payment not found.");
    }
    const metadata = paymentIntent.metadata || {};
    if (metadata.cid !== String(cid) || metadata.uid !== String(user._id)) {
      throw new ForbiddenError("Payment does not belong to this cart.");
    }
    if (paymentIntent.status !== "succeeded") {
      throw new BadRequestError("Payment has not been completed.");
    }
    if (paymentIntent.currency !== PAYMENT_CURRENCY) {
      throw new BadRequestError("Unexpected payment currency.");
    }

    // Claim the payment first: the unique payment_intent index means only one
    // request can get past this point for a given PaymentIntent.
    const ticket = await ticketRepository.postTicket(
      new Ticket({
        code: randomUUID(),
        purchase_datetime: new Date(),
        amount: paymentIntent.amount / 100,
        purchaser: user.email,
        payment_intent: paymentIntent.id,
        status: "paid",
      })
    );

    const decremented = [];
    try {
      const { items, amount } = await this.quoteCart(cid);
      if (amount !== paymentIntent.amount) {
        throw new ConflictError("Cart changed after payment.");
      }
      for (const item of items) {
        const updated = await productRepository.decrementStock(
          item.pid,
          item.quantity
        );
        if (!updated) {
          throw new ConflictError("Not enough stock to complete the purchase.");
        }
        decremented.push(item);
      }
    } catch (err) {
      const refunded = await this.#cancelPurchase(
        ticket,
        paymentIntent.id,
        decremented
      );
      const refundNote = refunded
        ? "Your payment has been refunded."
        : "Please contact support for a refund.";
      throw new ConflictError(`${err.message} ${refundNote}`);
    }

    await cartRepository.deleteCartById(cid);
    return ticket;
  }

  async #cancelPurchase(ticket, paymentIntentId, decremented) {
    for (const item of decremented) {
      await productRepository.incrementStock(item.pid, item.quantity);
    }
    // Keep the ticket (marked cancelled) so the PaymentIntent can't be reused.
    await ticketRepository.updateTicketStatus(ticket._id, "cancelled");
    try {
      await paymentService.refundPaymentIntent(paymentIntentId);
      return true;
    } catch (err) {
      console.error(
        `Refund failed for PaymentIntent ${paymentIntentId}:`,
        err.message
      );
      return false;
    }
  }
}

export const cartService = new CartService();
