import niHaoLogo from "@/assets/ni-hao-logo.jpeg";
import { cn } from "@/lib/utilities/format";

export function BrandLogo({
  src,
  size = "md",
  showText = true,
  subtitle = "South Indian Chinese",
  inverse = false,
  className,
}) {
  const sizes = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-14 w-14",
  };

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <img
        src={src || niHaoLogo}
        alt="Ni Hao Logo"
        className={cn(
          "shrink-0 rounded-[2px] border object-cover",
          inverse ? "border-white/20" : "border-[var(--border-line)]",
          sizes[size] || sizes.md,
        )}
      />
      {showText && (
        <div className="min-w-0 leading-tight">
          <p
            className={cn(
              "text-base font-extrabold uppercase tracking-[0.22em]",
              inverse ? "text-white" : "text-[var(--text-primary)]",
            )}
          >
            NI HAO
          </p>
          {subtitle && (
            <p
              className={cn(
                "mt-0.5 truncate text-[9px] font-medium uppercase tracking-[0.2em]",
                inverse ? "text-[var(--text-sidebar-muted)]" : "text-[var(--text-muted)]",
              )}
            >
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
