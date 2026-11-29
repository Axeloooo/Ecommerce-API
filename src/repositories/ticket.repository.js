import ticketDao from "../daos/factories/ticket.factory.js";

class TicketRepository {
  #ticketDao;

  constructor(ticketDao) {
    this.#ticketDao = ticketDao;
  }

  async getTicketById(tid) {
    try {
      const searchedTicket = await this.#ticketDao.getTicketById(tid);
      return searchedTicket;
    } catch (err) {
      throw new Error(err);
    }
  }

  async getTicketsByEmail(email) {
    return this.#ticketDao.getTicketsByEmail(email);
  }

  async getTicketByPaymentIntent(paymentIntentId) {
    return this.#ticketDao.getTicketByPaymentIntent(paymentIntentId);
  }

  async postTicket(ticket) {
    return this.#ticketDao.postTicket(ticket);
  }

  async updateTicketStatus(tid, status) {
    return this.#ticketDao.updateTicketStatus(tid, status);
  }
}

export const ticketRepository = new TicketRepository(ticketDao);
