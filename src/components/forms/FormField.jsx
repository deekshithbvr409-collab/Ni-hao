import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utilities/format";

const fieldClass =
  "w-full rounded-[2px] border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--text-primary)] focus:outline-none";

export function TextInput({ label, error, hint, className, ...props }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="editorial-label text-[var(--text-primary)]">
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={Boolean(error)}
        className={cn(
          fieldClass,
          "h-10",
          error && "border-[var(--color-error)]",
          className,
        )}
        {...props}
      />
      {hint && !error && <p className="text-xs text-[var(--text-muted)]">{hint}</p>}
      {error && <p className="text-xs font-medium text-[var(--color-error)]">{error}</p>}
    </div>
  );
}

export function TextArea({ label, error, hint, rows = 3, className, ...props }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="editorial-label text-[var(--text-primary)]">
          {label}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={cn(
          fieldClass,
          "py-2",
          error && "border-[var(--color-error)]",
          className,
        )}
        {...props}
      />
      {hint && !error && <p className="text-xs text-[var(--text-muted)]">{hint}</p>}
      {error && <p className="text-xs font-medium text-[var(--color-error)]">{error}</p>}
    </div>
  );
}

export function SelectInput({ label, error, children, className, ...props }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="editorial-label text-[var(--text-primary)]">
          {label}
        </label>
      )}
      <select
        id={id}
        aria-invalid={Boolean(error)}
        className={cn(
          fieldClass,
          "h-10",
          error && "border-[var(--color-error)]",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs font-medium text-[var(--color-error)]">{error}</p>}
    </div>
  );
}

export function CheckboxInput({ label, description, checked, onChange, ...props }) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={Boolean(checked)}
        onChange={onChange}
        className="mt-1 h-4 w-4 accent-[var(--color-ink)]"
        {...props}
      />
      <span>
        <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]">
          {label}
        </span>
        {description && <span className="block text-xs text-[var(--text-muted)]">{description}</span>}
      </span>
    </label>
  );
}

/**
 * Accessible password field with Show / Hide visibility toggle.
 */
export function PasswordInput({ label, error, hint, className, ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="editorial-label text-[var(--text-primary)]">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          className={cn(
            fieldClass,
            "h-10 pr-10",
            error && "border-[var(--color-error)]",
            className,
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          title={visible ? "Hide password" : "Show password"}
          className="absolute right-0 top-0 inline-flex h-10 w-10 items-center justify-center text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--text-primary)]"
        >
          {visible ? <EyeOff className="h-4 w-4" strokeWidth={1.6} /> : <Eye className="h-4 w-4" strokeWidth={1.6} />}
        </button>
      </div>
      {hint && !error && <p className="text-xs text-[var(--text-muted)]">{hint}</p>}
      {error && <p className="text-xs font-medium text-[var(--color-error)]">{error}</p>}
    </div>
  );
}
