import { Router } from "express";
import { applicationRouter } from "./applicationRoutes.js";
import { authRouter } from "./authRoutes.js";
import { historyRouter } from "./historyRoutes.js";
import { interviewRouter } from "./interviewRoutes.js";
import { jobsRouter } from "./jobRoutes.js";
import { promptRouter } from "./promptRoutes.js";
import { resumeRouter } from "./resumeRoutes.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/resumes", resumeRouter);
apiRouter.use("/jobs", jobsRouter);
apiRouter.use("/applications", applicationRouter);
apiRouter.use("/interview", interviewRouter);
apiRouter.use("/history", historyRouter);
apiRouter.use("/prompts", promptRouter);
