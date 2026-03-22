import {
  getAnalysisForUser,
  getAnalysisHistory,
  getHistorySummary
} from "../services/historyService.js";
import { buildAnalysisPdfBuffer } from "../services/reportService.js";

export const listHistory = async (req, res) => {
  res.json({ items: await getAnalysisHistory(req.user.userId) });
};

export const summary = async (req, res) => {
  res.json(await getHistorySummary(req.user.userId));
};

export const exportAnalysisReport = async (req, res) => {
  const analysis = await getAnalysisForUser(req.user.userId, req.params.analysisId);
  const pdfBuffer = await buildAnalysisPdfBuffer(analysis);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${analysis.targetRole.toLowerCase().replace(/\s+/g, "-")}-analysis-report.pdf"`
  );
  res.send(pdfBuffer);
};
