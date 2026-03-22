import mongoose from "mongoose";

const applicationJobSchema = new mongoose.Schema(
  {
    jobId: String,
    title: String,
    company: String,
    location: String,
    targetRole: String
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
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
    analysisId: {
      type: String,
      default: ""
    },
    job: {
      type: applicationJobSchema,
      required: true
    },
    status: {
      type: String,
      required: true
    },
    notes: {
      type: String,
      default: ""
    },
    followUpDate: {
      type: String,
      default: ""
    },
    source: {
      type: String,
      default: "job-board"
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

export const ApplicationModel =
  mongoose.models.Application || mongoose.model("Application", applicationSchema);
