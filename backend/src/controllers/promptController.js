import {
  deletePrompt,
  getPromptHistory,
  runPrompt,
  savePrompt,
  updatePrompt
} from "../services/promptService.js";

export const createPromptHistoryItem = async (req, res) => {
  const item = await savePrompt({
    userId: req.user.userId,
    analysisId: req.body.analysisId,
    mode: req.body.mode,
    label: req.body.label,
    targetRole: req.body.targetRole,
    promptText: req.body.promptText,
    extraContext: req.body.extraContext
  });

  res.status(201).json({ item });
};

export const listPromptHistory = async (req, res) => {
  const limit = Number(req.query.limit || 8);
  const items = await getPromptHistory(req.user.userId, limit);
  res.json({ items });
};

export const updatePromptHistoryItem = async (req, res) => {
  const item = await updatePrompt({
    userId: req.user.userId,
    promptId: req.params.promptId,
    mode: req.body.mode,
    label: req.body.label,
    promptText: req.body.promptText,
    extraContext: req.body.extraContext
  });

  res.json({ item });
};

export const deletePromptHistoryItem = async (req, res) => {
  const item = await deletePrompt({
    userId: req.user.userId,
    promptId: req.params.promptId
  });

  res.json({ item });
};

export const runPromptHistoryItem = async (req, res) => {
  const payload = await runPrompt({
    userId: req.user.userId,
    promptId: req.params.promptId
  });

  res.json(payload);
};

export const runPromptDraft = async (req, res) => {
  const payload = await runPrompt({
    userId: req.user.userId,
    mode: req.body.mode,
    label: req.body.label,
    targetRole: req.body.targetRole,
    promptText: req.body.promptText,
    extraContext: req.body.extraContext
  });

  res.json(payload);
};
