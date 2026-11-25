import { Router } from "express";
import * as usersController from "../../controllers/api/users.controller.js";
import { requireAdmin } from "../../middlewares/authorization.middleware.js";

export const usersApiRouter = Router();

usersApiRouter.get("/", requireAdmin, usersController.getAllUsers);
