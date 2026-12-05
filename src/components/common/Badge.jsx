import { cn } from "@/lib/utilities/format";

const STYLES = {
  neutral: "border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-primary)]",
  dark: "border border-transparent bg-[var(--color-black)] text-[var(--color-white)]",
  success: "border border-[var(--color-success)] bg-transparent text-[var(--color-success)]",
  warning: "border border-amber-500/60 bg-transparent text-amber-600 dark:text-amber-400",
  error: "border border-[var(--color-error)] bg-transparent text-[var(--color-error)]",
  muted: "border border-[var(--border-line)] bg-[var(--bg-subtle)] text-[var(--text-muted)]",
};

export function Badge({ variant = "neutral", className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[2px] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]",
        STYLES[variant] || STYLES.neutral,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function statusToBadgeVariant(status) {
  const s = String(status || "").toLowerCase();
  if (
    [
      "active",
      "delivered",
      "captured",
      "cod_collected",
      "confirmed",
      "processed",
      "approved",
      "completed",
      "resolved",
      "accepted",
    ].includes(s)
  ) {
    return "success";
  }
  if (
    [
      "cod_pending",
      "pending",
      "in_transit",
      "out_for_delivery",
      "requested",
      "in_progress",
      "under_review",
      "open",
      "high",
      "urgent",
    ].includes(s)
  ) {
    return "warning";
  }
  if (
    [
      "cancelled",
      "failed",
      "failed_attempt",
      "expired",
      "damaged",
      "out_of_stock",
      "refunded",
      "rejected",
      "returned",
      "suspended",
    ].includes(s)
  ) {
    return "error";
  }
  if (["archived", "inactive", "draft", "pending_assignment", "closed", "low"].includes(s)) {
    return "muted";
  }
  return "neutral";
}
