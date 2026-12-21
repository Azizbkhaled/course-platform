import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    niveau: { type: String, enum: ["Débutant", "Intermédiaire", "Avancé"], default: "Débutant" },
    categorie: { type: String, default: "Général", trim: true },
    enseignant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Course", courseSchema);