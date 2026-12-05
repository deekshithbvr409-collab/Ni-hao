import { StatePanel } from "@/components/common/StatePanel";

/**
 * Responsive data display: clean editorial table on desktop/tablet, stacked cards on mobile.
 * Supports loading skeletons and optional row selection for bulk actions.
 */
export function DataTable({
  columns,
  rows,
  keyField = "id",
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your filters or create a new entry.",
  onRowClick,
  selectable = false,
  selectedIds = [],
  onToggleSelect,
  onToggleAll,
}) {
  if (loading) {
    return (
      <div className="border border-[var(--border-line)] bg-[var(--bg-surface)]">
        <div className="border-b border-[var(--border-line)] bg-[var(--bg-subtle)] px-4 py-3">
          <div className="h-3 w-48 animate-pulse bg-[var(--border-line)]" />
        </div>
        <div className="divide-y divide-[var(--border-line)]">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-4">
              <div className="h-4 w-1/4 animate-pulse bg-[var(--bg-subtle)]" />
              <div className="h-4 w-1/5 animate-pulse bg-[var(--bg-subtle)]" />
              <div className="h-4 w-1/6 animate-pulse bg-[var(--bg-subtle)]" />
              <div className="ml-auto h-4 w-20 animate-pulse bg-[var(--bg-subtle)]" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return <StatePanel kind="empty" title={emptyTitle} description={emptyDescription} />;
  }

  const allSelected =
    selectable && rows.length > 0 && rows.every((r) => selectedIds.includes(r[keyField]));

  return (
    <div>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto border border-[var(--border-line)] bg-[var(--bg-surface)] md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-line)] bg-[var(--bg-subtle)]">
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all visible rows"
                    checked={allSelected}
                    onChange={(e) => onToggleAll?.(e.target.checked)}
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const id = row[keyField];
              const isSelected = selectable && selectedIds.includes(id);
              return (
                <tr
                  key={id}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`border-b border-[var(--border-line)] last:border-b-0 ${
                    onRowClick ? "cursor-pointer hover:bg-[var(--bg-subtle)]/50" : ""
                  } ${isSelected ? "bg-[var(--bg-subtle)]/60" : ""}`}
                >
                  {selectable && (
                    <td className="px-4 py-3.5 align-middle" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        aria-label={`Select row ${id}`}
                        checked={isSelected}
                        onChange={() => onToggleSelect?.(id)}
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3.5 align-middle">
                      {col.render ? col.render(row) : row[col.key] ?? "—"}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards (Zero horizontal overflow) */}
      <div className="grid gap-3 md:hidden">
        {rows.map((row) => {
          const id = row[keyField];
          const isSelected = selectable && selectedIds.includes(id);
          return (
            <div
              key={id}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4"
            >
              {selectable && (
                <div className="mb-2 flex items-center justify-between border-b border-[var(--border-line)] pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect?.(id)}
                    />
                    Select
                  </label>
                </div>
              )}
              <div className="grid gap-2">
                {columns.map((col) => (
                  <div key={col.key} className="flex items-start justify-between gap-4 text-sm">
                    <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      {col.header}
                    </span>
                    <div className="text-right">
                      {col.render ? col.render(row) : row[col.key] ?? "—"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
