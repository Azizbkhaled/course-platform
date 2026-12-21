import mongoose from "mongoose";
import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";
import Enrollment from "../models/Enrollment.js";
import Review from "../models/Review.js";

const NIVEAUX = ["Débutant", "Intermédiaire", "Avancé"];

// READ all: public catalog, with optional filters ?niveau=...&categorie=...&q=...
export const getCourses = async (req, res) => {
  try {
    const filter = {};
    if (req.query.niveau) filter.niveau = req.query.niveau;
    if (req.query.categorie) filter.categorie = req.query.categorie;
    if (req.query.q) filter.titre = { $regex: req.query.q, $options: "i" };

    const courses = await Course.find(filter)
      .populate("enseignant", "nom")
      .sort({ createdAt: -1 });
    res.json({ courses });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// READ mine: the logged-in teacher's courses
export const getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({ enseignant: req.user.id }).sort({ createdAt: -1 });
    res.json({ courses });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// READ one
export const getCourse = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }
    const course = await Course.findById(req.params.id).populate("enseignant", "nom");
    if (!course) return res.status(404).json({ message: "Cours introuvable." });
    res.json({ course });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// CREATE
export const createCourse = async (req, res) => {
  try {
    const { titre, description, niveau, categorie } = req.body;
    if (!titre || !titre.trim()) {
      return res.status(400).json({ message: "Le titre est obligatoire." });
    }
    if (niveau && !NIVEAUX.includes(niveau)) {
      return res.status(400).json({ message: "Niveau invalide." });
    }
    const course = await Course.create({
      titre, description, niveau, categorie,
      enseignant: req.user.id, // the owner comes from the token, never from the body
    });
    res.status(201).json({ course });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// UPDATE (only your own course)
export const updateCourse = async (req, res) => {
  try {
    const { titre, description, niveau, categorie } = req.body;
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }
    if (!titre || !titre.trim()) {
      return res.status(400).json({ message: "Le titre est obligatoire." });
    }
    if (niveau && !NIVEAUX.includes(niveau)) {
      return res.status(400).json({ message: "Niveau invalide." });
    }
    const course = await Course.findOneAndUpdate(
      { _id: req.params.id, enseignant: req.user.id },
      { titre, description, niveau, categorie },
      { new: true, runValidators: true }
    );
    if (!course) return res.status(404).json({ message: "Cours introuvable." });
    res.json({ course });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// DELETE (only your own course)
export const deleteCourse = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }
    const course = await Course.findOneAndDelete({ _id: req.params.id, enseignant: req.user.id });
    if (!course) return res.status(404).json({ message: "Cours introuvable." });
    await Lesson.deleteMany({ cours: course._id });
    await Enrollment.deleteMany({ cours: course._id });
    await Review.deleteMany({ cours: course._id });
    res.json({ message: "Cours supprimé." });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};