import { Schema, model } from "mongoose";
import { ConflictError } from "../../errors/errors.js";

class TicketDao {
  #ticketModel;

  constructor(ticketModel) {
    this.#ticketModel = ticketModel;
  }

  async getTicketById(tid) {
    try {
      const searchedTicket = await this.#ticketModel.findById(tid);
      return searchedTicket;
    } catch (err) {
      throw new Error(err);
    }
  }

  async getTicketsByEmail(email) {
    try {
      const res = await this.#ticketModel.find({
        purchaser: email,
        status: { $ne: "cancelled" },
      });
      return res;
    } catch (err) {
      console.error("Error in getTicketByEmail", err);
      throw err;
    }
  }

  async getTicketByPaymentIntent(paymentIntentId) {
    try {
      const res = await this.#ticketModel.findOne({
        payment_intent: paymentIntentId,
      });
      return res;
    } catch (err) {
      throw new Error(err);
    }
  }

  async postTicket(ticket) {
    try {
      const ticketCreated = await this.#ticketModel.create({
        code: ticket.code,
        purchase_datetime: ticket.purchase_datetime,
        amount: ticket.amount,
        purchaser: ticket.purchaser,
        payment_intent: ticket.payment_intent,
        status: ticket.status,
      });
      return ticketCreated;
    } catch (err) {
      // Duplicate payment_intent: this payment was already used for a ticket.
      if (err && err.code === 11000) {
        throw new ConflictError("Payment has already been used.");
      }
      throw new Error(err);
    }
  }

  async updateTicketStatus(tid, status) {
    try {
      const res = await this.#ticketModel.findByIdAndUpdate(
        tid,
        { status: status },
        { new: true }
      );
      return res;
    } catch (err) {
      throw new Error(err);
    }
  }
}

const ticketsCollection = "tickets";

const ticketSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
    },
    purchase_datetime: {
      type: Date,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    purchaser: {
      type: String,
      required: true,
    },
    // Stripe PaymentIntent the ticket was paid with. Unique so one payment
    // can only ever produce one ticket.
    payment_intent: {
      type: String,
      unique: true,
      sparse: true,
    },
    status: {
      type: String,
      enum: ["paid", "cancelled"],
    },
  },
  {
    versionKey: false,
  }
);

export const ticketModel = model(ticketsCollection, ticketSchema);

export const mongoTicketDao = new TicketDao(ticketModel);
