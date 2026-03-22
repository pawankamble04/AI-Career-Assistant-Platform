import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { getDatabaseStatus } from "./db/database.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { apiRouter } from "./routes/index.js";

const app = express();

app.use(
  cors({
    origin: env.appOrigin,
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  const database = getDatabaseStatus();

  res.json({
    status: "ok",
    mode: env.openAiApiKey ? "provider-ready" : "offline-demo",
    model: env.openAiApiKey ? env.openAiModel : null,
    database
  });
});

app.use("/api", apiRouter);
app.use(notFound);
app.use(errorHandler);

export default app;
