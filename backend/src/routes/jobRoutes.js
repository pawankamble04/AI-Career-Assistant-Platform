import { Router } from "express";
import {
  createJobItem,
  deleteJobItem,
  getJobs,
  getRecommendations,
  seedJobs,
  updateJobItem
} from "../controllers/jobController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const jobsRouter = Router();

jobsRouter.get("/", requireAuth, asyncHandler(getJobs));
jobsRouter.get("/recommendations", requireAuth, asyncHandler(getRecommendations));
jobsRouter.post("/", requireAuth, asyncHandler(createJobItem));
jobsRouter.post("/seed", requireAuth, asyncHandler(seedJobs));
jobsRouter.put("/:jobId", requireAuth, asyncHandler(updateJobItem));
jobsRouter.delete("/:jobId", requireAuth, asyncHandler(deleteJobItem));
