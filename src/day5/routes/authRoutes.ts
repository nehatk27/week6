import { Router } from "express";
import {
  registerController,
  loginController,
  getCurrentUserController,
} from "../controllers/authController";
import { authenticate } from "../middleware/auth.middleware";
import { authLimiter } from "../middleware/rateLimiter";

const router = Router();

router.post("/register",authLimiter, registerController);
router.post("/login",authLimiter, loginController);
router.get("/me", authenticate, getCurrentUserController);

export default router;
