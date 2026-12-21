import express from "express";
import {
  getCourses, getMyCourses, getCourse, createCourse, updateCourse, deleteCourse,
} from "../controllers/course.controller.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();
const teacherOnly = [protect, allowRoles("enseignant")];

router.get("/", getCourses);
router.get("/mine", ...teacherOnly, getMyCourses);
router.get("/:id", getCourse);
router.post("/", ...teacherOnly, createCourse);
router.put("/:id", ...teacherOnly, updateCourse);
router.delete("/:id", ...teacherOnly, deleteCourse);

export default router;