import { Router } from "express";
import {
  createAnalysis,
  createAnalysisFromPdf,
  parseResumePdf
} from "../controllers/resumeController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { uploadResumePdf } from "../middleware/uploadResumePdf.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const resumeRouter = Router();

resumeRouter.post("/parse", requireAuth, uploadResumePdf, asyncHandler(parseResumePdf));
resumeRouter.post("/analyze-pdf", requireAuth, uploadResumePdf, asyncHandler(createAnalysisFromPdf));
resumeRouter.post("/analyze", requireAuth, asyncHandler(createAnalysis));
