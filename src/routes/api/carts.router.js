import { Router } from "express";
import * as cartController from "../../controllers/api/cart.controller.js";
import {
  requireAdmin,
  requireCartOwner,
} from "../../middlewares/authorization.middleware.js";

export const cartsApiRouter = Router();

cartsApiRouter.get("/", requireAdmin, cartController.getCarts);

cartsApiRouter.get("/profile/receipts", cartController.getTicketsByEmail);

cartsApiRouter.get("/:cid", requireCartOwner, cartController.getCartById);

cartsApiRouter.post("/", requireAdmin, cartController.postCart);

cartsApiRouter.post(
  "/:cid/product/:pid",
  requireCartOwner,
  cartController.postProductInCartById
);

cartsApiRouter.post(
  "/:cid/purchase",
  requireCartOwner,
  cartController.postPurchase
);

cartsApiRouter.put("/:cid", requireCartOwner, cartController.putCartById);

cartsApiRouter.put(
  "/:cid/product/:pid",
  requireCartOwner,
  cartController.putProductInCartById
);

cartsApiRouter.delete("/:cid", requireCartOwner, cartController.deleteCartById);

cartsApiRouter.delete(
  "/:cid/product/:pid",
  requireCartOwner,
  cartController.deleteProductInCartById
);
