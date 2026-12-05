import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrandLogo } from "@/components/common/BrandLogo";
import { Button } from "@/components/common/Button";
import { PasswordInput } from "@/components/forms/FormField";
import { updateStaffPassword } from "@/services/staffAuthService";

export function StaffResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await updateStaffPassword(password);
      setSuccess(true);
      setTimeout(() => navigate("/staff/dashboard", { replace: true }), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] px-4">
      <div className="w-full max-w-md border border-[var(--border-line)] bg-[var(--bg-surface)] p-8">
        <BrandLogo size="sm" subtitle="Staff Account Recovery" className="mb-4" />
        <p className="editorial-label text-[var(--text-muted)]">Staff Recovery</p>
        <h1 className="mt-2 text-2xl font-bold">Set New Staff Password</h1>

        {error && (
          <div className="mt-4 border border-[var(--color-error)] p-3 text-xs text-[var(--color-error)]">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 border border-[var(--color-success)] p-3 text-xs text-[var(--color-success)]">
            Password updated successfully. Redirecting to Staff Portal...
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <PasswordInput
            label="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <PasswordInput
            label="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" loading={submitting}>
            Update Password
          </Button>
          <Link
            to="/login"
            className="block text-center text-xs uppercase tracking-[0.12em] text-[var(--text-muted)] hover:underline"
          >
            Back to Sign In
          </Link>
        </form>
      </div>
    </div>
  );
}
