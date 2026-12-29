
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  CheckCircle2
} from "lucide-react";
import { Link } from "react-router-dom";
import AuthLayout from "./AuthLayout.jsx";

const API_URL = import.meta.env.VITE_API_URL;

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to process your request.");
        return;
      }

      setSuccess(data.message);
    } catch (error) {
      console.error("Forgot password error:", error);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="auth-heading">
        <span className="auth-kicker">ACCOUNT RECOVERY</span>

        <h2>Forgot your password?</h2>

        <p>
          No worries. Enter your registered email address
          and we'll send you a password reset link.
        </p>
      </div>

      <form className="auth-form" onSubmit={submit}>
        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="auth-success" role="status">
            <CheckCircle2 size={17} />
            {success}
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
              disabled={loading || !!success}
            />
          </span>
        </label>

        <button
          className="auth-submit"
          type="submit"
          disabled={loading || !!success}
        >
          {loading ? "Sending reset link..." : "Send reset link"}

          {!loading && <ArrowRight size={17} />}
        </button>
      </form>

      <p className="auth-switch">
        Remember your password?{" "}
        <Link to="/login">Sign in</Link>
      </p>

      <div className="auth-divider">
        SECURE ACCOUNT RECOVERY
      </div>

      <div className="auth-secure-note">
        <Mail size={14} />
        Password reset link expires in 15 minutes.
      </div>

      <div style={{ marginTop: "20px", textAlign: "center" }}>
        <Link
          to="/login"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            color: "inherit",
            textDecoration: "none",
            fontSize: "13px"
          }}
        >
          <ArrowLeft size={15} />
          Back to login
        </Link>
      </div>
    </AuthLayout>
  );
}
