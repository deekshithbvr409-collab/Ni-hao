import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, KeyRound, Lock, Moon, Sun, UserPlus } from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { Button } from "@/components/common/Button";
import { PasswordInput, TextInput } from "@/components/forms/FormField";
import { useAuth } from "@/features/authentication/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { validateEmail } from "@/lib/validation/validators";
import {
  getRedirectPathForRole,
  sendAdminPasswordReset,
  signInUnified,
} from "@/services/authService";

/**
 * Unified Login Page for Admin, Staff, and Customer accounts.
 * Never displays role selectors or separates Admin/Staff panels before authentication.
 * Role identification and redirection happen strictly after backend verification.
 */
export function LoginPage() {
  const { loading, session, role, authError, setAuthError, refreshAdmin } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const requestedPath = location.state?.from?.pathname || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mode, setMode] = useState("login"); // "login" | "forgot"
  const [feedback, setFeedback] = useState(() =>
    location.state?.signedOut
      ? { type: "success", message: "You have signed out safely." }
      : location.state?.registered
        ? { type: "success", message: "Account created. Sign in with your registered email and password." }
        : null,
  );

  if (!loading && session && role) {
    const dest = getRedirectPathForRole(role, requestedPath);
    if (dest) {
      return <Navigate to={dest} replace />;
    }
  }

  const clearFeedback = () => {
    if (feedback) setFeedback(null);
    if (authError) setAuthError(null);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    clearFeedback();

    if (!validateEmail(email)) {
      setFeedback({ type: "error", message: "Enter a valid email address." });
      return;
    }
    if (!password) {
      setFeedback({ type: "error", message: "Enter your password." });
      return;
    }

    setSubmitting(true);
    try {
      const result = await signInUnified({ email, password });
      await refreshAdmin(result.session);
      const destination = getRedirectPathForRole(result.role, requestedPath);
      if (!destination) {
        throw new Error("Account role is invalid or unauthorized.");
      }
      navigate(destination, { replace: true });
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetRequest = async (e) => {
    e.preventDefault();
    clearFeedback();
    if (!validateEmail(email)) {
      setFeedback({ type: "error", message: "Enter your registered email address." });
      return;
    }
    setSubmitting(true);
    try {
      await sendAdminPasswordReset(email);
      setFeedback({
        type: "success",
        message: "If an account exists for this email, a password recovery link has been sent.",
      });
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--bg-page)] px-4 py-8 text-[var(--text-primary)]">
      {/* Top Bar */}
      <header className="mx-auto flex w-full max-w-md items-center justify-between">
        <BrandLogo size="md" subtitle="A World of Snacks" />
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex h-10 items-center gap-1.5 border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
            Storefront
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)] bg-[var(--bg-surface)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.6} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </header>

      {/* Unified Sign-In Card */}
      <main className="mx-auto my-8 w-full max-w-md border border-[var(--border-line)] bg-[var(--bg-surface)] p-7 sm:p-8">
        <p className="editorial-label text-[var(--text-muted)]">Ni Hao Account Access</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
          {mode === "login" ? "Sign In" : "Reset Password"}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          {mode === "login"
            ? "Sign in with your registered email and password. You will be directed to your authorized workspace automatically."
            : "Enter your registered email address to receive a password reset link."}
        </p>

        {!isSupabaseConfigured && (
          <div
            role="alert"
            className="mt-5 border border-[var(--color-error)] bg-[var(--bg-subtle)] p-4 text-xs"
          >
            <p className="font-bold uppercase tracking-[0.1em] text-[var(--color-error)]">
              Supabase Not Configured
            </p>
            <p className="mt-1 text-[var(--text-muted)]">
              Configure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in{" "}
              <code>.env</code>.
            </p>
          </div>
        )}

        {(feedback || authError) && (
          <div
            role="alert"
            className={`mt-5 border p-3.5 text-xs font-medium ${
              feedback?.type === "success"
                ? "border-[var(--color-success)] bg-[var(--color-success)]/5 text-[var(--color-success)]"
                : "border-[var(--color-error)] bg-[var(--color-error)]/5 text-[var(--color-error)]"
            }`}
          >
            {feedback?.message || authError}
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="mt-6 space-y-4" noValidate>
            <TextInput
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFeedback();
              }}
              placeholder="name@example.com"
              autoComplete="email"
              required
            />
            <PasswordInput
              label="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFeedback();
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            <Button
              type="submit"
              className="mt-2 w-full"
              loading={submitting}
              disabled={!isSupabaseConfigured}
            >
              <Lock className="h-3.5 w-3.5" />
              {submitting ? "Signing In..." : "Sign In"}
            </Button>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode("forgot");
                  clearFeedback();
                }}
                className="font-medium uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] hover:underline"
              >
                Forgot Password?
              </button>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)] hover:underline"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Create Account
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={handleResetRequest} className="mt-6 space-y-4" noValidate>
            <TextInput
              label="Registered Email Address"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFeedback();
              }}
              placeholder="name@example.com"
              autoComplete="email"
              required
            />
            <Button
              type="submit"
              className="w-full"
              loading={submitting}
              disabled={!isSupabaseConfigured}
            >
              <KeyRound className="h-3.5 w-3.5" />
              {submitting ? "Sending Reset Link..." : "Send Password Reset Email"}
            </Button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                clearFeedback();
              }}
              className="block w-full pt-1 text-center text-xs font-medium uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] hover:underline"
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-[var(--border-line)] pt-4 text-[11px] leading-relaxed text-[var(--text-muted)]">
          New customers can{" "}
          <Link to="/register" className="font-semibold text-[var(--text-primary)] underline">
            register for a customer account
          </Link>
          . Sessions persist securely across refreshes until you sign out.
        </div>
      </main>

      <footer className="text-center text-xs text-[var(--text-muted)]">
        Ni Hao Packaged Global Snacks · INR (₹) · India
      </footer>
    </div>
  );
}
