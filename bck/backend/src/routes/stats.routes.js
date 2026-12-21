import express from "express";
import { teacherStats, studentStats } from "../controllers/stats.controller.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();

router.get("/enseignant", protect, allowRoles("enseignant"), teacherStats);
router.get("/etudiant", protect, allowRoles("etudiant"), studentStats);

export default router;