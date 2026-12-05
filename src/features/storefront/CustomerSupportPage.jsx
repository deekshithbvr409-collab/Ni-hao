import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { HelpCircle, Mail, MessageSquare, Phone, Send } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { useAuth } from "@/features/authentication/AuthContext";
import { formatDateTime } from "@/lib/utilities/format";
import {
  createCustomerSupportTicket,
  listCustomerSupportTickets,
  listCustomerTicketMessages,
  replyCustomerSupportTicket,
} from "@/services/customerPortalService";
import { fetchCustomerOrders, fetchStorefrontSettings } from "@/services/storefrontService";

const FAQS = [
  {
    q: "Are all Ni Hao products commercially packaged and shelf-stable?",
    a: "Yes. Every ramen, snack, chocolate, and beverage pack sold on Ni Hao is factory-sealed and tracked with FEFO (First Expired, First Out) batch management.",
  },
  {
    q: "When can I cancel an order?",
    a: "Customers can cancel eligible orders directly from My Orders while the status is Pending, Confirmed, or Processing — before packing and dispatch.",
  },
  {
    q: "How are online payments (UPI / Card / Net Banking) verified?",
    a: "Payments are verified server-side. Until live Razorpay webhook/keys are configured, online orders remain in Pending payment status rather than auto-completing in the browser.",
  },
  {
    q: "How do I track my shipment and download my GST invoice?",
    a: "Open Customer Account -> My Orders to view step-by-step order progress, courier AWB tracking updates, and print/download your invoice.",
  },
];

export function CustomerSupportPanel({ embedded = false, initialOrders = null }) {
  const { user, isCustomer, shoppingRestricted, customerProfile } = useAuth();
  const [settings, setSettings] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [orders, setOrders] = useState(initialOrders || []);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("order_issue");
  const [orderId, setOrderId] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [activeTicket, setActiveTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState("");
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const loadSupportData = useCallback(async () => {
    setLoading(true);
    try {
      const st = await fetchStorefrontSettings().catch(() => null);
      setSettings(st);
      if (isCustomer) {
        const [tRes, ordList] = await Promise.all([
          listCustomerSupportTickets(),
          initialOrders ? Promise.resolve(initialOrders) : fetchCustomerOrders().catch(() => []),
        ]);
        setTickets(tRes.items || []);
        setMigrationRequired(Boolean(tRes.migrationRequired));
        setOrders(ordList || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isCustomer, initialOrders]);

  useEffect(() => {
    loadSupportData();
  }, [loadSupportData]);

  const openThread = async (ticket) => {
    setActiveTicket(ticket);
    try {
      setMessages(await listCustomerTicketMessages(ticket.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!customerProfile?.id) return;
    setError(null);
    setFeedback(null);
    setSubmitting(true);
    try {
      const created = await createCustomerSupportTicket({
        customerId: customerProfile.id,
        customerName: customerProfile.full_name || user?.email,
        orderId: orderId || null,
        subject,
        category,
        message,
      });
      setSubject("");
      setOrderId("");
      setMessage("");
      setFeedback(`Support ticket ${created.ticket_number} created.`);
      await loadSupportData();
      await openThread(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await replyCustomerSupportTicket({
        ticketId: activeTicket.id,
        customerName: customerProfile?.full_name || user?.email,
        message: replyText,
      });
      setReplyText("");
      setMessages(await listCustomerTicketMessages(activeTicket.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={embedded ? "space-y-6" : "mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-8"}>
      {!embedded && (
        <div className="border-b border-[var(--border-line)] pb-6">
          <p className="editorial-label text-[var(--text-muted)]">Customer Care</p>
          <h1 className="mt-1 text-3xl font-extrabold uppercase tracking-tight">
            Ni Hao Support & Help Center
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Order assistance, FAQs, and direct support tickets tracked against your customer profile.
          </p>
        </div>
      )}

      {/* Store Support Contact & FAQs */}
      <div className="grid gap-6 md:grid-cols-12">
        <div className="space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 md:col-span-5">
          <p className="editorial-label text-[var(--text-muted)]">Contact Details</p>
          <div className="space-y-2.5 text-xs">
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[var(--text-muted)]" />
              <span>{settings?.support_email || "support@nihao.in"}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[var(--text-muted)]" />
              <span>{settings?.support_phone || "Available via Customer Support Ticket"}</span>
            </p>
          </div>
          <p className="border-t border-[var(--border-line)] pt-3 text-[11px] text-[var(--text-muted)]">
            Support tickets raised below connect directly to our Admin & Staff Customer Support desk.
          </p>
        </div>

        <div className="space-y-3 border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 md:col-span-7">
          <p className="editorial-label flex items-center gap-1.5 text-[var(--text-muted)]">
            <HelpCircle className="h-3.5 w-3.5" />
            Frequently Asked Questions
          </p>
          <div className="divide-y divide-[var(--border-line)]">
            {FAQS.map((f) => (
              <div key={f.q} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-xs font-bold">{f.q}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Support Ticket Section */}
      {shoppingRestricted ? (
        <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-5 text-xs">
          Administrator and Staff accounts handle tickets inside the{" "}
          <Link to="/tasks" className="font-bold underline">
            Admin Tasks & Support
          </Link>{" "}
          or{" "}
          <Link to="/staff/customers" className="font-bold underline">
            Staff Customers & Support
          </Link>{" "}
          workspace.
        </div>
      ) : !isCustomer ? (
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 text-center">
          <p className="text-sm font-bold">Need help with an order?</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Sign in with your Customer account to submit and track order-related support requests.
          </p>
          <div className="mt-4">
            <Link to="/login" state={{ from: { pathname: "/support" } }}>
              <Button size="sm">Sign In to Submit Support Request</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {migrationRequired && (
            <div className="border border-amber-500/40 bg-amber-500/10 p-4 text-xs">
              Support ticket storage requires Migration 008 to be active in Supabase SQL Editor.
            </div>
          )}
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

          <div className="grid gap-6 lg:grid-cols-12">
            {/* New Ticket Form */}
            <form
              onSubmit={handleCreateTicket}
              className="space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
            >
              <p className="editorial-label text-[var(--text-muted)]">Raise Support Request</p>
              <TextInput
                label="Subject *"
                required
                placeholder="e.g. Question about order delivery"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <SelectInput
                  label="Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="order_issue">Order Issue</option>
                  <option value="delivery">Delivery & Tracking</option>
                  <option value="payment">Payment / Refund</option>
                  <option value="product">Product Question</option>
                  <option value="account">Account</option>
                </SelectInput>
                <SelectInput
                  label="Related Order (Optional)"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                >
                  <option value="">General Inquiry</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.order_number}
                    </option>
                  ))}
                </SelectInput>
              </div>
              <TextArea
                label="Message *"
                rows={4}
                required
                placeholder="Describe your question or issue clearly..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <Button type="submit" className="w-full" loading={submitting} disabled={migrationRequired}>
                <Send className="h-3.5 w-3.5" />
                Submit Support Ticket
              </Button>
            </form>

            {/* Ticket List & Thread */}
            <div className="space-y-4 lg:col-span-7">
              {loading ? (
                <StatePanel kind="loading" title="Loading your support tickets..." />
              ) : tickets.length === 0 ? (
                <StatePanel
                  kind="empty"
                  title="No support tickets yet"
                  description="Tickets you raise appear here with replies from our support team."
                />
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      className={`border p-4 text-xs ${
                        activeTicket?.id === t.id
                          ? "border-[var(--text-primary)] bg-[var(--bg-subtle)]"
                          : "border-[var(--border-line)] bg-[var(--bg-surface)]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono font-bold">{t.ticket_number}</span>
                          {t.orders?.order_number && (
                            <span className="ml-2 text-[var(--text-muted)]">· {t.orders.order_number}</span>
                          )}
                          <p className="mt-1 text-sm font-bold">{t.subject}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={statusToBadgeVariant(t.status)}>{t.status}</Badge>
                          <Button size="sm" variant="secondary" onClick={() => openThread(t)}>
                            <MessageSquare className="h-3.5 w-3.5" />
                            Messages
                          </Button>
                        </div>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                        {formatDateTime(t.created_at)}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeTicket && (
                <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
                  <p className="editorial-label mb-3 text-[var(--text-muted)]">
                    Conversation — {activeTicket.ticket_number}
                  </p>
                  <div className="max-h-60 space-y-2.5 overflow-y-auto border-b border-[var(--border-line)] pb-4 text-xs">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`border p-3 ${
                          m.sender_type === "customer"
                            ? "border-[var(--border-line)] bg-[var(--bg-page)]"
                            : "border-[var(--text-primary)]/30 bg-[var(--bg-subtle)]"
                        }`}
                      >
                        <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                          <strong>{m.sender_name} ({m.sender_type})</strong>
                          <span>{formatDateTime(m.created_at)}</span>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap">{m.message}</p>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleReply} className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a reply..."
                      className="h-10 flex-1 border border-[var(--border-line)] bg-[var(--bg-page)] px-3 text-xs focus:border-[var(--text-primary)] focus:outline-none"
                    />
                    <Button type="submit" size="sm" loading={submitting}>
                      Reply
                    </Button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function CustomerSupportPage() {
  return <CustomerSupportPanel />;
}
