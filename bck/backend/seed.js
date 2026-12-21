// Fills the database with demo data for the presentation.
// ⚠️ It first ERASES every user, course, lesson, enrollment and review.
// Run it with:  npm run seed
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./src/models/User.js";
import Course from "./src/models/Course.js";
import Lesson from "./src/models/Lesson.js";
import Enrollment from "./src/models/Enrollment.js";
import Review from "./src/models/Review.js";

const PASSWORD = "12345678"; // same password for every demo account

const teachers = [
  { nom: "Prof Sami", email: "sami@test.com" },
  { nom: "Prof Leila Ben Salah", email: "leila@test.com" },
  { nom: "Prof Karim Trabelsi", email: "karim@test.com" },
];

const students = [
  { nom: "Ali", email: "ali@test.com" },
  { nom: "Lina Haddad", email: "lina@test.com" },
  { nom: "Youssef Mansour", email: "youssef@test.com" },
  { nom: "Amira Jaziri", email: "amira@test.com" },
  { nom: "Omar Gharbi", email: "omar@test.com" },
  { nom: "Sarra Bouaziz", email: "sarra@test.com" },
  { nom: "Mehdi Chaabane", email: "mehdi@test.com" },
  { nom: "Nour Ayari", email: "nour@test.com" },
];

// teacher = index in the teachers list
const courses = [
  {
    teacher: 0, titre: "Node.js et Express", niveau: "Intermédiaire", categorie: "Web",
    description: "Construire une API REST avec Node.js, Express et MongoDB.",
    lecons: ["Introduction à Node.js", "Créer un serveur Express", "Routes et controllers", "Connexion à MongoDB avec Mongoose", "Authentification JWT"],
  },
  {
    teacher: 0, titre: "React pour débutants", niveau: "Débutant", categorie: "Web",
    description: "Composants, props, state et hooks : les bases de React avec Vite.",
    lecons: ["JSX et composants", "Props et state", "useEffect et appels API", "React Router", "Context API"],
  },
  {
    teacher: 0, titre: "Tailwind CSS en pratique", niveau: "Débutant", categorie: "Design",
    description: "Créer des interfaces modernes et responsives avec les classes utilitaires.",
    lecons: ["Pourquoi Tailwind ?", "Couleurs, espacements et typographie", "Flexbox et Grid", "Responsive design", "Mode sombre"],
  },
  {
    teacher: 1, titre: "MongoDB : modéliser ses données", niveau: "Intermédiaire", categorie: "Base de données",
    description: "Documents, collections, références et agrégations.",
    lecons: ["Documents et collections", "Schémas Mongoose", "Références et populate", "Index et performances"],
  },
  {
    teacher: 1, titre: "SQL de A à Z", niveau: "Débutant", categorie: "Base de données",
    description: "Requêtes SELECT, jointures, regroupements et sous-requêtes.",
    lecons: ["SELECT et WHERE", "Jointures", "GROUP BY et HAVING", "Sous-requêtes"],
  },
  {
    teacher: 1, titre: "Python pour la Data Science", niveau: "Intermédiaire", categorie: "Data",
    description: "Pandas, NumPy et visualisation de données avec Matplotlib.",
    lecons: ["Rappels Python", "NumPy", "Pandas : DataFrames", "Nettoyer des données", "Visualiser avec Matplotlib"],
  },
  {
    teacher: 2, titre: "Flutter : première application mobile", niveau: "Débutant", categorie: "Mobile",
    description: "Widgets, navigation et état pour créer une app Android et iOS.",
    lecons: ["Installer Flutter", "Widgets de base", "Navigation entre écrans", "Gérer l'état"],
  },
  {
    teacher: 2, titre: "Machine Learning appliqué", niveau: "Avancé", categorie: "IA",
    description: "Régression, classification et évaluation de modèles avec scikit-learn.",
    lecons: ["Qu'est-ce que le ML ?", "Régression linéaire", "Classification", "Évaluer un modèle", "Projet final"],
  },
  {
    teacher: 2, titre: "Docker et déploiement", niveau: "Avancé", categorie: "DevOps",
    description: "Conteneuriser une application full stack et la mettre en ligne.",
    lecons: ["Images et conteneurs", "Écrire un Dockerfile", "Docker Compose", "Déployer en ligne"],
  },
];

// [student index, course index, number of lessons done, review note /20 or null, comment]
const enrollments = [
  [0, 0, 3, 16, "Très clair, les exemples sont concrets."],
  [0, 1, 5, 18, "Parfait pour commencer React !"],
  [0, 3, 1, null, ""],
  [1, 0, 5, 17, "J'ai enfin compris les middlewares."],
  [1, 2, 2, null, ""],
  [1, 5, 4, 15, "Bon rythme, un peu rapide sur Pandas."],
  [2, 0, 2, 14, "Bien, mais j'aurais aimé plus d'exercices."],
  [2, 6, 4, 19, "Ma première app mobile, génial !"],
  [2, 7, 1, null, ""],
  [3, 1, 3, 16, "Les hooks sont bien expliqués."],
  [3, 2, 5, 17, "Tailwind change la vie."],
  [3, 4, 4, 13, "Correct, quelques exemples à revoir."],
  [4, 0, 5, 18, "Excellent cours, très complet."],
  [4, 8, 2, null, ""],
  [5, 3, 4, 15, "Bonne introduction aux références."],
  [5, 5, 2, 12, "Intéressant mais difficile."],
  [5, 7, 3, 17, "Le projet final est très formateur."],
  [6, 1, 1, null, ""],
  [6, 4, 2, 11, "Un peu trop théorique pour moi."],
  [7, 6, 2, 16, "Facile à suivre."],
  [7, 2, 0, null, ""],
  [7, 0, 4, 15, "Très utile pour le projet de fin d'année."],
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connecté");

  await Promise.all([
    User.deleteMany({}), Course.deleteMany({}), Lesson.deleteMany({}),
    Enrollment.deleteMany({}), Review.deleteMany({}),
  ]);
  console.log("Anciennes données supprimées");

  const hashed = await bcrypt.hash(PASSWORD, 10);
  const teacherDocs = await User.insertMany(teachers.map((t) => ({ ...t, password: hashed, role: "enseignant" })));
  const studentDocs = await User.insertMany(students.map((s) => ({ ...s, password: hashed, role: "etudiant" })));

  const courseDocs = [];
  const lessonsByCourse = [];
  for (const c of courses) {
    const course = await Course.create({
      titre: c.titre, description: c.description, niveau: c.niveau,
      categorie: c.categorie, enseignant: teacherDocs[c.teacher]._id,
    });
    const lessons = await Lesson.insertMany(
      c.lecons.map((titre, i) => ({
        titre,
        contenu: `Contenu de la leçon « ${titre} ».\n\nDans cette leçon, nous voyons les notions essentielles avec des exemples pas à pas, puis un petit exercice pour pratiquer.`,
        ordre: i + 1,
        duree: 10 + ((i * 7) % 20),
        cours: course._id,
      }))
    );
    courseDocs.push(course);
    lessonsByCourse.push(lessons);
  }

  for (const [s, c, done, note, commentaire] of enrollments) {
    const lessons = lessonsByCourse[c];
    await Enrollment.create({
      etudiant: studentDocs[s]._id,
      cours: courseDocs[c]._id,
      leconsTerminees: lessons.slice(0, Math.min(done, lessons.length)).map((l) => l._id),
    });
    if (note !== null) {
      await Review.create({ etudiant: studentDocs[s]._id, cours: courseDocs[c]._id, note, commentaire });
    }
  }

  console.log(`✅ ${teacherDocs.length} enseignants, ${studentDocs.length} étudiants, ${courseDocs.length} cours,`);
  console.log(`   ${lessonsByCourse.flat().length} leçons, ${enrollments.length} inscriptions et ${enrollments.filter((e) => e[3] !== null).length} avis créés.`);
  console.log(`Mot de passe de tous les comptes : ${PASSWORD}`);
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error("Erreur :", err.message);
  process.exit(1);
});
