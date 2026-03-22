import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { AuthPage } from "./pages/AuthPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { HistoryPage } from "./pages/HistoryPage.jsx";
import { InterviewPrepPage } from "./pages/InterviewPrepPage.jsx";
import { JobMatchesPage } from "./pages/JobMatchesPage.jsx";
import { ApplicationsPage } from "./pages/ApplicationsPage.jsx";
import { RecruiterJobsPage } from "./pages/RecruiterJobsPage.jsx";
import { ResumeAnalyzerPage } from "./pages/ResumeAnalyzerPage.jsx";

const ProtectedLayout = () => {
  const { authLoading, isAuthenticated } = useAuth();

  if (authLoading) {
    return <div className="screen-state">Loading your workspace...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return <AppShell />;
};

const PublicOnlyRoute = ({ children }) => {
  const { authLoading, isAuthenticated } = useAuth();

  if (authLoading) {
    return <div className="screen-state">Checking session...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const RecruiterOnlyRoute = ({ children }) => {
  const { authLoading, isAuthenticated, user } = useAuth();

  if (authLoading) {
    return <div className="screen-state">Checking access...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (user?.role !== "recruiter") {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/auth"
        element={
          <PublicOnlyRoute>
            <AuthPage />
          </PublicOnlyRoute>
        }
      />
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/resume" element={<ResumeAnalyzerPage />} />
        <Route path="/jobs" element={<JobMatchesPage />} />
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/interview" element={<InterviewPrepPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route
          path="/recruiter/jobs"
          element={
            <RecruiterOnlyRoute>
              <RecruiterJobsPage />
            </RecruiterOnlyRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
