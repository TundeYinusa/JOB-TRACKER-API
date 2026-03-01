
import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import * as Notes from "../controllers/note.controller.js";

const router = Router();
router.use(requireAuth);

router.get("/", validate(Notes.listSchema), Notes.list);
router.post("/", validate(Notes.createSchema), Notes.create);
router.patch("/:id", validate(Notes.updateSchema), Notes.update);
router.delete("/:id", Notes.remove);

export default router;