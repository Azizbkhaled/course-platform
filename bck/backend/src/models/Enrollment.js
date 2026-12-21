import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
  {
    etudiant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    cours: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    leconsTerminees: [{ type: mongoose.Schema.Types.ObjectId, ref: "Lesson" }],
  },
  { timestamps: true }
);

// a student can enroll in the same course only once
enrollmentSchema.index({ etudiant: 1, cours: 1 }, { unique: true });

export default mongoose.model("Enrollment", enrollmentSchema);