import mongoose from "mongoose";

const promptRunSchema = new mongoose.Schema(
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
    promptId: {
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
    provider: {
      type: String,
      required: true
    },
    resultMode: {
      type: String,
      required: true
    },
    output: {
      type: String,
      required: true
    },
    createdAt: {
      type: String,
      required: true,
      index: true
    }
  },
  {
    versionKey: false
  }
);

export const PromptRunModel =
  mongoose.models.PromptRun || mongoose.model("PromptRun", promptRunSchema);
