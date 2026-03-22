import {
  analyzeResume,
  analyzeResumePdfFile,
  extractResumeTextFromPdfFile
} from "../services/resumeService.js";

export const parseResumePdf = async (req, res) => {
  const parsedResume = await extractResumeTextFromPdfFile(req.file);
  res.json(parsedResume);
};

export const createAnalysisFromPdf = async (req, res) => {
  const payload = await analyzeResumePdfFile({
    userId: req.user.userId,
    file: req.file,
    targetRole: req.body.targetRole
  });

  res.status(201).json(payload);
};

export const createAnalysis = async (req, res) => {
  const analysis = await analyzeResume({
    userId: req.user.userId,
    resumeText: req.body.resumeText,
    targetRole: req.body.targetRole
  });

  res.status(201).json({ analysis });
};
