import { Router } from "express";
import { getInterviewQuestions } from "../controllers/interviewController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const interviewRouter = Router();

interviewRouter.post("/questions", requireAuth, asyncHandler(getInterviewQuestions));

