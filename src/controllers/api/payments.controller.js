import { cartService } from "../../services/cart.service.js";

export async function postPayment(req, res, next) {
  try {
    // The amount comes from the logged-in user's cart, never from the client.
    const response = await cartService.createPaymentIntent(req.user);
    res.status(200).send(response);
  } catch (err) {
    next(err);
  }
}
