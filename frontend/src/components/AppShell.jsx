import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Sidebar } from "./Sidebar.jsx";

export const AppShell = () => {
  const { user, logout } = useAuth();

  return (
    <div className="shell">
      <Sidebar />
      <div className="shell-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Focused placement workflow</p>
            <h1>Career AI Workspace</h1>
          </div>
          <div className="topbar-user">
            <div>
              <strong>{user?.name}</strong>
              <p>
                {user?.email}
                {user?.role ? ` | ${user.role}` : ""}
              </p>
            </div>
            <button className="ghost-button" onClick={logout} type="button">
              Logout
            </button>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
