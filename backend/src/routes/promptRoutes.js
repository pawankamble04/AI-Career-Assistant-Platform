import { Router } from "express";
import {
  createPromptHistoryItem,
  deletePromptHistoryItem,
  listPromptHistory,
  runPromptDraft,
  runPromptHistoryItem,
  updatePromptHistoryItem
} from "../controllers/promptController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const promptRouter = Router();

promptRouter.get("/", requireAuth, asyncHandler(listPromptHistory));
promptRouter.post("/", requireAuth, asyncHandler(createPromptHistoryItem));
promptRouter.post("/run", requireAuth, asyncHandler(runPromptDraft));
promptRouter.put("/:promptId", requireAuth, asyncHandler(updatePromptHistoryItem));
promptRouter.delete("/:promptId", requireAuth, asyncHandler(deletePromptHistoryItem));
promptRouter.post("/:promptId/run", requireAuth, asyncHandler(runPromptHistoryItem));
