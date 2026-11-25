import { Router } from "express";

import * as productController from "../../controllers/api/product.controller.js";
import { requireAdmin } from "../../middlewares/authorization.middleware.js";

export const productsApiRouter = Router();

productsApiRouter.get("/", productController.getProducts);

productsApiRouter.get("/:pid", productController.getProductById);

productsApiRouter.post("/", requireAdmin, productController.postProduct);

productsApiRouter.put("/:pid", requireAdmin, productController.putProduct);

productsApiRouter.delete(
  "/:pid",
  requireAdmin,
  productController.deleteProductById
);
