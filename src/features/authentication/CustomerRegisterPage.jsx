import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Mail, Moon, Sun, UserPlus } from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { Button } from "@/components/common/Button";
import { CheckboxInput, PasswordInput, TextInput } from "@/components/forms/FormField";
import { useAuth } from "@/features/authentication/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { validateCustomerRegistration } from "@/lib/validation/validators";
import { getRedirectPathForRole } from "@/services/authService";
import {
  resendCustomerSignupVerification,
  signUpCustomerWithEmail,
} from "@/services/customerAuthService";

export function CustomerRegisterPage() {
  const { loading, session, role, refreshAdmin } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
    terms_accepted: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [verificationSentTo, setVerificationSentTo] = useState("");
  const [resending, setResending] = useState(false);

  if (!loading && session && role) {
    const dest = getRedirectPathForRole(role);
    if (dest) return <Navigate to={dest} replace />;
  }

  const updateField = (key, value) => {
    setForm((p) => ({ ...p, [key]: value }));
    if (errors[key]) {
      setErrors((e) => ({ ...e, [key]: undefined }));
    }
    if (serverError) setServerError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    const nextErrors = validateCustomerRegistration(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await signUpCustomerWithEmail({
        email: form.email,
        password: form.password,
        fullName: form.full_name,
        phone: form.phone,
        termsAccepted: form.terms_accepted,
      });

      if (res.session) {
        await refreshAdmin(res.session);
        navigate("/", { replace: true });
      } else if (res.needsEmailVerification) {
        setVerificationSentTo(form.email.trim().toLowerCase());
      } else {
        navigate("/login", { replace: true, state: { registered: true } });
      }
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!verificationSentTo || resending) return;
    setResending(true);
    setServerError(null);
    try {
      await resendCustomerSignupVerification(verificationSentTo);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--bg-page)] px-4 py-8 text-[var(--text-primary)]">
      <header className="mx-auto flex w-full max-w-lg items-center justify-between">
        <BrandLogo size="md" subtitle="A World of Snacks" />
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex h-10 items-center gap-1.5 border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 text-[11px] font-semibold uppercase tracking-[0.12em] hover:bg-[var(--bg-subtle)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
            Storefront
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex h-10 w-10 items-center justify-center border border-[var(--border-line)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.6} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto my-8 w-full max-w-lg border border-[var(--border-line)] bg-[var(--bg-surface)] p-7 sm:p-8">
        <p className="editorial-label text-[var(--text-muted)]">Customer Registration</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Create Customer Account</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Register to shop packaged global snacks, save delivery addresses, and track your orders.
        </p>

        {serverError && (
          <div
            role="alert"
            className="mt-5 border border-[var(--color-error)] bg-[var(--color-error)]/5 p-3.5 text-xs font-medium text-[var(--color-error)]"
          >
            {serverError}
          </div>
        )}

        {verificationSentTo ? (
          <div className="mt-6 space-y-4 border border-[var(--color-success)] bg-[var(--color-success)]/5 p-5 text-sm">
            <div className="flex items-center gap-2 font-bold text-[var(--color-success)]">
              <CheckCircle2 className="h-5 w-5" />
              Verification Email Sent
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-primary)]">
              We sent a confirmation link to <strong>{verificationSentTo}</strong>. Open the link in your email inbox to activate your customer account, then sign in.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button size="sm" variant="secondary" loading={resending} onClick={handleResend}>
                <Mail className="h-3.5 w-3.5" />
                Resend Verification Email
              </Button>
              <Link to="/login">
                <Button size="sm">Proceed to Sign In</Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <TextInput
              label="Full Name *"
              value={form.full_name}
              error={errors.full_name}
              onChange={(e) => updateField("full_name", e.target.value)}
              placeholder="e.g. Ananya Nair"
              autoComplete="name"
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                label="Email Address *"
                type="email"
                value={form.email}
                error={errors.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
              <TextInput
                label="Phone Number *"
                type="tel"
                value={form.phone}
                error={errors.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+91 98765 43210"
                autoComplete="tel"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <PasswordInput
                label="Password *"
                value={form.password}
                error={errors.password}
                hint="Min 8 chars, include letters & numbers."
                onChange={(e) => updateField("password", e.target.value)}
                placeholder="Create password"
                autoComplete="new-password"
                required
              />
              <PasswordInput
                label="Confirm Password *"
                value={form.confirm_password}
                error={errors.confirm_password}
                onChange={(e) => updateField("confirm_password", e.target.value)}
                placeholder="Re-enter password"
                autoComplete="new-password"
                required
              />
            </div>

            <div className="pt-1">
              <CheckboxInput
                label="I accept Ni Hao Terms & Conditions *"
                description="Your personal details and delivery addresses are protected under strict privacy controls."
                checked={form.terms_accepted}
                onChange={(e) => updateField("terms_accepted", e.target.checked)}
              />
              {errors.terms_accepted && (
                <p className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.terms_accepted}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              loading={submitting}
              disabled={!isSupabaseConfigured}
            >
              <UserPlus className="h-4 w-4" />
              {submitting ? "Creating Customer Account..." : "Create Customer Account"}
            </Button>

            <p className="pt-2 text-center text-xs text-[var(--text-muted)]">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-[var(--text-primary)] underline">
                Sign In here
              </Link>
            </p>
          </form>
        )}
      </main>

      <footer className="text-center text-xs text-[var(--text-muted)]">
        Ni Hao Single-Brand Food Commerce · Customer Registration Only
      </footer>
    </div>
  );
}
