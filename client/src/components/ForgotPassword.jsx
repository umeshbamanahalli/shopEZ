import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  Mail, ArrowLeft, Send, CheckCircle2,
  Lock, Eye, EyeOff, ShieldCheck, Info
} from "lucide-react";
import "../styles/ForgotPassword.css";

/* ─── Password strength ─────────────────────────────────────── */
function getStrength(pw) {
  if (!pw) return { score: 0, label: "", color: "" };
  let score = 0;
  if (pw.length >= 8)              score++;
  if (/[A-Z]/.test(pw))           score++;
  if (/[0-9]/.test(pw))           score++;
  if (/[^A-Za-z0-9]/.test(pw))   score++;
  const map = [
    { label: "",        color: "transparent",  pct: 0   },
    { label: "Weak",    color: "#ef4444",       pct: 25  },
    { label: "Fair",    color: "#f97316",       pct: 50  },
    { label: "Good",    color: "#eab308",       pct: 75  },
    { label: "Strong",  color: "#16a34a",       pct: 100 },
  ];
  return map[score];
}

/* ─── Step indicator ────────────────────────────────────────── */
function Steps({ current }) {
  const steps = ["Enter Email", "Check Inbox", "New Password"];
  return (
    <div className="fp-steps">
      {steps.map((label, i) => {
        const state = i < current ? "done" : i === current ? "active" : "";
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
            <div className={`fp-step ${state}`}>
              <div className="fp-step-dot">
                {i < current ? "✓" : i + 1}
              </div>
              {label}
            </div>
            {i < steps.length - 1 && (
              <div className={`fp-step-line ${i < current ? "done" : ""}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── STEP 0 — Email form ───────────────────────────────────── */
function EmailStep({ onSent }) {
  const [email,   setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await axios.post("http://localhost:6001/api/auth/forgot-password", { email });
      onSent(email);
    } catch (err) {
      setError(err.response?.data?.message || "Could not send reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Steps current={0} />
      <h2 className="fp-title">Forgot password?</h2>
      <p className="fp-subtitle">
        No worries — enter your account email and we'll send you a reset link right away.
      </p>

      <div className="fp-info-box">
        <Info size={14} color="var(--au-mid)" />
        <span>The link expires in <strong style={{ color: "var(--ink)" }}>30 minutes</strong>. Check your spam folder if you don't see it.</span>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="fp-field">
          <label className="fp-label">Email Address</label>
          <div className="fp-input-wrap">
            <span className="fp-input-icon"><Mail size={16} /></span>
            <input
              className={`fp-input${error ? " error" : ""}`}
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(""); }}
              autoFocus
            />
          </div>
          {error && (
            <span className="fp-input-error">
              <Info size={12} /> {error}
            </span>
          )}
        </div>

        <button className="fp-submit-btn" type="submit" disabled={loading || !email}>
          {loading ? <span className="fp-spinner" /> : <Send size={16} />}
          {loading ? "Sending link…" : "Send Reset Link"}
        </button>
      </form>
    </>
  );
}

/* ─── STEP 1 — Email sent confirmation ─────────────────────── */
function SentStep({ email, onRetry, onHaveToken }) {
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  return (
    <>
      <Steps current={1} />
      <div className="fp-success">
        <div className="fp-success-icon">
          <CheckCircle2 size={38} color="#16a34a" />
        </div>
        <h2 className="fp-success-title">Check your inbox</h2>
        <p className="fp-success-text">
          We sent a password reset link to <strong>{email}</strong>.
          Click the link in the email to continue.
        </p>

        {countdown > 0 ? (
          <p style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 16 }}>
            Resend available in <strong style={{ color: "var(--ink)" }}>{countdown}s</strong>
          </p>
        ) : (
          <button className="fp-resend-btn" onClick={() => { onRetry(); setCountdown(60); }}>
            Resend email
          </button>
        )}

        <button
          onClick={onHaveToken}
          style={{
            background: "none", border: "none", marginTop: 14,
            color: "var(--mg)", fontSize: 13, fontWeight: 700,
            cursor: "pointer", textDecoration: "underline",
            fontFamily: "Inter, sans-serif",
          }}
        >
          I have a reset token →
        </button>
      </div>
    </>
  );
}

/* ─── STEP 2 — New password form ────────────────────────────── */
function ResetStep({ token: prefillToken, onSuccess }) {
  const [token,    setToken]    = useState(prefillToken || "");
  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [showCf,   setShowCf]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const strength   = getStrength(password);
  const mismatch   = confirm && password !== confirm;
  const canSubmit  = token && password.length >= 8 && !mismatch && !loading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await axios.post("http://localhost:6001/api/auth/reset-password", { token, newPassword: password });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Reset failed. The link may have expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Steps current={2} />
      <h2 className="fp-title">Set new password</h2>
      <p className="fp-subtitle">
        Paste the token from your email and choose a strong new password.
      </p>

      <form onSubmit={handleSubmit}>
        {/* Token field */}
        <div className="fp-field">
          <label className="fp-label">Reset Token</label>
          <div className="fp-input-wrap">
            <span className="fp-input-icon"><ShieldCheck size={16} /></span>
            <input
              className={`fp-input${error ? " error" : ""}`}
              type="text"
              placeholder="Paste token from email"
              value={token}
              onChange={e => { setToken(e.target.value); setError(""); }}
              autoFocus={!prefillToken}
            />
          </div>
          {error && <span className="fp-input-error"><Info size={12} /> {error}</span>}
        </div>

        {/* New password */}
        <div className="fp-field">
          <label className="fp-label">New Password</label>
          <div className="fp-input-wrap">
            <span className="fp-input-icon"><Lock size={16} /></span>
            <input
              className="fp-input"
              type={showPw ? "text" : "password"}
              placeholder="Min. 8 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{ paddingRight: 46 }}
            />
            <button
              type="button"
              className="fp-input-eye"
              onClick={() => setShowPw(p => !p)}
              tabIndex={-1}
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {/* Strength bar */}
          {password && (
            <div className="fp-strength-bar">
              <div className="fp-strength-track">
                <div
                  className="fp-strength-fill"
                  style={{ width: `${strength.pct}%`, background: strength.color }}
                />
              </div>
              <span className="fp-strength-label" style={{ color: strength.color }}>
                {strength.label}
              </span>
            </div>
          )}
        </div>

        {/* Confirm password */}
        <div className="fp-field">
          <label className="fp-label">Confirm Password</label>
          <div className="fp-input-wrap">
            <span className="fp-input-icon"><Lock size={16} /></span>
            <input
              className={`fp-input${mismatch ? " error" : ""}`}
              type={showCf ? "text" : "password"}
              placeholder="Repeat password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              style={{ paddingRight: 46 }}
            />
            <button
              type="button"
              className="fp-input-eye"
              onClick={() => setShowCf(p => !p)}
              tabIndex={-1}
            >
              {showCf ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {mismatch && (
            <span className="fp-input-error"><Info size={12} /> Passwords don't match</span>
          )}
        </div>

        <button className="fp-submit-btn" type="submit" disabled={!canSubmit}>
          {loading ? <span className="fp-spinner" /> : <CheckCircle2 size={16} />}
          {loading ? "Updating password…" : "Update Password"}
        </button>
      </form>
    </>
  );
}

/* ─── STEP 3 — Done ─────────────────────────────────────────── */
function DoneStep({ navigate }) {
  useEffect(() => {
    const t = setTimeout(() => navigate("/auth"), 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fp-success">
      <div className="fp-success-icon" style={{ background: "rgba(192,24,108,0.1)", borderColor: "rgba(192,24,108,0.2)" }}>
        <ShieldCheck size={38} color="var(--mg)" />
      </div>
      <h2 className="fp-success-title">Password updated!</h2>
      <p className="fp-success-text">
        Your password has been changed successfully. Redirecting you to login in a moment…
      </p>
      <button className="fp-submit-btn" style={{ maxWidth: 220 }} onClick={() => navigate("/auth")}>
        Go to Login
      </button>
    </div>
  );
}

/* ─── MAIN COMPONENT ────────────────────────────────────────── */
export default function ForgotPassword() {
  const navigate       = useNavigate();
  const [searchParams] = useSearchParams();

  // If the user arrives via a reset link, pull token from URL: /reset-password?token=xxx
  const urlToken = searchParams.get("token");

  // step: 0 = email form | 1 = sent | 2 = reset form | 3 = done
  const [step,  setStep]  = useState(urlToken ? 2 : 0);
  const [email, setEmail] = useState("");

  return (
    <div className="fp-wrapper">
      <div className="fp-card">
        <div className="fp-card-header" />
        <div className="fp-card-body">

          {/* Back button — hide on done step */}
          {step < 3 && (
            <button
              className="fp-back-btn"
              onClick={() => step === 0 ? navigate("/auth") : setStep(s => s - 1)}
            >
              <ArrowLeft size={14} />
              {step === 0 ? "Back to Login" : "Go back"}
            </button>
          )}

          {step === 0 && (
            <EmailStep
              onSent={(e) => { setEmail(e); setStep(1); }}
            />
          )}

          {step === 1 && (
            <SentStep
              email={email}
              onRetry={() => setStep(0)}
              onHaveToken={() => setStep(2)}
            />
          )}

          {step === 2 && (
            <ResetStep
              token={urlToken || ""}
              onSuccess={() => setStep(3)}
            />
          )}

          {step === 3 && (
            <DoneStep navigate={navigate} />
          )}

        </div>
      </div>
    </div>
  );
}