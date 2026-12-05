import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utilities/format";

const VARIANTS = {
  primary:
    "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border border-transparent hover:bg-[var(--btn-primary-hover)]",
  secondary:
    "bg-transparent text-[var(--text-primary)] border border-[var(--border-line)] hover:border-[var(--text-primary)]",
  danger:
    "bg-[var(--color-error)] text-white border border-transparent hover:opacity-90",
  ghost:
    "bg-transparent text-[var(--text-primary)] border border-transparent hover:bg-[var(--bg-subtle)]",
};

const SIZES = {
  sm: "h-9 px-3 text-[11px]",
  md: "h-11 px-5 text-xs",
  lg: "h-12 px-6 text-xs",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  className,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[2px] font-semibold uppercase tracking-[0.12em] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.8} />}
      {children}
    </button>
  );
}
