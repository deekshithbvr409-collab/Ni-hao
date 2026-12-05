/**
 * Minimalist monochrome editorial bar chart rendered strictly from real database aggregates.
 */
export function EditorialBarChart({
  data = [],
  valueKey = "value",
  labelKey = "label",
  formatValue = (v) => String(v),
  emptyLabel = "No chart data available for this period.",
}) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center border border-dashed border-[var(--border-line)] text-xs text-[var(--text-muted)]">
        {emptyLabel}
      </div>
    );
  }

  const maxVal = Math.max(...data.map((d) => Number(d[valueKey] || 0)), 1);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-44 items-end gap-2 border-b border-[var(--border-line)] pb-2">
        {data.map((item, idx) => {
          const val = Number(item[valueKey] || 0);
          const heightPct = Math.max(4, Math.round((val / maxVal) * 100));
          return (
            <div
              key={`${item[labelKey]}-${idx}`}
              className="group relative flex flex-1 flex-col items-center justify-end h-full"
              title={`${item[labelKey]}: ${formatValue(val)}`}
            >
              <div
                style={{ height: `${heightPct}%` }}
                className="w-full max-w-[36px] bg-[var(--text-primary)] transition-opacity duration-150 group-hover:opacity-75"
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-2 overflow-hidden">
        {data.map((item, idx) => (
          <div
            key={`lbl-${item[labelKey]}-${idx}`}
            className="flex-1 truncate text-center text-[10px] font-medium text-[var(--text-muted)]"
          >
            {item[labelKey]}
          </div>
        ))}
      </div>
    </div>
  );
}
