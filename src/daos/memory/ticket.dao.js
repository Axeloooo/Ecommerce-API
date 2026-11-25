import fs from "fs";
import { ConflictError } from "../../errors/errors.js";

class TicketDao {
  #ticket;

  constructor() {
    this.#ticket = [];
  }

  async getTicketById(tid) {
    try {
      const data = fs.readFileSync("./src/database/ticket.json", "utf8");
      this.#ticket = JSON.parse(data);
      const ticket = this.#ticket.find((item) => item._id == tid);
      return ticket;
    } catch (err) {
      throw new Error(err);
    }
  }

  async getTicketsByEmail(email) {
    try {
      const data = fs.readFileSync("./src/database/ticket.json", "utf8");
      this.#ticket = JSON.parse(data);
      return this.#ticket.filter(
        (item) => item.purchaser == email && item.status !== "cancelled"
      );
    } catch (err) {
      throw new Error(err);
    }
  }

  async getTicketByPaymentIntent(paymentIntentId) {
    try {
      const data = fs.readFileSync("./src/database/ticket.json", "utf8");
      this.#ticket = JSON.parse(data);
      return this.#ticket.find(
        (item) => item.payment_intent === paymentIntentId
      );
    } catch (err) {
      throw new Error(err);
    }
  }

  async updateTicketStatus(tid, status) {
    try {
      const data = fs.readFileSync("./src/database/ticket.json", "utf8");
      this.#ticket = JSON.parse(data);
      const ticket = this.#ticket.find((item) => item._id == tid);
      if (!ticket) {
        return null;
      }
      ticket.status = status;
      fs.writeFileSync(
        "./src/database/ticket.json",
        JSON.stringify(this.#ticket),
        "utf8"
      );
      return ticket;
    } catch (err) {
      throw new Error(err);
    }
  }

  async postTicket(ticket) {
    try {
      const data = fs.readFileSync("./src/database/ticket.json", "utf8");
      this.#ticket = JSON.parse(data);
      if (
        ticket.payment_intent &&
        this.#ticket.some((item) => item.payment_intent === ticket.payment_intent)
      ) {
        throw new ConflictError("Payment has already been used.");
      }
      const newTicket = {
        _id: this.#ticket.length + 1,
        code: ticket.code,
        purchase_datetime: ticket.purchase_datetime,
        amount: ticket.amount,
        purchaser: ticket.purchaser,
        payment_intent: ticket.payment_intent,
        status: ticket.status,
      };
      this.#ticket.push(newTicket);
      fs.writeFileSync(
        "./src/database/ticket.json",
        JSON.stringify(this.#ticket),
        "utf8"
      );
      return newTicket;
    } catch (err) {
      if (err instanceof ConflictError) throw err;
      throw new Error(err);
    }
  }
}

export const memoryTicketDao = new TicketDao();
