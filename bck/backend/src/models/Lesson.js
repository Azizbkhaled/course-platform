import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true, trim: true },
    contenu: { type: String, default: "" },
    ordre: { type: Number, default: 1 },
    duree: { type: Number, default: 0, min: 0 }, // minutes
    cours: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Lesson", lessonSchema);