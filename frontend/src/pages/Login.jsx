
import { useState } from "react";
import {
  Eye,
  EyeOff,
  ArrowRight,
  LockKeyhole,
  Mail
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await login(email, password);

      if (!result.success) {
        setError(result.message);
        return;
      }

      navigate(
        location.state?.from?.pathname || "/dashboard",
        { replace: true }
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="auth-heading">
        <span className="auth-kicker">WELCOME BACK</span>
        <h2>Sign in to your account</h2>
        <p>Pick up where you left off. Your workspace is waiting.</p>
      </div>

      <form className="auth-form" onSubmit={submit}>
        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <label className="auth-label">
          Email address
          <span className="auth-input-wrap">
            <Mail size={17} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </span>
        </label>

        <label className="auth-label">
          Password
          <span className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShow((v) => !v)}
              aria-label="Toggle password visibility"
            >
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
        </label>

        <div className="auth-form-options">
          <label className="remember-option">
            <input type="checkbox" />
            Remember me
          </label>

          <Link to="/forgot-password" className="auth-muted">
              Forgot password?
          </Link>
        </div>

        <button
          className="auth-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign in"}
          {!loading && <ArrowRight size={17} />}
        </button>
      </form>

      <p className="auth-switch">
        Don't have an account? <Link to="/signup">Create an account</Link>
      </p>

      <div className="auth-divider">SECURE WORKSPACE ACCESS</div>

      <div className="auth-secure-note">
        <LockKeyhole size={14} />
        Your workspace is protected.
      </div>
    </AuthLayout>
  );
}
