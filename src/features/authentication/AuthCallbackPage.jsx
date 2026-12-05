import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { BrandLogo } from "@/components/common/BrandLogo";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { useAuth } from "@/features/authentication/AuthContext";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  getRedirectPathForRole,
  resolveAuthenticatedRoleContext,
} from "@/services/authService";

/**
 * Handles Supabase Email Authentication callbacks:
 * - Customer Email verification links (?code=... / ?token_hash=...&type=signup|email)
 * - Password Recovery links (?type=recovery or ?mode=recovery)
 */
export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshAdmin, setPasswordRecoveryMode } = useAuth();
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setError("Supabase authentication is not configured.");
      return;
    }

    let mounted = true;
    (async () => {
      try {
        const client = getSupabaseClient();
        const urlErrorDesc = searchParams.get("error_description") || searchParams.get("error");
        if (urlErrorDesc) {
          throw new Error(urlErrorDesc);
        }

        const code = searchParams.get("code");
        const tokenHash = searchParams.get("token_hash");
        const type = searchParams.get("type");
        const nextParam = searchParams.get("next") || "";
        const modeParam = searchParams.get("mode") || "";

        // Check if detectSessionInUrl already completed the PKCE exchange first
        let { data } = await client.auth.getSession();
        let sess = data?.session;

        if (!sess && code) {
          const { data: exData, error: exErr } = await client.auth.exchangeCodeForSession(code);
          if (exErr) {
            const retry = await client.auth.getSession();
            if (retry.data?.session) {
              sess = retry.data.session;
            } else {
              throw exErr;
            }
          } else {
            sess = exData?.session || null;
          }
        } else if (!sess && tokenHash && type) {
          const { data: otpData, error: otpErr } = await client.auth.verifyOtp({
            token_hash: tokenHash,
            type,
          });
          if (otpErr) throw otpErr;
          sess = otpData?.session || null;
        }

        if (!sess) {
          ({ data } = await client.auth.getSession());
          sess = data?.session;
        }

        if (!sess?.user) {
          throw new Error("Verification link expired or already used. Please request a fresh email.");
        }

        const isRecovery = type === "recovery" || modeParam === "recovery";
        if (isRecovery) {
          setPasswordRecoveryMode(true);
        }

        await refreshAdmin(sess);

        if (!mounted) return;

        const roleCtx = await resolveAuthenticatedRoleContext(sess.user.id).catch(() => null);

        if (isRecovery) {
          if (roleCtx?.role === "staff" || nextParam.includes("staff")) {
            navigate("/staff/reset-password", { replace: true });
          } else if (roleCtx?.role === "admin" || nextParam.includes("reset-password")) {
            navigate("/reset-password", { replace: true });
          } else {
            navigate("/account?mode=recovery", { replace: true });
          }
          return;
        }

        const roleDest = getRedirectPathForRole(roleCtx?.role, nextParam);
        if (roleDest) {
          navigate(
            roleCtx?.role === "customer" && !nextParam ? "/account?verified=1" : roleDest,
            { replace: true },
          );
          return;
        }

        navigate("/login", { replace: true });
      } catch (err) {
        if (mounted) {
          setError(err.message || "Unable to verify email authentication link.");
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [searchParams, navigate, refreshAdmin, setPasswordRecoveryMode]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-page)] px-4">
      <div className="w-full max-w-md border border-[var(--border-line)] bg-[var(--bg-surface)] p-8 text-center">
        <div className="mb-6 flex justify-center">
          <BrandLogo size="sm" subtitle="Email Verification" />
        </div>
        {error ? (
          <div className="space-y-4">
            <StatePanel kind="error" title="Email Verification Failed" description={error} />
            <div className="flex justify-center gap-3">
              <Link to="/account">
                <Button size="sm">Customer Sign In</Button>
              </Link>
              <Link to="/login">
                <Button size="sm" variant="secondary">
                  Admin Login
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <StatePanel
            kind="loading"
            title="Verifying Email Link..."
            description="Confirming your Supabase email authentication token cleanly."
          />
        )}
      </div>
    </div>
  );
}
