
import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import * as Apps from "../controllers/application.controller.js";

const router = Router();

router.use(requireAuth);

router.get("/", Apps.list);
router.get("/stats", Apps.stats);
router.post("/", validate(Apps.createSchema), Apps.create);

router.get("/:id", Apps.getOne);
router.patch("/:id", validate(Apps.updateSchema), Apps.update);
router.delete("/:id", Apps.remove);

export default router;