import { Router } from "express";
import * as userController from "./user.controller.js"
import { protect } from "../../middleware/auth.middleware.js";
import { validateRequest } from "../../middleware/validation.middleware.js";
import { updateMyAccountSchema, updateMyPasswordSchema } from "../auth/auth.validation.js";

const userRouter = Router();

userRouter.use(protect);

userRouter.get("/me", userController.getMyAccount);
userRouter.post("/logout", userController.logout);
userRouter.patch("/update-info", validateRequest(updateMyAccountSchema), userController.updateMyAccount);
userRouter.patch("/update-password", validateRequest(updateMyPasswordSchema), userController.updateMyPassword);
userRouter.delete("/delete-account", userController.deleteMyAccount);

export default userRouter;
