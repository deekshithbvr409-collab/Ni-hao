import { useCallback, useEffect, useState } from "react";
import { Eye, MessageSquare } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { StatePanel } from "@/components/common/StatePanel";
import { TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { useAuth } from "@/features/authentication/AuthContext";
import { formatDate, formatDateTime } from "@/lib/utilities/format";
import { getCustomerDetail, listCustomers } from "@/services/customerService";
import {
  addTicketMessage,
  listSupportTickets,
  listTicketMessages,
  updateSupportTicket,
} from "@/services/staffOperationsService";

export function StaffCustomersSupportPage() {
  const { user, staffProfile, canStaff } = useAuth();
  const canViewCustomers = canStaff("customers.view") || canStaff("customers.search");
  const canHistory = canStaff("customers.history");
  const canSupport = canStaff("customers.support");

  const [tab, setTab] = useState(canSupport ? "support" : "customers");
  const [customers, setCustomers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [customerDetail, setCustomerDetail] = useState(null);
  const [inspectTicket, setInspectTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState("");
  const [isInternal, setIsInternal] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cust, tick] = await Promise.all([
        canViewCustomers ? listCustomers({ search }) : Promise.resolve([]),
        canSupport ? listSupportTickets({ search }) : Promise.resolve({ items: [] }),
      ]);
      setCustomers(cust || []);
      setTickets(tick.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, canViewCustomers, canSupport]);

  useEffect(() => {
    load();
  }, [load]);

  const openCustomer = async (id) => {
    try {
      setCustomerDetail(await getCustomerDetail(id));
    } catch (err) {
      setError(err.message);
    }
  };

  const openTicket = async (t) => {
    setInspectTicket(t);
    setReplyText("");
    try {
      setMessages(await listTicketMessages(t.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!inspectTicket || !replyText.trim()) return;
    setSaving(true);
    try {
      await addTicketMessage({
        ticketId: inspectTicket.id,
        senderId: user?.id,
        senderType: "staff",
        senderName: staffProfile?.full_name || "Support Staff",
        message: replyText,
        isInternal,
      });
      setReplyText("");
      setMessages(await listTicketMessages(inspectTicket.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {canSupport && (
            <Button size="sm" variant={tab === "support" ? "primary" : "secondary"} onClick={() => setTab("support")}>
              <MessageSquare className="h-4 w-4" />
              Support Requests ({tickets.length})
            </Button>
          )}
          {canViewCustomers && (
            <Button size="sm" variant={tab === "customers" ? "primary" : "secondary"} onClick={() => setTab("customers")}>
              Restricted Customer Directory ({customers.length})
            </Button>
          )}
        </div>
        <TextInput
          placeholder="Search customer, email, ticket #..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
      </div>

      {error && <StatePanel kind="error" title="Customer & Support Error" description={error} />}

      {tab === "support" && canSupport ? (
        <DataTable
          loading={loading}
          emptyTitle="No support tickets assigned or open"
          emptyDescription="Customer support tickets appear here for authorized staff response."
          rows={tickets}
          columns={[
            { key: "ticket_number", header: "Ticket #", render: (r) => <span className="font-mono text-xs">{r.ticket_number}</span> },
            {
              key: "subject",
              header: "Request",
              render: (r) => (
                <div>
                  <p className="font-semibold">{r.subject}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {r.customer_profiles?.full_name || "—"} {r.orders?.order_number ? `· ${r.orders.order_number}` : ""}
                  </p>
                </div>
              ),
            },
            { key: "priority", header: "Priority", render: (r) => <Badge variant={statusToBadgeVariant(r.priority)}>{r.priority}</Badge> },
            { key: "status", header: "Status", render: (r) => <Badge variant={statusToBadgeVariant(r.status)}>{r.status.replace(/_/g, " ")}</Badge> },
            {
              key: "actions",
              header: "Action",
              render: (r) => (
                <Button size="sm" variant="secondary" onClick={() => openTicket(r)}>
                  Respond
                </Button>
              ),
            },
          ]}
        />
      ) : (
        <DataTable
          loading={loading}
          emptyTitle="No customer records found"
          emptyDescription="Restricted customer info contains zero authentication or payment credentials."
          rows={customers}
          columns={[
            { key: "full_name", header: "Customer Name" },
            { key: "email", header: "Contact Email" },
            { key: "order_count", header: "Orders" },
            { key: "status", header: "Account", render: (r) => <Badge variant={statusToBadgeVariant(r.status)}>{r.status}</Badge> },
            {
              key: "actions",
              header: "View",
              render: (r) => (
                <Button size="sm" variant="secondary" onClick={() => openCustomer(r.id)}>
                  <Eye className="h-3.5 w-3.5" />
                  Details
                </Button>
              ),
            },
          ]}
        />
      )}

      <Modal open={!!customerDetail} onClose={() => setCustomerDetail(null)} title={customerDetail?.full_name || "Customer Info"} maxWidth="max-w-2xl">
        {customerDetail && (
          <div className="space-y-4 text-xs">
            <div className="border border-[var(--border-line)] p-4">
              <p><strong>Email:</strong> {customerDetail.email}</p>
              <p><strong>Phone:</strong> {customerDetail.phone || "—"}</p>
              <p><strong>Registered:</strong> {formatDate(customerDetail.created_at)}</p>
            </div>
            {canHistory && (
              <div>
                <p className="editorial-label mb-2 text-[var(--text-muted)]">Order History</p>
                {(customerDetail.orders || []).map((o) => (
                  <div key={o.id} className="flex justify-between border border-[var(--border-line)] p-2.5 mb-1.5">
                    <span>{o.order_number} · {formatDate(o.created_at)}</span>
                    <Badge variant={statusToBadgeVariant(o.order_status)}>{o.order_status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal open={!!inspectTicket} onClose={() => setInspectTicket(null)} title={`${inspectTicket?.ticket_number || ""} — ${inspectTicket?.subject || ""}`} maxWidth="max-w-2xl">
        {inspectTicket && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3">
              <span>Status: <strong>{inspectTicket.status}</strong></span>
              <div className="flex gap-2">
                {["in_progress", "resolved", "closed"].map((st) => (
                  <Button
                    key={st}
                    size="sm"
                    variant="secondary"
                    onClick={async () => {
                      await updateSupportTicket(inspectTicket.id, { status: st }, true);
                      setInspectTicket(null);
                      await load();
                    }}
                  >
                    Mark {st.replace(/_/g, " ")}
                  </Button>
                ))}
              </div>
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto">
              {messages.map((m) => (
                <div key={m.id} className="border border-[var(--border-line)] p-3">
                  <p className="font-semibold">
                    {m.sender_name} ({m.sender_type}) {m.is_internal ? "[INTERNAL NOTE]" : ""} · {formatDateTime(m.created_at)}
                  </p>
                  <p className="mt-1">{m.message}</p>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendReply} className="space-y-2">
              <TextArea rows={2} placeholder="Write customer response or internal support note..." value={replyText} onChange={(e) => setReplyText(e.target.value)} />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} />
                  Internal staff/admin note only
                </label>
                <Button type="submit" size="sm" loading={saving}>
                  Send Update
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
