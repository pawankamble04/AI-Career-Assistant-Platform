import { startTransition, useRef, useState } from "react";
import { SectionCard } from "../components/SectionCard.jsx";
import { TagList } from "../components/TagList.jsx";
import { roleOptions } from "../constants/roles.js";
import { sampleResume } from "../constants/sampleResume.js";
import { useAuth } from "../context/AuthContext.jsx";
import { historyApi, resumeApi } from "../services/api.js";
import { downloadBlob } from "../utils/download.js";

export const ResumeAnalyzerPage = () => {
  const { token } = useAuth();
  const parseFileInputRef = useRef(null);
  const analyzeFileInputRef = useRef(null);
  const [targetRole, setTargetRole] = useState(roleOptions[0]);
  const [resumeText, setResumeText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzingPdf, setAnalyzingPdf] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [uploadSummary, setUploadSummary] = useState(null);

  const handleAnalyze = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = await resumeApi.analyze(token, {
        targetRole,
        resumeText
      });
      startTransition(() => {
        setAnalysis(payload.analysis);
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePdfUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setUploading(true);
    setError("");

    try {
      const payload = await resumeApi.parsePdf(token, file);
      setResumeText(payload.extractedText);
      setUploadSummary({
        fileName: payload.fileName,
        pageCount: payload.pageCount,
        wordCount: payload.wordCount
      });
      setAnalysis(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handlePdfAnalyze = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setAnalyzingPdf(true);
    setError("");

    try {
      const payload = await resumeApi.analyzePdf(token, {
        file,
        targetRole
      });
      setResumeText(payload.parsedResume.extractedText);
      setUploadSummary({
        fileName: payload.parsedResume.fileName,
        pageCount: payload.parsedResume.pageCount,
        wordCount: payload.parsedResume.wordCount
      });
      startTransition(() => {
        setAnalysis(payload.analysis);
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setAnalyzingPdf(false);
      event.target.value = "";
    }
  };

  const handleUseSample = () => {
    setResumeText(sampleResume);
    setUploadSummary({
      fileName: "Sample resume",
      pageCount: 1,
      wordCount: sampleResume.split(/\s+/).filter(Boolean).length
    });
  };

  const handleExport = async () => {
    if (!analysis?.id) {
      return;
    }

    setExporting(true);
    setError("");

    try {
      const { blob, fileName } = await historyApi.exportReport(token, analysis.id);
      downloadBlob(
        blob,
        fileName || `${targetRole.toLowerCase().replace(/\s+/g, "-")}-analysis-report.pdf`
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="page-grid">
      <SectionCard
        title="Resume lab"
        subtitle="Upload a PDF or paste resume text, choose a role, and get an explainable readiness report"
        actions={
          <div className="resume-lab-actions">
            <button className="ghost-button" onClick={handleUseSample} type="button">
              Use sample resume
            </button>
            <button
              className="ghost-button"
              onClick={() => parseFileInputRef.current?.click()}
              type="button"
            >
              {uploading ? "Parsing PDF..." : "Upload PDF"}
            </button>
            <button
              className="primary-button"
              onClick={() => analyzeFileInputRef.current?.click()}
              type="button"
            >
              {analyzingPdf ? "Analyzing PDF..." : "Upload & analyze"}
            </button>
          </div>
        }
      >
        <input
          ref={parseFileInputRef}
          accept=".pdf,application/pdf"
          className="hidden-input"
          onChange={handlePdfUpload}
          type="file"
        />
        <input
          ref={analyzeFileInputRef}
          accept=".pdf,application/pdf"
          className="hidden-input"
          onChange={handlePdfAnalyze}
          type="file"
        />

        <div className="resume-upload-panel">
          <div className="resume-upload-copy">
            <p className="eyebrow">PDF parsing</p>
            <h3>Choose your path: review extracted text or analyze instantly</h3>
            <p>
              The PDF is processed in memory. You can either fill the editor first for cleanup, or send it straight into the analysis engine in one click.
            </p>
          </div>

          <div className="resume-upload-meta">
            {uploadSummary ? (
              <>
                <div className="upload-meta-pill">
                  <span>File</span>
                  <strong>{uploadSummary.fileName}</strong>
                </div>
                <div className="upload-meta-pill">
                  <span>Pages</span>
                  <strong>{uploadSummary.pageCount}</strong>
                </div>
                <div className="upload-meta-pill">
                  <span>Words</span>
                  <strong>{uploadSummary.wordCount}</strong>
                </div>
              </>
            ) : (
              <>
                <div className="upload-meta-pill">
                  <span>Supported</span>
                  <strong>PDF only</strong>
                </div>
                <div className="upload-meta-pill">
                  <span>Limit</span>
                  <strong>Up to 5 MB</strong>
                </div>
                <div className="upload-meta-pill">
                  <span>Flow</span>
                  <strong>Parse or instant analyze</strong>
                </div>
              </>
            )}
          </div>
        </div>

        <form className="form-stack" onSubmit={handleAnalyze}>
          <label>
            <span>Target role</span>
            <select value={targetRole} onChange={(event) => setTargetRole(event.target.value)}>
              {roleOptions.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Resume text</span>
            <textarea
              value={resumeText}
              onChange={(event) => setResumeText(event.target.value)}
              placeholder="Paste the resume content here or upload a PDF..."
              rows={16}
              required
            />
          </label>
          {error ? <p className="error-copy">{error}</p> : null}
          <button className="primary-button" disabled={submitting || uploading || analyzingPdf} type="submit">
            {submitting ? "Analyzing..." : "Analyze resume"}
          </button>
        </form>
      </SectionCard>

      {analysis ? (
        <>
          <div className="stats-grid">
            <StatBlock label="Score" value={`${analysis.score}/100`} />
            <StatBlock label="Detected skills" value={analysis.detectedSkills.length} />
            <StatBlock label="Missing skills" value={analysis.missingSkills.length} />
          </div>

          <SectionCard
            title="AI coaching"
            subtitle="This layer uses OpenAI when configured and falls back to the local engine otherwise"
            actions={
              <div className="section-card-actions">
                <span className="mode-badge">
                  {analysis.mode === "openai-live" ? "OpenAI live" : "Offline guidance"}
                </span>
                <button
                  className="ghost-button"
                  disabled={exporting}
                  onClick={handleExport}
                  type="button"
                >
                  {exporting ? "Preparing PDF..." : "Export PDF report"}
                </button>
              </div>
            }
          >
            <div className="coach-grid">
              <div className="coach-copy">
                <strong>Summary</strong>
                <p>{analysis.coach.summary}</p>
              </div>
              <div className="coach-copy">
                <strong>Recruiter perspective</strong>
                <p>{analysis.coach.recruiterPerspective}</p>
              </div>
              <div className="coach-copy">
                <strong>Priority fixes</strong>
                <div className="timeline-list">
                  {analysis.coach.priorityFixes.map((item) => (
                    <div key={item}>{item}</div>
                  ))}
                </div>
              </div>
              <div className="coach-copy">
                <strong>Interview focus</strong>
                <TagList items={analysis.coach.interviewFocus} muted />
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Strengths" subtitle="What the current resume already does well">
            <div className="timeline-list">
              {analysis.strengths.map((strength) => (
                <div key={strength}>{strength}</div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Missing skills" subtitle="These are the most important role-specific gaps">
            <TagList items={analysis.missingSkills} muted />
          </SectionCard>

          <SectionCard title="Rule-based fixes" subtitle="Deterministic improvements used by the scoring engine">
            <div className="timeline-list">
              {analysis.suggestions.map((suggestion) => (
                <div key={suggestion}>{suggestion}</div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Score breakdown" subtitle="Explainable buckets instead of a mystery number">
            <div className="breakdown-list">
              {analysis.scoreBreakdown.map((item) => (
                <div key={item.label} className="breakdown-row">
                  <div>
                    <strong>{item.label}</strong>
                    <span>
                      {item.value}/{item.max}
                    </span>
                  </div>
                  <div className="meter">
                    <span style={{ width: `${(item.value / item.max) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </>
      ) : null}
    </div>
  );
};

const StatBlock = ({ label, value }) => {
  return (
    <div className="mini-stat">
      <p>{label}</p>
      <strong>{value}</strong>
    </div>
  );
};
