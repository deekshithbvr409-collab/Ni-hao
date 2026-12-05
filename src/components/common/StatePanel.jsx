import { AlertCircle, CheckCircle2, Inbox, Loader2 } from "lucide-react";
import { cn } from "@/lib/utilities/format";

export function StatePanel({ kind = "empty", title, description, action, className }) {
  const icons = {
    loading: <Loader2 className="h-6 w-6 animate-spin text-[var(--text-muted)]" strokeWidth={1.6} />,
    empty: <Inbox className="h-6 w-6 text-[var(--text-muted)]" strokeWidth={1.6} />,
    error: <AlertCircle className="h-6 w-6 text-[var(--color-error)]" strokeWidth={1.6} />,
    success: <CheckCircle2 className="h-6 w-6 text-[var(--color-success)]" strokeWidth={1.6} />,
  };

  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "flex flex-col items-center justify-center border border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-12 text-center",
        className,
      )}
    >
      <div className="mb-3">{icons[kind] || icons.empty}</div>
      <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-primary)]">
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
