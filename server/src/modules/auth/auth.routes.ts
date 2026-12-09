import { Router } from "express";
import { authRateLimit, emailRateLimit } from "../../middlewares/rateLimits.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import {
  deleteAccountController,
  forgotPasswordController,
  getCurrentUserController,
  loginController,
  logoutController,
  registerController,
  resetPasswordController,
  sendVerificationCodeController,
  updateAvatarController,
  updateUsernameController,
  verifyEmailController,
} from "./auth.controller.js";

export const authRoutes = Router();

authRoutes.post("/register", authRateLimit, registerController);
authRoutes.post("/login", authRateLimit, loginController);
authRoutes.post("/logout", logoutController);
authRoutes.post("/password/forgot", emailRateLimit, forgotPasswordController);
authRoutes.post("/password/reset", authRateLimit, resetPasswordController);
authRoutes.get("/me", getCurrentUserController);
authRoutes.put("/me/avatar", requireAuth, updateAvatarController);
authRoutes.put("/me/username", requireAuth, authRateLimit, updateUsernameController);
authRoutes.post("/me/email/code", requireAuth, emailRateLimit, sendVerificationCodeController);
authRoutes.post("/me/email/verify", requireAuth, authRateLimit, verifyEmailController);
authRoutes.delete("/me", requireAuth, deleteAccountController);
