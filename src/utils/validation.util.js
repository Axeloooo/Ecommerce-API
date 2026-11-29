import { BadRequestError } from "../errors/errors.js";

export function isPositiveInteger(value) {
  return Number.isInteger(value) && value >= 1;
}

/**
 * Validates a cart quantity. Quantities must be whole numbers >= 1, so a
 * negative or fractional quantity can't lower the cart total.
 */
export function parseQuantity(value) {
  if (!isPositiveInteger(value)) {
    throw new BadRequestError("Quantity must be an integer greater than 0.");
  }
  return value;
}

/**
 * Validates the body of PUT /api/carts/:cid. Accepts either an array of
 * `{ product, quantity }` items or `{ products: [...] }`.
 */
export function parseCartProducts(body) {
  const items = Array.isArray(body) ? body : body && body.products;
  if (!Array.isArray(items)) {
    throw new BadRequestError("Cart products must be an array.");
  }
  return items.map((item) => {
    const product = item && item.product;
    if (
      (typeof product !== "string" || product.length === 0) &&
      typeof product !== "number"
    ) {
      throw new BadRequestError("Each cart item needs a product ID.");
    }
    return { product, quantity: parseQuantity(item.quantity) };
  });
}

const PRODUCT_FIELDS = {
  title: (v) => typeof v === "string",
  description: (v) => typeof v === "string",
  code: (v) => typeof v === "string" || Number.isFinite(v),
  category: (v) => typeof v === "string",
  price: (v) => typeof v === "number" && Number.isFinite(v) && v >= 0,
  stock: (v) => Number.isInteger(v) && v >= 0,
  status: (v) => typeof v === "boolean",
  thumbnails: (v) =>
    Array.isArray(v) && v.every((url) => typeof url === "string"),
};

/**
 * Keeps only the known product fields and checks their types, so request
 * bodies can't set arbitrary fields or invalid prices/stock.
 */
export function sanitizeProduct(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new BadRequestError("Product data must be an object.");
  }
  const product = {};
  for (const [field, isValid] of Object.entries(PRODUCT_FIELDS)) {
    if (body[field] === undefined) continue;
    if (!isValid(body[field])) {
      throw new BadRequestError(`Invalid value for product field '${field}'.`);
    }
    product[field] = field === "code" ? String(body[field]) : body[field];
  }
  if (partial && Object.keys(product).length === 0) {
    throw new BadRequestError("No valid product fields to update.");
  }
  return product;
}
