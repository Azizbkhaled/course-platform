import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    etudiant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    cours: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    note: { type: Number, required: true, min: 0, max: 20 },
    commentaire: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

// one review per student per course
reviewSchema.index({ etudiant: 1, cours: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);