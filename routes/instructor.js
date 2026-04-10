import { Router } from "express";
import { requireLogin, requireInstructor } from "../middlewares/auth.js";
import { instructorDashboardPage } from "../controllers/instructorController.js";

const router = Router();

router.use(requireLogin);
router.use(requireInstructor);

router.get("/", instructorDashboardPage);

export default router;
