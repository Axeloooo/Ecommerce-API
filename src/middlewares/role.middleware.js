import { cartRepository } from "../repositories/cart.repository.js";

// Every self-registered account is a regular user with its own cart.
// Admins are created out of band with `npm run create-admin`.
export async function role(req, res, next) {
  try {
    const { _id } = await cartRepository.postCart();
    req.body["cid"] = _id;
    req.body["role"] = "user";
    next();
  } catch (err) {
    next(err);
  }
}
