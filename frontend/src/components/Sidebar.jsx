import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export const Sidebar = () => {
  const { user } = useAuth();
  const links = [
    { to: "/", label: "Dashboard" },
    { to: "/resume", label: "Resume Lab" },
    { to: "/jobs", label: "Job Matches" },
    { to: "/applications", label: "Applications" },
    { to: "/interview", label: "Interview Prep" },
    { to: "/history", label: "History" }
  ];

  if (user?.role === "recruiter") {
    links.splice(4, 0, { to: "/recruiter/jobs", label: "Recruiter Jobs" });
  }

  return (
    <aside className="sidebar">
      <div className="brand-block">
        <p className="brand-kicker">AI Career Assistant</p>
        <h2>Placement-ready, not prompt-only.</h2>
      </div>
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            className={({ isActive }) =>
              isActive ? "sidebar-link sidebar-link-active" : "sidebar-link"
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-note">
        <p>{user?.role === "recruiter" ? "Keep the job catalog fresh." : "Use the resume lab first."}</p>
        <span>
          {user?.role === "recruiter"
            ? "Seed openings, post new roles, and help candidates work against live requirements."
            : "That analysis powers job ranking, skill gaps, applications, and interview prep."}
        </span>
      </div>
    </aside>
  );
};
