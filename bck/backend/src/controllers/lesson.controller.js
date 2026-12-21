import mongoose from "mongoose";
import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";
import Enrollment from "../models/Enrollment.js";

const validId = (id) => mongoose.isValidObjectId(id);

// is this course mine? (returns the course, or null)
const findMyCourse = (courseId, userId) =>
    Course.findOne({ _id: courseId, enseignant: userId });

// READ: the lessons of a course, in order
export const getLessons = async (req, res) => {
    try {
    const { courseId } = req.params;
    if (!validId(courseId)) return res.status(400).json({ message: "Identifiant invalide." });

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Cours introuvable." });
    if (req.user.role === "etudiant") {
        const inscrit = await Enrollment.exists({ etudiant: req.user.id, cours: courseId });
    if (!inscrit) return res.status(403).json({ message: "Inscrivez-vous à ce cours pour voir les leçons." });
    }
    if (req.user.role === "enseignant" && course.enseignant.toString() !== req.user.id) {
        return res.status(403).json({ message: "Ce cours n'est pas le vôtre." });
    }

    const lessons = await Lesson.find({ cours: courseId }).sort({ ordre: 1 });
    res.json({ lessons });
    } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
    }
};

// CREATE: only the course's teacher
export const createLesson = async (req, res) => {
    try {
    const { courseId } = req.params;
    const { titre, contenu, ordre, duree } = req.body;
    if (!validId(courseId)) return res.status(400).json({ message: "Identifiant invalide." });
    if (!titre || !titre.trim()) return res.status(400).json({ message: "Le titre est obligatoire." });

    const course = await findMyCourse(courseId, req.user.id);
    if (!course) return res.status(404).json({ message: "Cours introuvable." });

    const lesson = await Lesson.create({ titre, contenu, ordre, duree, cours: courseId });
    res.status(201).json({ lesson });
    } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
    }
};

// UPDATE: only the course's teacher
export const updateLesson = async (req, res) => {
    try {
    const { courseId, lessonId } = req.params;
    const { titre, contenu, ordre, duree } = req.body;
    if (!validId(courseId) || !validId(lessonId)) {
        return res.status(400).json({ message: "Identifiant invalide." });
    }
    if (!titre || !titre.trim()) return res.status(400).json({ message: "Le titre est obligatoire." });

    const course = await findMyCourse(courseId, req.user.id);
    if (!course) return res.status(404).json({ message: "Cours introuvable." });

    const lesson = await Lesson.findOneAndUpdate(
        { _id: lessonId, cours: courseId },
        { titre, contenu, ordre, duree },
        { new: true, runValidators: true }
    );
    if (!lesson) return res.status(404).json({ message: "Leçon introuvable." });
    res.json({ lesson });
    } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
    }
};

// DELETE: only the course's teacher
export const deleteLesson = async (req, res) => {
    try {
    const { courseId, lessonId } = req.params;
    if (!validId(courseId) || !validId(lessonId)) {
        return res.status(400).json({ message: "Identifiant invalide." });
    }
    const course = await findMyCourse(courseId, req.user.id);
    if (!course) return res.status(404).json({ message: "Cours introuvable." });

    const lesson = await Lesson.findOneAndDelete({ _id: lessonId, cours: courseId });
    if (!lesson) return res.status(404).json({ message: "Leçon introuvable." });
    await Enrollment.updateMany({ cours: courseId }, { $pull: { leconsTerminees: lessonId } });
    res.json({ message: "Leçon supprimée." });
    } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
    }
};