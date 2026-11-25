import {
  InternalServerError,
  NotFoundError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  ValidationError,
} from "../errors/errors.js";

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  process.env.NODE_ENV === "DEV" ? console.error(err) : null;

  if (err instanceof BadRequestError || err instanceof ValidationError) {
    res.status(400).json(err.message);
  } else if (err instanceof UnauthorizedError) {
    res.status(401).json(err.message);
  } else if (err instanceof ForbiddenError) {
    res.status(403).json(err.message);
  } else if (err instanceof NotFoundError) {
    res.status(404).json(err.message);
  } else if (err instanceof ConflictError) {
    res.status(409).json(err.message);
  } else if (err instanceof InternalServerError) {
    res.status(500).json(err.message);
  } else {
    res.status(500).json(err.message);
  }
}
