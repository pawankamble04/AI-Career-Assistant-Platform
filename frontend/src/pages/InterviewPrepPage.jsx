import { useState } from "react";
import { SectionCard } from "../components/SectionCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { interviewApi } from "../services/api.js";

export const InterviewPrepPage = () => {
  const { token } = useAuth();
  const [difficulty, setDifficulty] = useState("medium");
  const [count, setCount] = useState(6);
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await interviewApi.questions(token, {
        difficulty,
        count
      });
      setPayload(response);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-grid">
      <SectionCard
        title="Interview prep studio"
        subtitle="Generate role-aware questions from your latest analysis"
      >
        <form className="inline-form" onSubmit={handleGenerate}>
          <label>
            <span>Difficulty</span>
            <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
          <label>
            <span>Question count</span>
            <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
              <option value={4}>4</option>
              <option value={6}>6</option>
              <option value={8}>8</option>
            </select>
          </label>
          <button className="primary-button" disabled={loading} type="submit">
            {loading ? "Generating..." : "Generate questions"}
          </button>
        </form>
        {error ? <p className="error-copy">{error}</p> : null}
        {payload ? (
          <p className="muted-copy">
            Source: {payload.mode === "openai-live" ? "OpenAI live generation" : "offline fallback set"}
          </p>
        ) : null}
      </SectionCard>

      {payload?.questions?.length ? (
        <div className="question-grid">
          {payload.questions.map((item) => (
            <article className="question-card" key={item.id}>
              <div className="question-meta">
                <span>{item.skill}</span>
                <span>{item.difficulty}</span>
              </div>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="screen-state compact-state">
          Generate questions after your first resume analysis.
        </div>
      )}
    </div>
  );
};
