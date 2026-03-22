import { Router } from "express";
import {
  createApplicationItem,
  deleteApplicationItem,
  getApplications,
  updateApplicationItem
} from "../controllers/applicationController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const applicationRouter = Router();

applicationRouter.get("/", requireAuth, asyncHandler(getApplications));
applicationRouter.post("/", requireAuth, asyncHandler(createApplicationItem));
applicationRouter.put("/:applicationId", requireAuth, asyncHandler(updateApplicationItem));
applicationRouter.delete("/:applicationId", requireAuth, asyncHandler(deleteApplicationItem));
