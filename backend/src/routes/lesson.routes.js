import express from "express";
import { getLessons, createLesson, updateLesson, deleteLesson } from "../controllers/lesson.controller.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router({ mergeParams: true });
const teacherOnly = [protect, allowRoles("enseignant")];

router.get("/", protect, getLessons);
router.post("/", ...teacherOnly, createLesson);
router.put("/:lessonId", ...teacherOnly, updateLesson);
router.delete("/:lessonId", ...teacherOnly, deleteLesson);

export default router;