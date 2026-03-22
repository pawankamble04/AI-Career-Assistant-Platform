import { Link } from "react-router-dom";
import { useEffect, useId, useState } from "react";
import { SectionCard } from "../components/SectionCard.jsx";
import { StatCard } from "../components/StatCard.jsx";
import { TagList } from "../components/TagList.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { historyApi, promptApi } from "../services/api.js";

const getReadinessLabel = (score = 0) => {
  if (score >= 85) {
    return "Interview-ready";
  }

  if (score >= 70) {
    return "Strong momentum";
  }

  if (score >= 55) {
    return "Needs sharpening";
  }

  return "Build the foundation";
};

const getGreeting = (name = "there") => {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return `${greeting}, ${name.split(" ")[0]}.`;
};

const formatShortDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric"
  });

const getPromptDateLabel = (item) => {
  if (item.updatedAt && item.updatedAt !== item.createdAt) {
    return `Updated ${formatShortDate(item.updatedAt)}`;
  }

  return formatShortDate(item.createdAt);
};

const getPromptExecutionBadge = (mode) => {
  if (mode === "openai-live") {
    return "OpenAI live";
  }

  if (mode === "offline-fallback") {
    return "Offline fallback";
  }

  return "Offline preview";
};

const actionCards = [
  {
    to: "/resume",
    eyebrow: "Resume Lab",
    title: "Refine your story",
    copy: "Update your resume against a target role and tighten the proof behind your strongest projects.",
    accent: "warm",
    cta: "Open resume lab"
  },
  {
    to: "/jobs",
    eyebrow: "Job Matches",
    title: "Aim for better-fit roles",
    copy: "See which jobs already align with your current skills and which gaps keep lowering your match rate.",
    accent: "sage",
    cta: "Review matches"
  },
  {
    to: "/interview",
    eyebrow: "Interview Prep",
    title: "Convert gaps into practice",
    copy: "Generate targeted questions from your missing skills before your next application cycle.",
    accent: "pearl",
    cta: "Start preparation"
  }
];

const promptModes = [
  {
    id: "resume",
    label: "Resume Upgrade",
    hint: "Generate a prompt to rewrite your resume around missing skills and stronger proof."
  },
  {
    id: "interview",
    label: "Interview Practice",
    hint: "Generate a prompt for targeted questions, mock answers, and follow-up drilling."
  },
  {
    id: "job",
    label: "Job Targeting",
    hint: "Generate a prompt for tailoring your profile toward the strongest current match."
  },
  {
    id: "brand",
    label: "Personal Branding",
    hint: "Generate a prompt for headline, summary, or LinkedIn-style positioning."
  }
];

const buildPrompt = ({
  mode,
  latest,
  primaryGap,
  coachFixes,
  focusSkills,
  primaryMatch,
  extraContext
}) => {
  if (!latest) {
    return `Help me create a career improvement plan from my resume. Ask me for my target role, current skills, strongest projects, and missing skills, then generate a focused action plan.`;
  }

  const sharedContext = [
    `Target role: ${latest.targetRole}`,
    `Current resume score: ${latest.score}/100`,
    `Detected skills: ${latest.detectedSkills.join(", ") || "None"}`,
    `Missing skills: ${latest.missingSkills.join(", ") || "None"}`,
    `Top improvement points: ${coachFixes.join(" | ") || "None"}`,
    `Interview focus areas: ${focusSkills.join(", ") || "None"}`,
    extraContext ? `Extra context: ${extraContext}` : ""
  ]
    .filter(Boolean)
    .join("\n");

  if (mode === "resume") {
    return `Act as a senior resume strategist.\n\n${sharedContext}\n\nRewrite my resume content to better match the target role. Keep it truthful, ATS-friendly, and impact-focused. Improve the summary, skills ordering, project bullets, and experience bullets. Emphasize missing skills only where they can be honestly supported by adjacent work. Also give me:\n1. a stronger summary section\n2. 6 upgraded bullet points\n3. a final checklist before applying`;
  }

  if (mode === "interview") {
    return `Act as a technical interviewer and interview coach.\n\n${sharedContext}\n\nCreate a mock interview plan for this role. Prioritize the weaker areas, especially ${primaryGap}. Give me:\n1. 10 interview questions from easy to hard\n2. strong sample answers\n3. 3 follow-up questions for each weak area\n4. a final feedback summary on where I may struggle`;
  }

  if (mode === "job") {
    return `Act as a job application strategist.\n\n${sharedContext}\nTop current job match: ${
      primaryMatch
        ? `${primaryMatch.title} at ${primaryMatch.company} in ${primaryMatch.location} with ${primaryMatch.matchPercentage}% fit`
        : "No job match available yet"
    }\n\nHelp me tailor my application for the strongest-fit role. Tell me:\n1. which resume bullets to change first\n2. what keywords should appear more clearly\n3. how to explain the biggest skill gap honestly\n4. a tailored cover-letter style intro paragraph`;
  }

  return `Act as a personal branding coach for tech careers.\n\n${sharedContext}\n\nCreate a sharper professional brand for me based on my current role target. Give me:\n1. a LinkedIn headline\n2. an About section\n3. a short project showcase post\n4. 5 strong personal brand angles I can repeat across resume, LinkedIn, and interviews`;
};

export const DashboardPage = () => {
  const { token, user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [promptHistory, setPromptHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [promptMode, setPromptMode] = useState(promptModes[0].id);
  const [extraContext, setExtraContext] = useState("");
  const [copyState, setCopyState] = useState("Copy prompt");
  const [saveState, setSaveState] = useState("Save prompt");
  const [historyLoading, setHistoryLoading] = useState(true);
  const [promptNotice, setPromptNotice] = useState("");
  const [editingPromptId, setEditingPromptId] = useState("");
  const [editingPromptDraft, setEditingPromptDraft] = useState({
    label: "",
    promptText: "",
    extraContext: "",
    mode: ""
  });
  const [updatingPromptId, setUpdatingPromptId] = useState("");
  const [deletingPromptId, setDeletingPromptId] = useState("");
  const [executingPromptId, setExecutingPromptId] = useState("");
  const [promptExecution, setPromptExecution] = useState(null);

  useEffect(() => {
    let ignore = false;

    setLoading(true);
    Promise.all([historyApi.summary(token), promptApi.list(token, 8)])
      .then(([summaryPayload, promptPayload]) => {
        if (!ignore) {
          setSummary(summaryPayload);
          setPromptHistory(promptPayload.items);
          setError("");
        }
      })
      .catch((requestError) => {
        if (!ignore) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
          setHistoryLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [token]);

  if (loading) {
    return <div className="screen-state">Loading dashboard insights...</div>;
  }

  if (error) {
    return <div className="screen-state">{error}</div>;
  }

  const latest = summary?.latestAnalysis;
  const improvement = summary?.improvement || 0;
  const readinessLabel = getReadinessLabel(latest?.score || 0);
  const trendItems = summary?.scoreTrend?.slice(-6) || [];
  const primaryGap =
    summary?.topSkillGaps?.[0]?.skill || latest?.missingSkills?.[0] || "project storytelling";
  const coachStrengths = latest?.coach?.strengths?.length
    ? latest.coach.strengths
    : latest?.strengths || [];
  const coachFixes = latest?.coach?.priorityFixes?.length
    ? latest.coach.priorityFixes
    : latest?.suggestions || [];
  const focusSkills = latest?.coach?.interviewFocus?.length
    ? latest.coach.interviewFocus
    : latest?.missingSkills || [];
  const greeting = getGreeting(user?.name || "there");
  const growthCopy =
    improvement > 0
      ? "You are moving in the right direction."
      : improvement < 0
        ? "The latest version lost some alignment and needs a tighter edit."
        : "Your score is stable. Push harder on missing skills and measurable impact.";
  const primaryMatch = latest?.matchedJobs?.[0] || null;
  const matchPreview = latest?.matchedJobs?.slice(0, 3) || [];
  const breakdown = latest?.scoreBreakdown || [];
  const applicationMetrics = summary?.applicationMetrics || {
    total: 0,
    saved: 0,
    active: 0,
    offers: 0,
    followUpsDue: 0,
    recent: []
  };
  const promptMetrics = summary?.promptMetrics || {
    saved: 0,
    runs: 0,
    liveRuns: 0,
    recentRuns: []
  };
  const roleBreakdown = summary?.roleBreakdown || [];
  const activePromptMode = promptModes.find((item) => item.id === promptMode) || promptModes[0];
  const generatedPrompt = buildPrompt({
    mode: promptMode,
    latest,
    primaryGap,
    coachFixes,
    focusSkills,
    primaryMatch,
    extraContext
  });
  const focusSteps = [
    {
      title: "Tighten the resume edit",
      detail:
        coachFixes[0] ||
        "Add one sharper project bullet that shows measurable impact for your target role."
    },
    {
      title: "Aim your next application",
      detail: primaryMatch
        ? `Tailor your resume toward ${primaryMatch.title} at ${primaryMatch.company} and close the ${
            primaryMatch.missingSkills[0] || "top"
          } missing skill.`
        : "Use job matches to find the role shape that already fits your current skill profile."
    },
    {
      title: "Practice the right questions",
      detail: focusSkills.length
        ? `Prepare examples around ${focusSkills.slice(0, 2).join(" and ")} before the next interview round.`
        : "Generate a targeted interview set once you finish the next analysis."
    }
  ];

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopyState("Copied");
      window.setTimeout(() => setCopyState("Copy prompt"), 1800);
    } catch {
      setCopyState("Copy failed");
      window.setTimeout(() => setCopyState("Copy prompt"), 1800);
    }
  };

  const handleSavePrompt = async () => {
    try {
      setSaveState("Saving...");
      const payload = await promptApi.save(token, {
        analysisId: latest?.id || "",
        mode: promptMode,
        label: activePromptMode.label,
        targetRole: latest?.targetRole || "",
        promptText: generatedPrompt,
        extraContext
      });
      setPromptHistory((current) => [payload.item, ...current.filter((item) => item.id !== payload.item.id)].slice(0, 8));
      setSaveState("Saved");
      setPromptNotice("Prompt saved to history.");
      window.setTimeout(() => setSaveState("Save prompt"), 1800);
    } catch {
      setSaveState("Save failed");
      setPromptNotice("Could not save that prompt.");
      window.setTimeout(() => setSaveState("Save prompt"), 1800);
    }
  };

  const handleRunGeneratedPrompt = async () => {
    try {
      setExecutingPromptId("generator");
      const payload = await promptApi.run(token, {
        mode: promptMode,
        label: activePromptMode.label,
        targetRole: latest?.targetRole || "",
        promptText: generatedPrompt,
        extraContext
      });
      setPromptExecution(payload);
      setPromptNotice(
        payload.result.mode === "openai-live"
          ? "Prompt executed with OpenAI."
          : "Prompt executed with the local fallback runner."
      );
    } catch {
      setPromptNotice("Could not run that prompt.");
    } finally {
      setExecutingPromptId("");
    }
  };

  const handleReusePrompt = (item) => {
    setPromptMode(item.mode);
    setExtraContext(item.extraContext || "");
    setPromptNotice("Prompt settings loaded back into the generator.");
  };

  const handleStartEditPrompt = (item) => {
    setEditingPromptId(item.id);
    setEditingPromptDraft({
      label: item.label,
      promptText: item.promptText,
      extraContext: item.extraContext || "",
      mode: item.mode
    });
    setPromptNotice("");
  };

  const handleEditPromptField = (field, value) => {
    setEditingPromptDraft((current) => ({
      ...current,
      [field]: value
    }));
  };

  const handleCancelPromptEdit = () => {
    setEditingPromptId("");
    setEditingPromptDraft({
      label: "",
      promptText: "",
      extraContext: "",
      mode: ""
    });
  };

  const handleUpdatePrompt = async (promptId) => {
    try {
      setUpdatingPromptId(promptId);
      const payload = await promptApi.update(token, promptId, editingPromptDraft);
      setPromptHistory((current) =>
        current.map((item) => (item.id === promptId ? payload.item : item))
      );
      handleCancelPromptEdit();
      setPromptNotice("Prompt updated.");
    } catch {
      setPromptNotice("Could not update that prompt.");
    } finally {
      setUpdatingPromptId("");
    }
  };

  const handleDeletePrompt = async (item) => {
    const shouldDelete = window.confirm(`Delete "${item.label}" from prompt history?`);

    if (!shouldDelete) {
      return;
    }

    try {
      setDeletingPromptId(item.id);
      await promptApi.remove(token, item.id);
      setPromptHistory((current) => current.filter((prompt) => prompt.id !== item.id));

      if (editingPromptId === item.id) {
        handleCancelPromptEdit();
      }

      setPromptNotice("Prompt deleted.");
    } catch {
      setPromptNotice("Could not delete that prompt.");
    } finally {
      setDeletingPromptId("");
    }
  };

  const handleCopySavedPrompt = async (promptText) => {
    try {
      await navigator.clipboard.writeText(promptText);
      setPromptNotice("Saved prompt copied.");
    } catch {
      setPromptNotice("Copy failed.");
    }
  };

  const handleRunSavedPrompt = async (item) => {
    try {
      setExecutingPromptId(item.id);
      const payload = await promptApi.runSaved(token, item.id);
      setPromptExecution(payload);
      setPromptNotice(
        payload.result.mode === "openai-live"
          ? `Ran "${item.label}" with OpenAI.`
          : `Ran "${item.label}" with the local fallback runner.`
      );
    } catch {
      setPromptNotice("Could not run that saved prompt.");
    } finally {
      setExecutingPromptId("");
    }
  };

  const handleRunEditedPrompt = async (item) => {
    try {
      setExecutingPromptId(item.id);
      const payload = await promptApi.run(token, {
        mode: editingPromptDraft.mode || item.mode,
        label: editingPromptDraft.label || item.label,
        targetRole: item.targetRole || latest?.targetRole || "",
        promptText: editingPromptDraft.promptText || item.promptText,
        extraContext: editingPromptDraft.extraContext
      });
      setPromptExecution(payload);
      setPromptNotice(
        payload.result.mode === "openai-live"
          ? `Ran the edited draft for "${item.label}".`
          : `Ran the edited draft for "${item.label}" with local fallback.`
      );
    } catch {
      setPromptNotice("Could not run that edited draft.");
    } finally {
      setExecutingPromptId("");
    }
  };

  const handleCopyExecutionOutput = async () => {
    if (!promptExecution?.result?.output) {
      return;
    }

    try {
      await navigator.clipboard.writeText(promptExecution.result.output);
      setPromptNotice("Prompt result copied.");
    } catch {
      setPromptNotice("Could not copy the prompt result.");
    }
  };

  return (
    <div className="dashboard-home">
      <section className="dashboard-hero dashboard-rise" style={{ "--delay": "30ms" }}>
        <div className="dashboard-hero-copy">
          <p className="eyebrow">{greeting}</p>
          <h2>
            {latest
              ? `${latest.targetRole} readiness, with a sharper command center`
              : "Turn one resume into a placement operating system"}
          </h2>
          <p className="dashboard-lead">
            {latest
              ? "This home now behaves like a daily workspace. It highlights what your resume is signaling, what keeps reducing job fit, and which move creates the fastest lift."
              : "Start with one resume analysis and this space turns into your score story, job-fit radar, and interview practice launchpad."}
          </p>

          <div className="dashboard-hero-actions">
            <Link className="primary-button" to="/resume">
              {latest ? "Improve latest resume" : "Start first analysis"}
            </Link>
            <Link className="ghost-button" to={latest ? "/jobs" : "/interview"}>
              {latest ? "See ranked matches" : "Explore prep studio"}
            </Link>
          </div>

          <div className="dashboard-signal-grid">
            <SignalPill
              label="Current mode"
              value={latest?.mode === "openai-live" ? "OpenAI live" : "Offline guidance"}
            />
            <SignalPill label="Primary gap" value={primaryGap} />
            <SignalPill label="Momentum" value={`${improvement >= 0 ? "+" : ""}${improvement}`} />
          </div>
        </div>

        <div className="dashboard-hero-visual">
          <div className="orbital-score">
            <div className="orbital-ring orbital-ring-one" />
            <div className="orbital-ring orbital-ring-two" />
            <div className="orbital-core">
              <small>readiness</small>
              <strong>{latest ? latest.score : "--"}</strong>
              <span>{latest ? readinessLabel : "Waiting for first scan"}</span>
            </div>
          </div>

          <div className="trajectory-card dashboard-rise" style={{ "--delay": "180ms" }}>
            <div className="trajectory-head">
              <span className="snapshot-label">Momentum arc</span>
              <strong>{trendItems.length ? `${trendItems.length} runs` : "No history yet"}</strong>
            </div>
            <TrendSparkline items={trendItems} />
            <div className="trajectory-meta">
              <div>
                <span>Latest</span>
                <strong>{latest?.score || "--"}</strong>
              </div>
              <div>
                <span>Average</span>
                <strong>{summary?.averageScore || "--"}</strong>
              </div>
              <div>
                <span>Delta</span>
                <strong>{`${improvement >= 0 ? "+" : ""}${improvement}`}</strong>
              </div>
            </div>
          </div>

          <div className="hero-float-card hero-float-top dashboard-rise" style={{ "--delay": "240ms" }}>
            <span>Movement</span>
            <strong>{`${improvement >= 0 ? "+" : ""}${improvement}`}</strong>
            <small>{growthCopy}</small>
          </div>

          <div className="hero-float-card hero-float-bottom dashboard-rise" style={{ "--delay": "320ms" }}>
            <span>Best match right now</span>
            <strong>{primaryMatch ? `${primaryMatch.matchPercentage}%` : "Waiting for scan"}</strong>
            <small>
              {primaryMatch
                ? `${primaryMatch.title} at ${primaryMatch.company}`
                : "Run one resume scan to unlock job ranking"}
            </small>
          </div>
        </div>
      </section>

      <div className="dashboard-command-grid">
        <section className="mission-panel dashboard-rise" style={{ "--delay": "120ms" }}>
          <div className="mission-header">
            <div>
              <p className="eyebrow">Next 72 hours</p>
              <h3>Three moves that shift your profile fastest</h3>
            </div>
            <Link className="ghost-button" to="/resume">
              Work the plan
            </Link>
          </div>
          <div className="mission-steps">
            {focusSteps.map((step, index) => (
              <div className="mission-step" key={step.title}>
                <div className="mission-step-index">0{index + 1}</div>
                <div className="mission-step-copy">
                  <strong>{step.title}</strong>
                  <p>{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="match-radar dashboard-rise" style={{ "--delay": "180ms" }}>
          <div className="match-radar-head">
            <div>
              <p className="eyebrow">Application radar</p>
              <h3>{primaryMatch ? "Your strongest opening right now" : "Jobs appear after analysis"}</h3>
            </div>
            {primaryMatch ? <span className="mode-badge">{primaryMatch.matchPercentage}% fit</span> : null}
          </div>

          {primaryMatch ? (
            <>
              <div className="match-radar-hero">
                <div className="match-radar-score">{primaryMatch.matchPercentage}%</div>
                <div className="match-radar-copy">
                  <strong>{primaryMatch.title}</strong>
                  <p>{primaryMatch.company} | {primaryMatch.location}</p>
                  <TagList items={primaryMatch.matchedSkills} />
                </div>
              </div>
              <div className="match-radar-list">
                {matchPreview.map((job) => (
                  <div className="match-radar-row" key={job.id}>
                    <div>
                      <strong>{job.title}</strong>
                      <p>{job.company}</p>
                    </div>
                    <span>{job.matchPercentage}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="muted-copy">Once you analyze a resume, this panel surfaces your best-fit openings first.</p>
          )}
        </section>
      </div>

      <div className="dashboard-actions-grid">
        {actionCards.map((item, index) => (
          <Link
            key={item.to}
            className={`action-card action-card-${item.accent} dashboard-rise`}
            style={{ "--delay": `${150 + index * 90}ms` }}
            to={item.to}
          >
            <p className="eyebrow">{item.eyebrow}</p>
            <h3>{item.title}</h3>
            <p>{item.copy}</p>
            <span className="action-card-cta">{item.cta}</span>
          </Link>
        ))}
      </div>

      <div className="stats-grid dashboard-stats-grid">
        <StatCard
          label="Total analyses"
          value={summary?.totalAnalyses || 0}
          detail="Saved across your workspace"
          className="dashboard-rise"
          style={{ "--delay": "200ms" }}
        />
        <StatCard
          label="Average score"
          value={`${summary?.averageScore || 0}/100`}
          detail="Explainable readiness score"
          tone="accent"
          className="dashboard-rise"
          style={{ "--delay": "260ms" }}
        />
        <StatCard
          label="Top blocker"
          value={primaryGap}
          detail="The gap appearing most often right now"
          className="dashboard-rise"
          style={{ "--delay": "320ms" }}
        />
        <StatCard
          label="Active applications"
          value={applicationMetrics.active}
          detail={`${applicationMetrics.total} tracked in total`}
          className="dashboard-rise"
          style={{ "--delay": "380ms" }}
        />
        <StatCard
          label="Prompt runs"
          value={promptMetrics.runs}
          detail={`${promptMetrics.liveRuns} live executions`}
          className="dashboard-rise"
          style={{ "--delay": "440ms" }}
        />
      </div>

      <div className="dashboard-insight-grid">
        <SectionCard
          title="Score anatomy"
          subtitle="Your latest readiness score split into explainable buckets"
        >
          {breakdown.length ? (
            <div className="score-anatomy-grid">
              {breakdown.map((item, index) => (
                <div
                  className="anatomy-card dashboard-rise"
                  key={item.label}
                  style={{ "--delay": `${120 + index * 70}ms` }}
                >
                  <div className="anatomy-head">
                    <strong>{item.label}</strong>
                    <span>
                      {item.value}/{item.max}
                    </span>
                  </div>
                  <div className="anatomy-track">
                    <span style={{ width: `${(item.value / item.max) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted-copy">Run an analysis to reveal the score breakdown.</p>
          )}
        </SectionCard>

        <SectionCard
          title="Recurring gaps"
          subtitle="These weak spots are showing up repeatedly across your recent runs"
          actions={<span className="mode-badge">{summary?.topSkillGaps?.length || 0} tracked</span>}
        >
          {summary?.topSkillGaps?.length ? (
            <div className="focus-gap-list">
              {summary.topSkillGaps.map((item, index) => (
                <div
                  className="focus-gap-row dashboard-rise"
                  key={item.skill}
                  style={{ "--delay": `${160 + index * 60}ms` }}
                >
                  <div className="focus-gap-meta">
                    <strong>{item.skill}</strong>
                    <span>{item.frequency} appearances</span>
                  </div>
                  <div className="focus-gap-track">
                    <span
                      style={{
                        width: `${Math.max(
                          18,
                          (item.frequency / Math.max(summary.totalAnalyses || 1, 1)) * 100
                        )}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted-copy">Skill patterns appear here once you have analysis history.</p>
          )}
        </SectionCard>
      </div>

      <div className="dashboard-detail-grid">
        <SectionCard
          title="Pipeline pulse"
          subtitle="Application tracking, follow-up pressure, and the jobs currently moving"
        >
          <div className="pipeline-summary-grid">
            <div className="snapshot-block">
              <span className="snapshot-label">Saved</span>
              <strong>{applicationMetrics.saved}</strong>
            </div>
            <div className="snapshot-block">
              <span className="snapshot-label">Active</span>
              <strong>{applicationMetrics.active}</strong>
            </div>
            <div className="snapshot-block">
              <span className="snapshot-label">Offers</span>
              <strong>{applicationMetrics.offers}</strong>
            </div>
            <div className="snapshot-block">
              <span className="snapshot-label">Follow-ups due</span>
              <strong>{applicationMetrics.followUpsDue}</strong>
            </div>
          </div>

          {applicationMetrics.recent?.length ? (
            <div className="compact-story-list">
              {applicationMetrics.recent.map((item) => (
                <div key={item.id}>
                  <strong>{item.job.title}</strong>
                  <p className="muted-copy">
                    {item.job.company} | {item.status}
                    {item.followUpDate ? ` | follow up ${item.followUpDate}` : ""}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted-copy">No applications tracked yet. Save a job from the matches page to start the pipeline.</p>
          )}
        </SectionCard>

        <SectionCard
          title="Prompt activity"
          subtitle="Saved prompts, execution history, and which role lanes you are optimizing most"
        >
          <div className="pipeline-summary-grid">
            <div className="snapshot-block">
              <span className="snapshot-label">Saved prompts</span>
              <strong>{promptMetrics.saved}</strong>
            </div>
            <div className="snapshot-block">
              <span className="snapshot-label">Runs</span>
              <strong>{promptMetrics.runs}</strong>
            </div>
            <div className="snapshot-block">
              <span className="snapshot-label">Live runs</span>
              <strong>{promptMetrics.liveRuns}</strong>
            </div>
            <div className="snapshot-block">
              <span className="snapshot-label">Role lanes</span>
              <strong>{roleBreakdown.length}</strong>
            </div>
          </div>

          {roleBreakdown.length ? (
            <div className="focus-gap-list">
              {roleBreakdown.map((item) => (
                <div className="focus-gap-row" key={item.role}>
                  <div className="focus-gap-meta">
                    <strong>{item.role}</strong>
                    <span>{item.count} analyses</span>
                  </div>
                  <div className="focus-gap-track">
                    <span
                      style={{
                        width: `${Math.max(
                          18,
                          (item.count / Math.max(summary.totalAnalyses || 1, 1)) * 100
                        )}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted-copy">Role coverage appears once you analyze resumes against different targets.</p>
          )}

          {promptMetrics.recentRuns?.length ? (
            <div className="prompt-run-history-list">
              {promptMetrics.recentRuns.map((item) => (
                <div className="prompt-run-history-card" key={item.id}>
                  <div className="prompt-history-meta">
                    <div>
                      <strong>{item.label}</strong>
                      <p>
                        {item.targetRole || "General"} | {getPromptExecutionBadge(item.resultMode)}
                      </p>
                    </div>
                    <span className="mode-badge">{item.mode}</span>
                  </div>
                  <p className="prompt-history-preview">{item.outputPreview}...</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted-copy">Prompt execution history shows up here after your first run.</p>
          )}
        </SectionCard>
      </div>

      <div className="dashboard-detail-grid">
        <SectionCard
          title="Latest analysis snapshot"
          subtitle="A quick read of the resume version driving your current job and interview flows"
        >
          {latest ? (
            <div className="snapshot-grid">
              <div className="snapshot-block">
                <span className="snapshot-label">Resume preview</span>
                <p>{latest.resumePreview}...</p>
              </div>
              <div className="snapshot-block">
                <span className="snapshot-label">Detected skills</span>
                <TagList items={latest.detectedSkills} />
              </div>
              <div className="snapshot-block">
                <span className="snapshot-label">Missing skills</span>
                <TagList items={latest.missingSkills} muted />
              </div>
              <div className="snapshot-block">
                <span className="snapshot-label">Strengths to preserve</span>
                <div className="compact-story-list">
                  {coachStrengths.map((item) => (
                    <div key={item}>{item}</div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="muted-copy">No analysis yet. Once you run one, this panel becomes your resume snapshot.</p>
          )}
        </SectionCard>

        <SectionCard
          title="Coach direction"
          subtitle="Where to fix, what to keep, and what to practice next"
          actions={
            latest ? (
              <span className="mode-badge">
                {latest.mode === "openai-live" ? "OpenAI live" : "Offline guidance"}
              </span>
            ) : null
          }
        >
          {latest ? (
            <div className="coach-home-grid">
              <div className="coach-home-block coach-home-highlight">
                <span className="snapshot-label">Coach summary</span>
                <p>{latest.coach?.summary || "Run a fresh analysis to generate coaching insight."}</p>
              </div>
              <div className="coach-home-block">
                <span className="snapshot-label">Recruiter view</span>
                <p>
                  {latest.coach?.recruiterPerspective ||
                    "The recruiter perspective appears after the next analysis."}
                </p>
              </div>
              <div className="coach-home-block">
                <span className="snapshot-label">Next fixes</span>
                <div className="compact-story-list">
                  {coachFixes.map((item) => (
                    <div key={item}>{item}</div>
                  ))}
                </div>
              </div>
              <div className="coach-home-block">
                <span className="snapshot-label">Interview focus</span>
                <TagList items={focusSkills} muted />
              </div>
            </div>
          ) : (
            <p className="muted-copy">Your coaching summary will appear here after the first analysis.</p>
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="AI prompt generator"
        subtitle="Turn your latest analysis into ready-to-use prompts for ChatGPT or run them directly here"
        actions={
          <div className="prompt-actions">
            <button className="ghost-button" onClick={handleCopyPrompt} type="button">
              {copyState}
            </button>
            <button
              className="ghost-button"
              disabled={executingPromptId === "generator"}
              onClick={handleRunGeneratedPrompt}
              type="button"
            >
              {executingPromptId === "generator" ? "Running..." : "Run with AI"}
            </button>
            <button className="primary-button" onClick={handleSavePrompt} type="button">
              {saveState}
            </button>
          </div>
        }
      >
        <div className="prompt-generator-grid">
          <div className="prompt-generator-controls">
            <div className="prompt-mode-grid">
              {promptModes.map((item) => (
                <button
                  key={item.id}
                  className={item.id === promptMode ? "prompt-mode-card prompt-mode-active" : "prompt-mode-card"}
                  onClick={() => setPromptMode(item.id)}
                  type="button"
                >
                  <strong>{item.label}</strong>
                  <span>{item.hint}</span>
                </button>
              ))}
            </div>

            <label className="search-field">
              <span>Extra context</span>
              <textarea
                value={extraContext}
                onChange={(event) => setExtraContext(event.target.value)}
                placeholder="Add company name, specific role details, a project you want emphasized, or anything else..."
                rows={5}
              />
            </label>

            <div className="prompt-meta-card">
              <strong>{activePromptMode.label}</strong>
              <p>{activePromptMode.hint}</p>
              <div className="prompt-context-tags">
                <span>{latest?.targetRole || "No target role yet"}</span>
                <span>{primaryGap}</span>
                <span>{primaryMatch ? `${primaryMatch.matchPercentage}% fit role` : "No match yet"}</span>
              </div>
            </div>
          </div>

          <div className="prompt-preview-card">
            <div className="prompt-preview-head">
              <div>
                <p className="eyebrow">Generated prompt</p>
                <h3>Prompt ready to paste</h3>
              </div>
              <span className="mode-badge">{activePromptMode.label}</span>
            </div>
            <textarea readOnly rows={16} value={generatedPrompt} />
            <p className="muted-copy">
              This prompt is built from your current dashboard state, including score, gaps, job match, and coaching signals.
            </p>
          </div>
        </div>

        {promptExecution ? (
          <div className="prompt-run-panel">
            <div className="prompt-history-head">
              <div>
                <p className="eyebrow">Execution result</p>
                <h3>{promptExecution.prompt.label}</h3>
              </div>
              <div className="prompt-actions">
                <span className="mode-badge">
                  {getPromptExecutionBadge(promptExecution.result.mode)}
                </span>
                <button className="ghost-button" onClick={handleCopyExecutionOutput} type="button">
                  Copy result
                </button>
              </div>
            </div>

            <div className="prompt-run-meta">
              <span>{promptExecution.prompt.targetRole || "General prompt"}</span>
              <span>{promptExecution.prompt.mode}</span>
              <span>{formatShortDate(promptExecution.result.generatedAt)}</span>
            </div>

            <textarea
              className="prompt-run-output"
              readOnly
              rows={14}
              value={promptExecution.result.output}
            />
          </div>
        ) : null}

        <div className="prompt-history-panel">
          <div className="prompt-history-head">
            <div>
              <p className="eyebrow">Saved prompts</p>
              <h3>Prompt history</h3>
            </div>
            <span className="mode-badge">{promptHistory.length} saved</span>
          </div>

          {promptNotice ? <p className="muted-copy prompt-panel-message">{promptNotice}</p> : null}

          {historyLoading ? (
            <p className="muted-copy">Loading prompt history...</p>
          ) : promptHistory.length ? (
            <div className="prompt-history-list">
              {promptHistory.map((item) => (
                <div className="prompt-history-card" key={item.id}>
                  <div className="prompt-history-meta">
                    <div>
                      <strong>{item.label}</strong>
                      <p>
                        {item.targetRole || "General"} | {getPromptDateLabel(item)}
                      </p>
                    </div>
                    <span className="mode-badge">{item.mode}</span>
                  </div>

                  {editingPromptId === item.id ? (
                    <div className="prompt-edit-stack">
                      <label className="search-field">
                        <span>Prompt label</span>
                        <input
                          onChange={(event) => handleEditPromptField("label", event.target.value)}
                          type="text"
                          value={editingPromptDraft.label}
                        />
                      </label>

                      <label className="search-field">
                        <span>Extra context</span>
                        <textarea
                          onChange={(event) => handleEditPromptField("extraContext", event.target.value)}
                          rows={3}
                          value={editingPromptDraft.extraContext}
                        />
                      </label>

                      <label className="search-field">
                        <span>Prompt text</span>
                        <textarea
                          onChange={(event) => handleEditPromptField("promptText", event.target.value)}
                          rows={9}
                          value={editingPromptDraft.promptText}
                        />
                      </label>

                      <div className="prompt-history-actions">
                        <button
                          className="ghost-button"
                          disabled={executingPromptId === item.id}
                          onClick={() => handleRunEditedPrompt(item)}
                          type="button"
                        >
                          {executingPromptId === item.id ? "Running..." : "Run draft"}
                        </button>
                        <button
                          className="primary-button"
                          disabled={updatingPromptId === item.id}
                          onClick={() => handleUpdatePrompt(item.id)}
                          type="button"
                        >
                          {updatingPromptId === item.id ? "Saving..." : "Save changes"}
                        </button>
                        <button className="ghost-button" onClick={handleCancelPromptEdit} type="button">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="prompt-history-preview">{item.promptText.slice(0, 180)}...</p>
                      <div className="prompt-history-actions">
                        <button
                          className="ghost-button"
                          disabled={executingPromptId === item.id}
                          onClick={() => handleRunSavedPrompt(item)}
                          type="button"
                        >
                          {executingPromptId === item.id ? "Running..." : "Run"}
                        </button>
                        <button className="ghost-button" onClick={() => handleReusePrompt(item)} type="button">
                          Reuse
                        </button>
                        <button
                          className="ghost-button"
                          onClick={() => handleCopySavedPrompt(item.promptText)}
                          type="button"
                        >
                          Copy
                        </button>
                        <button
                          className="ghost-button"
                          onClick={() => handleStartEditPrompt(item)}
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          className="ghost-button danger-button"
                          disabled={deletingPromptId === item.id}
                          onClick={() => handleDeletePrompt(item)}
                          type="button"
                        >
                          {deletingPromptId === item.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="muted-copy">Save a prompt here and it will show up as reusable history.</p>
          )}
        </div>
      </SectionCard>
    </div>
  );
};

const SignalPill = ({ label, value }) => {
  return (
    <div className="signal-pill">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
};

const TrendSparkline = ({ items }) => {
  const gradientId = useId();

  if (!items.length) {
    return <div className="sparkline-empty">Run more analyses to reveal the motion path.</div>;
  }

  const width = 320;
  const height = 110;
  const padding = 12;
  const scores = items.map((item) => item.score);
  const min = Math.min(...scores);
  const max = Math.max(...scores);
  const range = Math.max(max - min, 1);
  const points = items.map((item, index) => {
    const x =
      padding +
      index * ((width - padding * 2) / Math.max(items.length - 1, 1));
    const y =
      height -
      padding -
      ((item.score - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  });
  const linePoints = points.join(" ");
  const areaPoints = `${padding},${height - padding} ${linePoints} ${width - padding},${height - padding}`;

  return (
    <svg className="trend-sparkline" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="rgba(217, 108, 61, 0.38)" />
          <stop offset="100%" stopColor="rgba(217, 108, 61, 0.02)" />
        </linearGradient>
      </defs>
      <polygon fill={`url(#${gradientId})`} points={areaPoints} />
      <polyline className="trend-sparkline-line" fill="none" points={linePoints} />
      {points.map((point, index) => {
        const [cx, cy] = point.split(",");
        return <circle key={`${point}-${index}`} className="trend-sparkline-dot" cx={cx} cy={cy} r="4" />;
      })}
    </svg>
  );
};
