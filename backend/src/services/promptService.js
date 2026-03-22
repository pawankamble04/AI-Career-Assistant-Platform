import { randomUUID } from "crypto";
import { dataStore } from "../db/dataStore.js";
import { executeCareerPrompt } from "./openaiService.js";

const shapePrompt = (prompt) => ({
  id: prompt.id,
  analysisId: prompt.analysisId,
  mode: prompt.mode,
  label: prompt.label,
  targetRole: prompt.targetRole,
  promptText: prompt.promptText,
  extraContext: prompt.extraContext,
  createdAt: prompt.createdAt,
  updatedAt: prompt.updatedAt || ""
});

const shapePromptRun = (promptRun) => ({
  id: promptRun.id,
  promptId: promptRun.promptId || "",
  mode: promptRun.mode,
  label: promptRun.label,
  targetRole: promptRun.targetRole,
  promptText: promptRun.promptText,
  extraContext: promptRun.extraContext,
  provider: promptRun.provider,
  resultMode: promptRun.resultMode,
  output: promptRun.output,
  createdAt: promptRun.createdAt
});

const validatePromptPayload = ({ mode, label, promptText }) => {
  if (!mode || !label || !promptText) {
    throw Object.assign(new Error("Mode, label, and prompt text are required."), {
      status: 400
    });
  }

  if (promptText.trim().length < 40) {
    throw Object.assign(new Error("Prompt text is too short to save."), {
      status: 400
    });
  }
};

const getOwnedPrompt = async (userId, promptId) => {
  const prompt = await dataStore.findPromptById(promptId);

  if (!prompt || prompt.userId !== userId) {
    throw Object.assign(new Error("Prompt not found."), {
      status: 404
    });
  }

  return prompt;
};

export const savePrompt = async ({
  userId,
  analysisId = "",
  mode,
  label,
  targetRole = "",
  promptText,
  extraContext = ""
}) => {
  validatePromptPayload({ mode, label, promptText });

  const timestamp = new Date().toISOString();

  const createdPrompt = await dataStore.createPrompt({
    id: randomUUID(),
    userId,
    analysisId,
    mode,
    label,
    targetRole,
    promptText: promptText.trim(),
    extraContext: extraContext.trim(),
    createdAt: timestamp,
    updatedAt: timestamp
  });

  return shapePrompt(createdPrompt);
};

export const getPromptHistory = async (userId, limit = 8) => {
  const prompts = await dataStore.listPromptsByUser(userId, limit);
  return prompts.map(shapePrompt);
};

export const getPromptRunHistory = async (userId, limit = 6) => {
  const promptRuns = await dataStore.listPromptRunsByUser(userId, limit);
  return promptRuns.map(shapePromptRun);
};

export const updatePrompt = async ({
  userId,
  promptId,
  mode,
  label,
  promptText,
  extraContext
}) => {
  const currentPrompt = await getOwnedPrompt(userId, promptId);
  const nextMode = mode || currentPrompt.mode;
  const nextLabel = label || currentPrompt.label;
  const nextPromptText = promptText || currentPrompt.promptText;
  const nextExtraContext = extraContext === undefined ? currentPrompt.extraContext : extraContext;

  validatePromptPayload({
    mode: nextMode,
    label: nextLabel,
    promptText: nextPromptText
  });

  const updatedPrompt = await dataStore.updatePrompt(promptId, {
    mode: nextMode,
    label: nextLabel.trim(),
    promptText: nextPromptText.trim(),
    extraContext: nextExtraContext.trim(),
    updatedAt: new Date().toISOString()
  });

  return shapePrompt(updatedPrompt);
};

export const deletePrompt = async ({ userId, promptId }) => {
  await getOwnedPrompt(userId, promptId);
  const deletedPrompt = await dataStore.deletePrompt(promptId);

  return shapePrompt(deletedPrompt);
};

export const runPrompt = async ({
  userId,
  promptId = "",
  mode,
  label,
  targetRole = "",
  promptText,
  extraContext
}) => {
  let promptSource = null;

  if (promptId) {
    promptSource = await getOwnedPrompt(userId, promptId);
  }

  const nextMode = mode || promptSource?.mode;
  const nextLabel = label || promptSource?.label;
  const nextPromptText = promptText || promptSource?.promptText;
  const nextTargetRole = targetRole || promptSource?.targetRole || "";
  const nextExtraContext =
    extraContext === undefined ? promptSource?.extraContext || "" : extraContext;

  validatePromptPayload({
    mode: nextMode,
    label: nextLabel,
    promptText: nextPromptText
  });

  const result = await executeCareerPrompt({
    mode: nextMode,
    label: nextLabel,
    targetRole: nextTargetRole,
    promptText: nextPromptText.trim(),
    extraContext: nextExtraContext.trim()
  });

  const promptRun = await dataStore.createPromptRun({
    id: randomUUID(),
    userId,
    promptId: promptSource?.id || "",
    mode: nextMode,
    label: nextLabel.trim(),
    targetRole: nextTargetRole,
    promptText: nextPromptText.trim(),
    extraContext: nextExtraContext.trim(),
    provider: result.provider,
    resultMode: result.mode,
    output: result.output,
    createdAt: result.generatedAt
  });

  return {
    prompt: {
      id: promptSource?.id || "",
      mode: nextMode,
      label: nextLabel.trim(),
      targetRole: nextTargetRole,
      promptText: nextPromptText.trim(),
      extraContext: nextExtraContext.trim()
    },
    result,
    historyItem: shapePromptRun(promptRun)
  };
};
