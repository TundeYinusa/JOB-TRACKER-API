
import { Router } from "express";
import { z } from "zod";
import { validate } from "../middlewares/validate.middleware.js";
import * as Auth from "../controllers/auth.controller.js";

const router = Router();

const registerSchema = {
  body: z.object({
    fullName: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
  }),
};
const loginSchema = {
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
};

router.post("/register", validate(registerSchema), Auth.register);
router.post("/login", validate(loginSchema), Auth.login);

export default router;