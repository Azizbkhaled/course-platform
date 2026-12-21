import bcrypt from "bcryptjs";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const makeToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
const publicUser = (user) => ({ id: user._id, nom: user.nom, email: user.email, role: user.role });

export const signup = async (req, res) => {
  try {
    const { nom, email, password, role } = req.body;

    if (!nom || !email || !password) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires." });
    }
    if (role && !["etudiant", "enseignant"].includes(role)) {
      return res.status(400).json({ message: "Rôle invalide." });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "Cet e-mail est déjà utilisé." });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ nom, email, password: hashed, role: role || "etudiant" });

    res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });

    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({ message: "E-mail ou mot de passe incorrect." });
    }

    res.status(200).json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};
export const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });
    res.json({ user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};