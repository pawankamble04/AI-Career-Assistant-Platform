import { buildInterviewQuestions } from "../services/interviewService.js";

export const getInterviewQuestions = async (req, res) => {
  const payload = await buildInterviewQuestions({
    userId: req.user.userId,
    analysisId: req.body.analysisId,
    difficulty: req.body.difficulty,
    count: Number(req.body.count || 6)
  });

  res.json(payload);
};
