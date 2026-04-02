import mongoose from "mongoose";

const AnalysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    pdfUrl: { type: String, required: true },
    jobDescription: { type: String },
    overall_summary: { type: String },
    seniority_level: { type: String },
    ats_score: { type: Number, required: true },
    key_skills: [String],
    missing_skills: [String],
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
  },
  { timestamps: true }
);

export const Analysis = mongoose.model("Analysis", AnalysisSchema);