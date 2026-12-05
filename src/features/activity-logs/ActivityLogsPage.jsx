import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/common/Badge";
import { Pagination } from "@/components/common/Pagination";
import { SelectInput, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { formatDateTime } from "@/lib/utilities/format";
import { listActivityLogs } from "@/services/activityService";

export function ActivityLogsPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const [search, setSearch] = useState("");
  const [entityType, setEntityType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listActivityLogs({ search, entityType, page, pageSize });
      setItems(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, entityType, page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-muted)]">
        Audit records are protected by PostgreSQL immutability triggers (`prevent_audit_mutation`)
        and cannot be altered or deleted through the admin interface.
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <TextInput
          placeholder="Search action or actor email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-64"
        />
        <SelectInput
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value);
            setPage(1);
          }}
          className="w-48"
        >
          <option value="">All Entity Types</option>
          <option value="admin_profile">admin_profile</option>
          <option value="product">product</option>
          <option value="product_variant">product_variant</option>
          <option value="category">category</option>
          <option value="brand">brand</option>
          <option value="supplier">supplier</option>
          <option value="order">order</option>
          <option value="promotion">promotion</option>
          <option value="tax_rate">tax_rate</option>
          <option value="website_settings">website_settings</option>
        </SelectInput>
      </div>

      {error && (
        <div role="alert" className="border border-[var(--color-error)] p-3 text-xs text-[var(--color-error)]">
          {error}
        </div>
      )}

      <DataTable
        loading={loading}
        rows={items}
        emptyTitle="No activity logs recorded"
        columns={[
          {
            key: "action",
            header: "Action",
            render: (r) => <Badge variant="dark">{r.action}</Badge>,
          },
          { key: "actor_email", header: "Actor" },
          {
            key: "entity",
            header: "Entity",
            render: (r) => (
              <span className="font-mono text-xs">
                {r.entity_type} {r.entity_id ? `(${String(r.entity_id).slice(0, 8)}...)` : ""}
              </span>
            ),
          },
          {
            key: "metadata",
            header: "Details",
            render: (r) => (
              <span className="block max-w-xs truncate font-mono text-[11px] text-[var(--text-muted)]">
                {r.metadata ? JSON.stringify(r.metadata) : "—"}
              </span>
            ),
          },
          {
            key: "created_at",
            header: "Timestamp",
            render: (r) => formatDateTime(r.created_at),
          },
        ]}
      />

      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
