import "dotenv/config";

export const env = {
  port: Number(process.env.PORT || 4000),
  appOrigin: process.env.APP_ORIGIN || "http://localhost:5173",
  tokenSecret: process.env.TOKEN_SECRET || "career-ai-dev-secret",
  tokenTtlHours: Number(process.env.TOKEN_TTL_HOURS || 24),
  mongoUri: process.env.MONGODB_URI || "",
  mongoDbName: process.env.MONGODB_DB_NAME || "career_ai_platform",
  openAiApiKey: process.env.OPENAI_API_KEY || "",
  openAiModel: process.env.OPENAI_MODEL || "gpt-5-mini",
  openAiReasoningEffort: process.env.OPENAI_REASONING_EFFORT || "low"
};
