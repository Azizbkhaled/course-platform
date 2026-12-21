import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";
import Enrollment from "../models/Enrollment.js";
import Review from "../models/Review.js";

const moyenneDe = (notes) =>
  notes.length ? Math.round((notes.reduce((a, b) => a + b, 0) / notes.length) * 10) / 10 : null;

// TEACHER dashboard
export const teacherStats = async (req, res) => {
  try {
    const courses = await Course.find({ enseignant: req.user.id }).select("titre");
    const ids = courses.map((c) => c._id);

    const [nbLecons, enrollments, reviews] = await Promise.all([
      Lesson.countDocuments({ cours: { $in: ids } }),
      Enrollment.find({ cours: { $in: ids } }).select("cours etudiant"),
      Review.find({ cours: { $in: ids } }).select("cours note"),
    ]);

    const etudiantsUniques = new Set(enrollments.map((e) => e.etudiant.toString()));

    const parCours = courses.map((c) => {
      const id = c._id.toString();
      const notes = reviews.filter((r) => r.cours.toString() === id).map((r) => r.note);
      return {
        _id: c._id,
        titre: c.titre,
        inscrits: enrollments.filter((e) => e.cours.toString() === id).length,
        moyenne: moyenneDe(notes),
        nbAvis: notes.length,
      };
    });

    res.json({
      nbCours: courses.length,
      nbLecons,
      nbInscriptions: enrollments.length,
      nbEtudiants: etudiantsUniques.size,
      moyenneGenerale: moyenneDe(reviews.map((r) => r.note)),
      parCours,
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// STUDENT dashboard
export const studentStats = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ etudiant: req.user.id });

    const progressions = await Promise.all(
      enrollments.map(async (e) => {
        const total = await Lesson.countDocuments({ cours: e.cours });
        return total ? Math.round((e.leconsTerminees.length / total) * 100) : 0;
      })
    );

    const leconsFaites = enrollments.reduce((sum, e) => sum + e.leconsTerminees.length, 0);

    res.json({
      nbCours: enrollments.length,
      coursTermines: progressions.filter((p) => p === 100).length,
      leconsFaites,
      progressionMoyenne: progressions.length
        ? Math.round(progressions.reduce((a, b) => a + b, 0) / progressions.length)
        : 0,
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};