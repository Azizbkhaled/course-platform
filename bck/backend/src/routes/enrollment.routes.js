import express from "express";
import {
  enroll, getMyEnrollments, markLessonDone, unenroll, getCourseStudents,
} from "../controllers/enrollment.controller.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();
const studentOnly = [protect, allowRoles("etudiant")];
const teacherOnly = [protect, allowRoles("enseignant")];

router.post("/", ...studentOnly, enroll);
router.get("/me", ...studentOnly, getMyEnrollments);
router.get("/course/:courseId", ...teacherOnly, getCourseStudents);
router.put("/:id/lessons/:lessonId", ...studentOnly, markLessonDone);
router.delete("/:id", ...studentOnly, unenroll);

export default router;