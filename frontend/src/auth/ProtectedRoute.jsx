
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { user, isAuthLoading } = useAuth();
  const location = useLocation();

  // Wait until backend session verification completes
  if (isAuthLoading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner"></div>
        <p>Verifying your session...</p>
      </div>
    );
  }

  // Redirect unauthenticated users to login
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
}
