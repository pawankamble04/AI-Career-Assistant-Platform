import mongoose from "mongoose";

const promptSchema = new mongoose.Schema(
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
    mode: {
      type: String,
      required: true
    },
    label: {
      type: String,
      required: true
    },
    targetRole: {
      type: String,
      default: ""
    },
    promptText: {
      type: String,
      required: true
    },
    extraContext: {
      type: String,
      default: ""
    },
    createdAt: {
      type: String,
      required: true,
      index: true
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

export const PromptModel =
  mongoose.models.Prompt || mongoose.model("Prompt", promptSchema);
