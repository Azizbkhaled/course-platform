import express from "express";
import { getReviews, createReview, updateReview, deleteReview } from "../controllers/review.controller.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router({ mergeParams: true });
const studentOnly = [protect, allowRoles("etudiant")];

router.get("/", getReviews); // public
router.post("/", ...studentOnly, createReview);
router.put("/:reviewId", ...studentOnly, updateReview);
router.delete("/:reviewId", ...studentOnly, deleteReview);

export default router;