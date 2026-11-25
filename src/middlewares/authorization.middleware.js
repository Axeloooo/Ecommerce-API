import { ForbiddenError } from "../errors/errors.js";

export function isAdmin(user) {
  return Boolean(user) && user.role === "admin";
}

/**
 * Only lets users with the "admin" role through.
 * Must run after `authenticate`, which guarantees `req.user` is set.
 */
export function requireAdmin(req, res, next) {
  if (isAdmin(req.user)) {
    return next();
  }
  return next(new ForbiddenError("Forbidden"));
}

/**
 * Only lets a user act on their own cart (the `cid` stored on the user),
 * so a cart ID in the URL can't be used to read or change someone else's cart.
 */
export function requireCartOwner(req, res, next) {
  const ownCid = req.user && req.user.cid ? String(req.user.cid) : null;
  if (ownCid && ownCid === String(req.params.cid)) {
    return next();
  }
  return next(new ForbiddenError("Forbidden"));
}
