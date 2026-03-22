import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    company: {
      type: String,
      required: true,
      trim: true
    },
    location: {
      type: String,
      default: "",
      trim: true
    },
    targetRole: {
      type: String,
      required: true,
      trim: true
    },
    requiredSkills: {
      type: [String],
      default: []
    },
    preferredSkills: {
      type: [String],
      default: []
    },
    description: {
      type: String,
      default: "",
      trim: true
    },
    source: {
      type: String,
      default: "manual"
    },
    status: {
      type: String,
      default: "active"
    },
    createdBy: {
      type: String,
      default: "system"
    },
    createdAt: {
      type: String,
      required: true
    },
    updatedAt: {
      type: String,
      default: ""
    }
  },
  {
    versionKey: false
  }
);

export const JobModel = mongoose.models.Job || mongoose.model("Job", jobSchema);
