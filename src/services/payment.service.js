import Stripe from "stripe";
import { InternalServerError } from "../errors/errors.js";

export const PAYMENT_CURRENCY = "cad";

class PaymentService {
  #stripe;

  get #client() {
    if (!this.#stripe) {
      if (!process.env.STRIPE_SECRET_KEY) {
        throw new InternalServerError("Payments are not configured.");
      }
      this.#stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    }
    return this.#stripe;
  }

  /**
   * Creates a PaymentIntent for an amount the server computed (in cents).
   * The cart and user are stored in metadata so the purchase step can check
   * the payment belongs to that cart and user.
   */
  async createPaymentIntent({ amount, cid, user }) {
    try {
      return await this.#client.paymentIntents.create({
        amount: amount,
        currency: PAYMENT_CURRENCY,
        metadata: {
          cid: String(cid),
          uid: String(user._id),
          email: String(user.email),
        },
      });
    } catch (err) {
      console.error("Error in createPaymentIntent Service.", err.message);
      throw new InternalServerError("Error creating payment intent.");
    }
  }

  async retrievePaymentIntent(paymentIntentId) {
    try {
      return await this.#client.paymentIntents.retrieve(paymentIntentId);
    } catch (err) {
      console.error("Error in retrievePaymentIntent Service.", err.message);
      return null;
    }
  }

  async refundPaymentIntent(paymentIntentId) {
    return this.#client.refunds.create({ payment_intent: paymentIntentId });
  }
}

export const paymentService = new PaymentService();
