
import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import * as Companies from "../controllers/company.controller.js";

const router = Router();
router.use(requireAuth);

router.get("/", Companies.list);
router.post("/", validate(Companies.createSchema), Companies.create);
router.delete("/:id", Companies.remove);

export default router;