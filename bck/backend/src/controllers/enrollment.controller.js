import mongoose from "mongoose";
import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";
import Enrollment from "../models/Enrollment.js";

const validId = (id) => mongoose.isValidObjectId(id);

// STUDENT: enroll in a course   POST /api/enrollments   body: { "coursId": "..." }
export const enroll = async (req, res) => {
  try {
    const { coursId } = req.body;
    if (!validId(coursId)) return res.status(400).json({ message: "Identifiant invalide." });

    const course = await Course.findById(coursId);
    if (!course) return res.status(404).json({ message: "Cours introuvable." });

    const already = await Enrollment.findOne({ etudiant: req.user.id, cours: coursId });
    if (already) return res.status(409).json({ message: "Déjà inscrit à ce cours." });

    const enrollment = await Enrollment.create({ etudiant: req.user.id, cours: coursId });
    res.status(201).json({ enrollment });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// STUDENT: my courses with progress   GET /api/enrollments/me
export const getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ etudiant: req.user.id })
      .populate("cours", "titre niveau categorie")
      .sort({ createdAt: -1 });

    const result = await Promise.all(
      enrollments.map(async (e) => {
        const total = await Lesson.countDocuments({ cours: e.cours?._id });
        const faites = e.leconsTerminees.length;
        return {
          _id: e._id,
          cours: e.cours,
          leconsTerminees: e.leconsTerminees,
          totalLecons: total,
          progression: total ? Math.round((faites / total) * 100) : 0,
        };
      })
    );
    res.json({ enrollments: result });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// STUDENT: mark a lesson as done   PUT /api/enrollments/:id/lessons/:lessonId
export const markLessonDone = async (req, res) => {
  try {
    const { id, lessonId } = req.params;
    if (!validId(id) || !validId(lessonId)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }
    const enrollment = await Enrollment.findOne({ _id: id, etudiant: req.user.id });
    if (!enrollment) return res.status(404).json({ message: "Inscription introuvable." });

    const lesson = await Lesson.findOne({ _id: lessonId, cours: enrollment.cours });
    if (!lesson) return res.status(404).json({ message: "Leçon introuvable." });

    enrollment.leconsTerminees.addToSet(lessonId); // adds it only if not already there
    await enrollment.save();
    res.json({ enrollment });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// STUDENT: leave a course   DELETE /api/enrollments/:id
export const unenroll = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Identifiant invalide." });
    const enrollment = await Enrollment.findOneAndDelete({ _id: req.params.id, etudiant: req.user.id });
    if (!enrollment) return res.status(404).json({ message: "Inscription introuvable." });
    res.json({ message: "Désinscription réussie." });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// TEACHER: students of one of my courses   GET /api/enrollments/course/:courseId
export const getCourseStudents = async (req, res) => {
  try {
    const { courseId } = req.params;
    if (!validId(courseId)) return res.status(400).json({ message: "Identifiant invalide." });

    const course = await Course.findOne({ _id: courseId, enseignant: req.user.id });
    if (!course) return res.status(404).json({ message: "Cours introuvable." });

    const total = await Lesson.countDocuments({ cours: courseId });
    const enrollments = await Enrollment.find({ cours: courseId }).populate("etudiant", "nom email");
    const students = enrollments.map((e) => ({
      etudiant: e.etudiant,
      inscritLe: e.createdAt,
      progression: total ? Math.round((e.leconsTerminees.length / total) * 100) : 0,
    }));
    res.json({ students });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};