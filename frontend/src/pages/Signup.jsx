
import { useState } from "react";
import {
  Eye,
  EyeOff,
  ArrowRight,
  LockKeyhole,
  Mail,
  UserRound
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      return setError("Please enter your full name.");
    }

    if (password.length < 8) {
      return setError("Password must be at least 8 characters.");
    }

    if (password !== confirm) {
      return setError("Passwords do not match.");
    }

    setLoading(true);

    try {
      const result = await signup(name, email, password);

      if (!result.success) {
        setError(result.message);
        return;
      }

      navigate("/dashboard", { replace: true });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="auth-heading">
        <span className="auth-kicker">GET STARTED — IT'S FREE</span>
        <h2>Create your account</h2>
        <p>Set up your SHNOOR workspace in just a moment.</p>
      </div>

      <form className="auth-form signup-form" onSubmit={submit}>
        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <label className="auth-label">
          Full name
          <span className="auth-input-wrap">
            <UserRound size={17} />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              required
            />
          </span>
        </label>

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
              placeholder="At least 8 characters"
              autoComplete="new-password"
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

        <label className="auth-label">
          Confirm password
          <span className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              required
            />
          </span>
        </label>

        <button
          className="auth-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Create account"}
          {!loading && <ArrowRight size={17} />}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>

      <div className="auth-secure-note signup-note">
        <LockKeyhole size={14} />
        Your account is securely stored with SHNOOR.
      </div>
    </AuthLayout>
  );
}
