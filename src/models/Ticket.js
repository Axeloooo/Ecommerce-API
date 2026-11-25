export class Ticket {
  #code;
  #purchase_datetime;
  #amount;
  #purchaser;
  #payment_intent;
  #status;

  constructor({
    code: code,
    purchase_datetime: purchase_datetime,
    amount: amount,
    purchaser: purchaser,
    payment_intent: payment_intent,
    status: status,
  }) {
    this.#code = code;
    this.#purchase_datetime = purchase_datetime;
    this.#amount = amount;
    this.#purchaser = purchaser;
    this.#payment_intent = payment_intent;
    this.#status = status;
  }

  get code() {
    return this.#code;
  }

  set code(code) {
    this.#code = code;
  }

  get purchase_datetime() {
    return this.#purchase_datetime;
  }

  set purchase_datetime(purchase_datetime) {
    this.#purchase_datetime = purchase_datetime;
  }

  get amount() {
    return this.#amount;
  }

  set amount(amount) {
    this.#amount = amount;
  }

  get purchaser() {
    return this.#purchaser;
  }

  set purchaser(purchaser) {
    this.#purchaser = purchaser;
  }

  get payment_intent() {
    return this.#payment_intent;
  }

  set payment_intent(payment_intent) {
    this.#payment_intent = payment_intent;
  }

  get status() {
    return this.#status;
  }

  set status(status) {
    this.#status = status;
  }
}
