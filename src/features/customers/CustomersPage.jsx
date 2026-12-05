import { useCallback, useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { formatDate, formatInr } from "@/lib/utilities/format";
import {
  getCustomerDetail,
  listCustomers,
  updateCustomerStatus,
} from "@/services/customerService";

export function CustomersPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listCustomers({ search, status: statusFilter }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openCustomer = async (id) => {
    setDetailLoading(true);
    setDetail({ id });
    try {
      setDetail(await getCustomerDetail(id));
    } catch (err) {
      setError(err.message);
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusChange = async (customerId, newStatus) => {
    setError(null);
    try {
      await updateCustomerStatus(customerId, newStatus);
      setFeedback(`Customer status updated to "${newStatus}".`);
      await openCustomer(customerId);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <TextInput
          placeholder="Search customer name, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
        <SelectInput
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-40"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </SelectInput>
      </div>

      {error && (
        <div role="alert" className="border border-[var(--color-error)] p-3 text-xs text-[var(--color-error)]">
          {error}
        </div>
      )}
      {feedback && (
        <div role="status" className="border border-[var(--color-success)] p-3 text-xs text-[var(--color-success)]">
          {feedback}
        </div>
      )}

      <DataTable
        loading={loading}
        rows={items}
        emptyTitle="No customers registered yet"
        emptyDescription="Customer profiles will populate once the storefront registration phase launches."
        columns={[
          {
            key: "full_name",
            header: "Customer",
            render: (r) => (
              <div>
                <p className="font-semibold">{r.full_name}</p>
                <p className="text-xs text-[var(--text-muted)]">{r.email}</p>
              </div>
            ),
          },
          { key: "phone", header: "Phone" },
          { key: "order_count", header: "Orders" },
          {
            key: "total_spent_inr",
            header: "Total Spent",
            render: (r) => formatInr(r.total_spent_inr),
          },
          {
            key: "status",
            header: "Status",
            render: (r) => <Badge variant={statusToBadgeVariant(r.status)}>{r.status}</Badge>,
          },
          {
            key: "created_at",
            header: "Registered",
            render: (r) => formatDate(r.created_at),
          },
          {
            key: "actions",
            header: "Profile",
            render: (r) => (
              <Button size="sm" variant="secondary" onClick={() => openCustomer(r.id)}>
                <Eye className="h-3.5 w-3.5" />
                View
              </Button>
            ),
          },
        ]}
      />

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.full_name || "Customer Profile"}
        maxWidth="max-w-3xl"
      >
        {detailLoading ? (
          <StatePanel kind="loading" title="Loading customer details..." />
        ) : detail ? (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border-line)] p-4">
              <div>
                <p className="font-bold">{detail.full_name}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {detail.email} · {detail.phone || "No phone"}
                </p>
              </div>
              <div className="w-44">
                <SelectInput
                  label="Account Status"
                  value={detail.status}
                  onChange={(e) => handleStatusChange(detail.id, e.target.value)}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="archived">Archived</option>
                </SelectInput>
              </div>
            </div>

            <div>
              <p className="editorial-label mb-2 text-[var(--text-muted)]">Saved Addresses</p>
              {(detail.customer_addresses || []).length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No saved addresses.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {detail.customer_addresses.map((addr) => (
                    <div key={addr.id} className="border border-[var(--border-line)] p-3 text-xs">
                      <p className="font-bold">
                        {addr.label || "Address"} {addr.is_default ? "(Default)" : ""}
                      </p>
                      <p>{addr.recipient_name} · {addr.phone}</p>
                      <p className="text-[var(--text-muted)]">
                        {addr.address_line_1}, {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="editorial-label mb-2 text-[var(--text-muted)]">Order History</p>
              <DataTable
                rows={detail.orders || []}
                emptyTitle="No orders placed"
                columns={[
                  { key: "order_number", header: "Order #" },
                  {
                    key: "order_status",
                    header: "Status",
                    render: (o) => (
                      <Badge variant={statusToBadgeVariant(o.order_status)}>{o.order_status}</Badge>
                    ),
                  },
                  {
                    key: "total_amount_inr",
                    header: "Total",
                    render: (o) => formatInr(o.total_amount_inr),
                  },
                  {
                    key: "created_at",
                    header: "Date",
                    render: (o) => formatDate(o.created_at),
                  },
                ]}
              />
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
