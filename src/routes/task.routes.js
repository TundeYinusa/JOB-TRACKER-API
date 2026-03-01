
import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import * as Tasks from "../controllers/task.controller.js";

const router = Router();
router.use(requireAuth);

router.get("/", validate(Tasks.listSchema), Tasks.list);
router.get("/upcoming", validate(Tasks.upcomingSchema), Tasks.upcoming);

router.post("/", validate(Tasks.createSchema), Tasks.create);
router.patch("/:id", validate(Tasks.updateSchema), Tasks.update);
router.delete("/:id", Tasks.remove);

export default router;