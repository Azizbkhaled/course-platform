import mongoose from "mongoose";
import Review from "../models/Review.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

const validId = (id) => mongoose.isValidObjectId(id);
const validNote = (note) => Number.isInteger(note) && note >= 0 && note <= 20;

// PUBLIC: reviews of a course + average
export const getReviews = async (req, res) => {
  try {
    const { courseId } = req.params;
    if (!validId(courseId)) return res.status(400).json({ message: "Identifiant invalide." });

    const reviews = await Review.find({ cours: courseId })
      .populate("etudiant", "nom")
      .sort({ createdAt: -1 });

    const somme = reviews.reduce((total, r) => total + r.note, 0);
    const moyenne = reviews.length ? Math.round((somme / reviews.length) * 10) / 10 : null;

    res.json({ reviews, moyenne, total: reviews.length });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// STUDENT: rate a course (enrolled, once)
export const createReview = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { note, commentaire } = req.body;
    if (!validId(courseId)) return res.status(400).json({ message: "Identifiant invalide." });
    if (!validNote(note)) return res.status(400).json({ message: "La note doit être entre 0 et 20." });

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Cours introuvable." });

    const inscrit = await Enrollment.exists({ etudiant: req.user.id, cours: courseId });
    if (!inscrit) {
      return res.status(403).json({ message: "Seuls les étudiants inscrits peuvent noter ce cours." });
    }

    const already = await Review.findOne({ etudiant: req.user.id, cours: courseId });
    if (already) return res.status(409).json({ message: "Vous avez déjà noté ce cours." });

    const review = await Review.create({ etudiant: req.user.id, cours: courseId, note, commentaire });
    res.status(201).json({ review });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// STUDENT: edit my review
export const updateReview = async (req, res) => {
  try {
    const { courseId, reviewId } = req.params;
    const { note, commentaire } = req.body;
    if (!validId(courseId) || !validId(reviewId)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }
    if (!validNote(note)) return res.status(400).json({ message: "La note doit être entre 0 et 20." });

    const review = await Review.findOneAndUpdate(
      { _id: reviewId, cours: courseId, etudiant: req.user.id },
      { note, commentaire },
      { new: true, runValidators: true }
    );
    if (!review) return res.status(404).json({ message: "Avis introuvable." });
    res.json({ review });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// STUDENT: delete my review
export const deleteReview = async (req, res) => {
  try {
    const { courseId, reviewId } = req.params;
    if (!validId(courseId) || !validId(reviewId)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }
    const review = await Review.findOneAndDelete({ _id: reviewId, cours: courseId, etudiant: req.user.id });
    if (!review) return res.status(404).json({ message: "Avis introuvable." });
    res.json({ message: "Avis supprimé." });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};