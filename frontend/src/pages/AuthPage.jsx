import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const authModeCopy = {
  login: {
    eyebrow: "Welcome back",
    title: "Enter your workspace",
    description:
      "Pick up your resume analysis, job pipeline, saved prompts, and interview prep exactly where you left them."
  },
  register: {
    eyebrow: "Create access",
    title: "Launch a new workspace",
    description:
      "Start as a candidate or recruiter and unlock a cleaner path from resume insight to real next-step action."
  }
};

const authRailItems = [
  {
    title: "Candidate flow",
    copy: "Analyze resumes, track applications, and prepare for interviews without bouncing across separate tools."
  },
  {
    title: "Recruiter flow",
    copy: "Seed jobs, post openings, and keep requirements sharp so candidate matching stays grounded in real roles."
  }
];

const heroHighlights = [
  {
    title: "Resume intelligence",
    copy: "Explainable scoring, skill-gap detection, and role-specific coaching you can actually defend in an interview."
  },
  {
    title: "Job targeting",
    copy: "Move from scattered tabs to one application tracker with statuses, follow-ups, and clearer role-fit signals."
  },
  {
    title: "Prompt execution",
    copy: "Generate, refine, save, and run prompts against the latest state of your workspace instead of starting from scratch."
  },
  {
    title: "Recruiter-ready mode",
    copy: "Post roles, update requirements, and keep the catalog useful instead of leaving it as static demo data."
  }
];

const heroProofItems = [
  {
    value: "4",
    label: "Connected loops",
    detail: "Analyze, target, apply, prepare"
  },
  {
    value: "2",
    label: "Workspace modes",
    detail: "Candidate and recruiter in one system"
  },
  {
    value: "1",
    label: "Shared source",
    detail: "History, prompts, jobs, and applications stay linked"
  }
];

const workflowSteps = [
  {
    step: "01",
    title: "Analyze the resume",
    copy: "Parse the document, score the core sections, and surface the missing skills that matter."
  },
  {
    step: "02",
    title: "Target the right roles",
    copy: "See stronger job matches and understand why a role fits or falls short."
  },
  {
    step: "03",
    title: "Turn gaps into prep",
    copy: "Generate prompts, interview questions, and next moves from the exact gaps you found."
  }
];

const roleNotes = {
  candidate:
    "Best if you want resume scoring, job matching, saved applications, prompt runs, and interview preparation.",
  recruiter:
    "Best if you want to publish roles, maintain the job catalog, and review requirement quality from the same workspace."
};

export const AuthPage = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const loginPasswordRef = useRef(null);
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: ""
  });
  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "candidate"
  });
  const activeModeCopy = authModeCopy[mode];
  const activeRoleNote = roleNotes[registerForm.role];

  const normalizeEmail = (value) => value.trim().toLowerCase();

  const validateLoginForm = () => {
    const normalizedEmail = normalizeEmail(loginForm.email);

    if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
      return "Enter a valid email address.";
    }

    if (!loginForm.password.trim()) {
      return "Password is required.";
    }

    return "";
  };

  const validateRegisterForm = () => {
    const normalizedEmail = normalizeEmail(registerForm.email);
    const normalizedName = registerForm.name.trim();

    if (!normalizedName) {
      return "Name is required.";
    }

    if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
      return "Enter a valid email address.";
    }

    if (registerForm.password.length < 6 || !registerForm.password.trim()) {
      return "Password must be at least 6 characters.";
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      return "Passwords do not match.";
    }

    return "";
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setNotice("");

    if (nextMode !== "login") {
      setRegisteredEmail("");
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const validationError = validateLoginForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      await login({
        email: normalizeEmail(loginForm.email),
        password: loginForm.password
      });
      navigate("/");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const validationError = validateRegisterForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      const nextEmail = normalizeEmail(registerForm.email);
      await register(
        {
          name: registerForm.name.trim(),
          email: nextEmail,
          password: registerForm.password,
          role: registerForm.role
        },
        { autoLogin: false }
      );
      setLoginForm({
        email: nextEmail,
        password: ""
      });
      setRegisterForm({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "candidate"
      });
      setMode("login");
      setRegisteredEmail(nextEmail);
      setNotice("Account created. Please log in.");
      window.setTimeout(() => {
        loginPasswordRef.current?.focus();
      }, 0);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <section className="auth-hero">
        <div aria-hidden="true" className="auth-hero-orb auth-hero-orb-one" />
        <div aria-hidden="true" className="auth-hero-orb auth-hero-orb-two" />
        <div aria-hidden="true" className="auth-hero-gridline auth-hero-gridline-one" />
        <div aria-hidden="true" className="auth-hero-gridline auth-hero-gridline-two" />
        <div className="auth-hero-main">
          <div className="auth-chip-row">
            <span className="auth-chip">Resume intelligence</span>
            <span className="auth-chip">Application pipeline</span>
            <span className="auth-chip">Prompt + interview system</span>
          </div>
          <p className="eyebrow">Career operating system</p>
          <h1>Turn one resume into a sharper path to your next role.</h1>
          <p className="hero-copy">
            Career AI connects resume analysis, job targeting, prompt execution,
            application tracking, and interview preparation so each action improves the next one.
          </p>

          <div className="hero-stat-row">
            {heroProofItems.map((item) => (
              <div className="hero-stat-card" key={item.label}>
                <span className="hero-stat-value">{item.value}</span>
                <strong>{item.label}</strong>
                <span>{item.detail}</span>
              </div>
            ))}
          </div>

          <div className="hero-workflow-card">
            <div className="hero-workflow-head">
              <div>
                <p className="eyebrow">How the flow works</p>
                <h3>One clear system, not four disconnected AI demos.</h3>
              </div>
              <span className="hero-workflow-badge">Placement-ready flow</span>
            </div>
            <div className="hero-workflow-list">
              {workflowSteps.map((item) => (
                <div className="hero-workflow-step" key={item.step}>
                  <span className="hero-workflow-index">{item.step}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="hero-highlights hero-highlights-grid">
          {heroHighlights.map((item) => (
            <div className="hero-highlight-card" key={item.title}>
              <strong>{item.title}</strong>
              <span>{item.copy}</span>
            </div>
          ))}
        </div>

        <div className="auth-proof-band">
          <div className="auth-proof-item">
            <strong>Focused for placements</strong>
            <span>Built around what candidates actually need before they apply.</span>
          </div>
          <div className="auth-proof-item">
            <strong>Grounded in real workflows</strong>
            <span>Jobs, prompts, and applications are tracked, not just generated.</span>
          </div>
          <div className="auth-proof-item">
            <strong>Ready to scale</strong>
            <span>Candidate and recruiter flows already live in the same system.</span>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-header">
          <p className="eyebrow">{activeModeCopy.eyebrow}</p>
          <h2>{activeModeCopy.title}</h2>
          <p>{activeModeCopy.description}</p>
        </div>

        <div className="auth-panel-rail">
          {authRailItems.map((item) => (
            <div className="auth-rail-card" key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.copy}</p>
            </div>
          ))}
        </div>

        <div className="auth-form-card">
          <div className="auth-form-header">
            <div>
              <p className="eyebrow">{mode === "login" ? "Secure sign in" : "Quick setup"}</p>
              <h3>
                {mode === "login"
                  ? "Continue from your latest workspace state"
                  : "Create your workspace in under a minute"}
              </h3>
            </div>
            <span className="auth-form-badge">
              {mode === "login" ? "Returning user" : "New account"}
            </span>
          </div>

          <div className="mode-toggle">
            <button
              className={mode === "login" ? "mode-active" : ""}
              onClick={() => switchMode("login")}
              type="button"
            >
              Login
            </button>
            <button
              className={mode === "register" ? "mode-active" : ""}
              onClick={() => switchMode("register")}
              type="button"
            >
              Register
            </button>
          </div>

          <p className="auth-form-caption">
            {mode === "login"
              ? "Your latest scores, saved prompts, applications, and role-specific tools stay synced after sign-in."
              : "Pick the right workspace once, then continue building from the same dashboard instead of restarting the flow."}
          </p>

          {mode === "login" ? (
            <form className="form-stack" onSubmit={handleLogin}>
              {notice ? (
                <div className="auth-success-card">
                  <div>
                    <p className="eyebrow">Account ready</p>
                    <strong>{notice}</strong>
                    <p>
                      {registeredEmail
                        ? `Use ${registeredEmail} and your password to enter the workspace.`
                        : "Use your email and password to enter the workspace."}
                    </p>
                  </div>
                </div>
              ) : null}
              <label>
                <span>Email</span>
                <input
                  autoComplete="email"
                  value={loginForm.email}
                  onChange={(event) => {
                    setError("");
                    setNotice("");
                    setRegisteredEmail("");
                    setLoginForm((current) => ({ ...current, email: event.target.value }));
                  }}
                  placeholder="you@example.com"
                  type="email"
                  required
                />
              </label>
              <label>
                <span>Password</span>
                <input
                  autoComplete="current-password"
                  ref={loginPasswordRef}
                  value={loginForm.password}
                  onChange={(event) => {
                    setError("");
                    setNotice("");
                    setRegisteredEmail("");
                    setLoginForm((current) => ({ ...current, password: event.target.value }));
                  }}
                  placeholder="Enter your password"
                  type="password"
                  required
                />
              </label>
              {error ? <p className="error-copy">{error}</p> : null}
              <button className="primary-button" disabled={submitting} type="submit">
                {submitting ? "Logging in..." : "Enter workspace"}
              </button>
            </form>
          ) : (
            <form className="form-stack" onSubmit={handleRegister}>
              <label>
                <span>Name</span>
                <input
                  autoComplete="name"
                  value={registerForm.name}
                  onChange={(event) => {
                    setError("");
                    setNotice("");
                    setRegisteredEmail("");
                    setRegisterForm((current) => ({ ...current, name: event.target.value }));
                  }}
                  placeholder="Your full name"
                  type="text"
                  required
                />
              </label>
              <label>
                <span>Email</span>
                <input
                  autoComplete="email"
                  value={registerForm.email}
                  onChange={(event) => {
                    setError("");
                    setNotice("");
                    setRegisteredEmail("");
                    setRegisterForm((current) => ({ ...current, email: event.target.value }));
                  }}
                  placeholder="you@example.com"
                  type="email"
                  required
                />
              </label>
              <label>
                <span>Workspace role</span>
                <select
                  value={registerForm.role}
                  onChange={(event) => {
                    setError("");
                    setNotice("");
                    setRegisteredEmail("");
                    setRegisterForm((current) => ({ ...current, role: event.target.value }));
                  }}
                >
                  <option value="candidate">Candidate</option>
                  <option value="recruiter">Recruiter</option>
                </select>
                <small className="field-note">{activeRoleNote}</small>
              </label>
              <label>
                <span>Password</span>
                <input
                  autoComplete="new-password"
                  minLength={6}
                  value={registerForm.password}
                  onChange={(event) => {
                    setError("");
                    setNotice("");
                    setRegisteredEmail("");
                    setRegisterForm((current) => ({ ...current, password: event.target.value }));
                  }}
                  placeholder="At least 6 characters"
                  type="password"
                  required
                />
              </label>
              <label>
                <span>Confirm password</span>
                <input
                  autoComplete="new-password"
                  minLength={6}
                  value={registerForm.confirmPassword}
                  onChange={(event) => {
                    setError("");
                    setNotice("");
                    setRegisteredEmail("");
                    setRegisterForm((current) => ({
                      ...current,
                      confirmPassword: event.target.value
                    }));
                  }}
                  placeholder="Re-enter your password"
                  type="password"
                  required
                />
              </label>
              {error ? <p className="error-copy">{error}</p> : null}
              <button className="primary-button" disabled={submitting} type="submit">
                {submitting ? "Creating account..." : "Create account"}
              </button>
            </form>
          )}

          <div className="auth-helper-grid">
            <div className="auth-helper-card">
              <div>
                <strong>{mode === "login" ? "Return to your latest work" : "No forced auto-login"}</strong>
                <p>
                  {mode === "login"
                    ? "Your resume analysis, prompt history, applications, and recruiter tools stay connected inside the same workspace."
                    : "After signup, we send you back to login so the next step feels explicit and predictable."}
                </p>
              </div>
            </div>
            <div className="auth-helper-card">
              <div>
                <strong>{mode === "login" ? "Two workspace modes" : "Choose your lane"}</strong>
                <p>
                  {mode === "login"
                    ? "Candidate and recruiter accounts both use the same clean entry point, with role-specific tools after login."
                    : "Candidates focus on resume and applications. Recruiters focus on jobs, skill requirements, and catalog quality."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
