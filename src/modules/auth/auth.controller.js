import { Router } from "express";
import * as authService from "./auth.service.js";
import * as authVal from "./auth.validation.js";
import { validateRequest } from "../../middleware/validation.middleware.js";

const authRouter = Router();

authRouter.post("/register", validateRequest(authVal.registerSchema), authService.register);
authRouter.post("/login", validateRequest(authVal.loginSchema), authService.login);

authRouter.post("/forgot-password", validateRequest(authVal.emailSchema), authService.forgotPassword);
authRouter.post("/verify-otp", validateRequest(authVal.otpSchema), authService.verifyOtp);
authRouter.post("/resend-otp", validateRequest(authVal.emailSchema), authService.resendOtp);
authRouter.patch("/reset-password", validateRequest(authVal.resetPasswordSchema), authService.resetPassword);

authRouter.post("/refresh-token", validateRequest(authVal.refreshTokenSchema), authService.refreshToken);



export default authRouter;
