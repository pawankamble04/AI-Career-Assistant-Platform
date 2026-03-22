import { Router } from "express";
import {
  exportAnalysisReport,
  listHistory,
  summary
} from "../controllers/historyController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const historyRouter = Router();

historyRouter.get("/", requireAuth, asyncHandler(listHistory));
historyRouter.get("/summary", requireAuth, asyncHandler(summary));
historyRouter.get("/:analysisId/export", requireAuth, asyncHandler(exportAnalysisReport));
