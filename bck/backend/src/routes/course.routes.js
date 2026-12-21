import express from "express";
import {
  getCourses, getMyCourses, getCourse, createCourse, updateCourse, deleteCourse,
} from "../controllers/course.controller.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();
const teacherOnly = [protect, allowRoles("enseignant")];

router.get("/", getCourses);                          // public
router.get("/mine", ...teacherOnly, getMyCourses);    // teacher
router.get("/:id", getCourse);                        // public
router.post("/", ...teacherOnly, createCourse);       // teacher
router.put("/:id", ...teacherOnly, updateCourse);     // teacher (owner)
router.delete("/:id", ...teacherOnly, deleteCourse);  // teacher (owner)

export default router;