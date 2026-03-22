import mongoose from "mongoose";

const scoreBreakdownSchema = new mongoose.Schema(
  {
    label: String,
    value: Number,
    max: Number
  },
  { _id: false }
);

const coachSchema = new mongoose.Schema(
  {
    mode: String,
    summary: String,
    recruiterPerspective: String,
    strengths: [String],
    priorityFixes: [String],
    interviewFocus: [String]
  },
  { _id: false }
);

const matchedJobSchema = new mongoose.Schema(
  {
    id: String,
    title: String,
    company: String,
    location: String,
    targetRole: String,
    requiredSkills: [String],
    preferredSkills: [String],
    description: String,
    matchPercentage: Number,
    matchedSkills: [String],
    missingSkills: [String]
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    userId: {
      type: String,
      required: true,
      index: true
    },
    targetRole: {
      type: String,
      required: true
    },
    score: {
      type: Number,
      required: true
    },
    scoreBreakdown: [scoreBreakdownSchema],
    detectedSkills: [String],
    missingSkills: [String],
    strengths: [String],
    suggestions: [String],
    coach: coachSchema,
    mode: String,
    matchedJobs: [matchedJobSchema],
    resumePreview: String,
    createdAt: {
      type: String,
      required: true
    }
  },
  {
    versionKey: false
  }
);

export const AnalysisModel =
  mongoose.models.Analysis || mongoose.model("Analysis", analysisSchema);

