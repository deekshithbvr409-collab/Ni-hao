import { useCallback, useEffect, useState } from "react";
import { CheckSquare, MessageSquare, Plus } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { useAuth } from "@/features/authentication/AuthContext";
import { formatDateTime } from "@/lib/utilities/format";
import { listCustomers } from "@/services/customerService";
import { listOrders } from "@/services/orderService";
import { listStaffMembers } from "@/services/staffManagementService";
import {
  addTaskComment,
  addTicketMessage,
  createStaffTask,
  createSupportTicket,
  listSupportTickets,
  listTaskComments,
  listTasks,
  listTicketMessages,
  reassignOrUpdateTaskAdmin,
  updateSupportTicket,
  updateTaskStatus,
} from "@/services/staffOperationsService";

export function AdminTasksPage() {
  const { user, adminProfile } = useAuth();
  const [tab, setTab] = useState("tasks");
  const [tasks, setTasks] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [staff, setStaff] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  // Task Modal
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assigned_to: "",
    priority: "medium",
    due_at: "",
    status: "pending",
  });

  // Task Detail / Review Modal
  const [inspectTask, setInspectTask] = useState(null);
  const [taskComments, setTaskComments] = useState([]);
  const [commentBody, setCommentBody] = useState("");

  // Support Ticket Create + Detail
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    customerId: "",
    orderId: "",
    subject: "",
    category: "order_issue",
    priority: "medium",
    assignedTo: "",
  });
  const [inspectTicket, setInspectTicket] = useState(null);
  const [ticketMessages, setTicketMessages] = useState([]);
  const [replyText, setReplyText] = useState("");
  const [replyInternal, setReplyInternal] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [taskRes, tickRes, stfRes, custRes, ordRes] = await Promise.all([
        listTasks(),
        listSupportTickets(),
        listStaffMembers(),
        listCustomers(),
        listOrders({ page: 1, pageSize: 50 }),
      ]);
      setMigrationRequired(taskRes.migrationRequired || tickRes.migrationRequired || stfRes.migrationRequired);
      setTasks(taskRes.items);
      setTickets(tickRes.items);
      setStaff(stfRes.items);
      setCustomers(custRes || []);
      setOrders(ordRes.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openTaskCreate = (t = null) => {
    if (t) {
      setEditingTask(t);
      setTaskForm({
        title: t.title,
        description: t.description || "",
        assigned_to: t.assigned_to,
        priority: t.priority,
        due_at: t.due_at ? new Date(t.due_at).toISOString().slice(0, 16) : "",
        status: t.status,
      });
    } else {
      setEditingTask(null);
      setTaskForm({
        title: "",
        description: "",
        assigned_to: staff[0]?.id || "",
        priority: "medium",
        due_at: "",
        status: "pending",
      });
    }
    setTaskModalOpen(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingTask) {
        await reassignOrUpdateTaskAdmin(editingTask.id, taskForm);
        setFeedback("Task updated.");
      } else {
        await createStaffTask(taskForm, user?.id);
        setFeedback("Task assigned to staff member.");
      }
      setTaskModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openInspectTask = async (task) => {
    setInspectTask(task);
    setCommentBody("");
    try {
      setTaskComments(await listTaskComments(task.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddTaskComment = async (e) => {
    e.preventDefault();
    if (!inspectTask || !commentBody.trim()) return;
    setSaving(true);
    try {
      await addTaskComment({
        taskId: inspectTask.id,
        authorId: user?.id,
        authorName: adminProfile?.full_name || "Administrator",
        authorRole: "Administrator",
        body: commentBody,
      });
      setCommentBody("");
      setTaskComments(await listTaskComments(inspectTask.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createSupportTicket(ticketForm);
      setFeedback("Support ticket created.");
      setTicketModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openInspectTicket = async (ticket) => {
    setInspectTicket(ticket);
    setReplyText("");
    try {
      setTicketMessages(await listTicketMessages(ticket.id));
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
        senderType: "admin",
        senderName: adminProfile?.full_name || "Administrator",
        message: replyText,
        isInternal: replyInternal,
      });
      setReplyText("");
      setTicketMessages(await listTicketMessages(inspectTicket.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const overdueCount = tasks.filter(
    (t) => ["pending", "accepted", "in_progress", "under_review"].includes(t.status) && t.due_at && new Date(t.due_at) < new Date(),
  ).length;

  return (
    <div className="space-y-6">
      {migrationRequired && (
        <div className="border border-amber-500/40 bg-amber-500/10 p-4 text-xs">
          Run <code>supabase/migrations/008_phase3_staff_panel.sql</code> in Supabase SQL Editor to enable{" "}
          <code>staff_tasks</code> and <code>support_tickets</code>.
        </div>
      )}

      {error && <StatePanel kind="error" title="Error" description={error} />}
      {feedback && (
        <div className="border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button size="sm" variant={tab === "tasks" ? "primary" : "secondary"} onClick={() => setTab("tasks")}>
            <CheckSquare className="h-4 w-4" />
            Team Tasks ({tasks.length}) {overdueCount > 0 ? `· ${overdueCount} Overdue` : ""}
          </Button>
          <Button size="sm" variant={tab === "support" ? "primary" : "secondary"} onClick={() => setTab("support")}>
            <MessageSquare className="h-4 w-4" />
            Support Tickets ({tickets.length})
          </Button>
        </div>

        {!migrationRequired && (
          <Button
            size="sm"
            onClick={() => (tab === "tasks" ? openTaskCreate(null) : setTicketModalOpen(true))}
          >
            <Plus className="h-4 w-4" />
            {tab === "tasks" ? "Assign Task" : "Create Support Ticket"}
          </Button>
        )}
      </div>

      {tab === "tasks" ? (
        <DataTable
          loading={loading}
          emptyTitle="No staff tasks created"
          emptyDescription="Assign operational tasks to staff members with priorities and deadlines."
          rows={tasks}
          columns={[
            { key: "task_code", header: "Code", render: (r) => <span className="font-mono text-xs">{r.task_code}</span> },
            {
              key: "title",
              header: "Task",
              render: (r) => (
                <div>
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Assigned to: {r.staff_profiles?.full_name || "—"} ({r.staff_profiles?.staff_code || "—"})
                  </p>
                </div>
              ),
            },
            { key: "priority", header: "Priority", render: (r) => <Badge variant={statusToBadgeVariant(r.priority)}>{r.priority}</Badge> },
            { key: "status", header: "Status", render: (r) => <Badge variant={statusToBadgeVariant(r.status)}>{r.status.replace(/_/g, " ")}</Badge> },
            {
              key: "due_at",
              header: "Deadline",
              render: (r) => {
                const isOverdue =
                  r.due_at &&
                  ["pending", "accepted", "in_progress", "under_review"].includes(r.status) &&
                  new Date(r.due_at) < new Date();
                return (
                  <span className={isOverdue ? "font-semibold text-[var(--color-error)]" : "text-xs"}>
                    {formatDateTime(r.due_at)} {isOverdue ? "(OVERDUE)" : ""}
                  </span>
                );
              },
            },
            {
              key: "actions",
              header: "Actions",
              render: (r) => (
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openInspectTask(r)}>
                    Review / Comments
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => openTaskCreate(r)}>
                    Edit
                  </Button>
                </div>
              ),
            },
          ]}
        />
      ) : (
        <DataTable
          loading={loading}
          emptyTitle="No support tickets recorded"
          emptyDescription="Create or assign customer support tickets for authorized staff handling."
          rows={tickets}
          columns={[
            { key: "ticket_number", header: "Ticket #", render: (r) => <span className="font-mono text-xs">{r.ticket_number}</span> },
            {
              key: "subject",
              header: "Subject & Customer",
              render: (r) => (
                <div>
                  <p className="font-semibold">{r.subject}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {r.customer_profiles?.full_name || "—"} {r.orders?.order_number ? `· Order ${r.orders.order_number}` : ""}
                  </p>
                </div>
              ),
            },
            {
              key: "assigned",
              header: "Assigned Staff",
              render: (r) => r.staff_profiles?.full_name || "Unassigned",
            },
            { key: "priority", header: "Priority", render: (r) => <Badge variant={statusToBadgeVariant(r.priority)}>{r.priority}</Badge> },
            { key: "status", header: "Status", render: (r) => <Badge variant={statusToBadgeVariant(r.status)}>{r.status.replace(/_/g, " ")}</Badge> },
            {
              key: "actions",
              header: "Action",
              render: (r) => (
                <Button size="sm" variant="secondary" onClick={() => openInspectTicket(r)}>
                  Open Thread
                </Button>
              ),
            },
          ]}
        />
      )}

      {/* Task Assign/Edit Modal */}
      <Modal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title={editingTask ? `Edit Task — ${editingTask.task_code}` : "Assign Staff Task"}
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <TextInput
            label="Task Title *"
            required
            value={taskForm.title}
            onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))}
          />
          <TextArea
            label="Instructions / Description"
            rows={3}
            value={taskForm.description}
            onChange={(e) => setTaskForm((p) => ({ ...p, description: e.target.value }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput
              label="Assign to Staff *"
              required
              value={taskForm.assigned_to}
              onChange={(e) => setTaskForm((p) => ({ ...p, assigned_to: e.target.value }))}
            >
              <option value="">Choose staff...</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} ({s.role_name})
                </option>
              ))}
            </SelectInput>
            <SelectInput
              label="Priority"
              value={taskForm.priority}
              onChange={(e) => setTaskForm((p) => ({ ...p, priority: e.target.value }))}
            >
              {["low", "medium", "high", "urgent"].map((pr) => (
                <option key={pr} value={pr}>
                  {pr}
                </option>
              ))}
            </SelectInput>
          </div>
          <TextInput
            label="Deadline"
            type="datetime-local"
            value={taskForm.due_at}
            onChange={(e) => setTaskForm((p) => ({ ...p, due_at: e.target.value }))}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Task
            </Button>
          </div>
        </form>
      </Modal>

      {/* Task Review & Comments Modal */}
      <Modal
        open={!!inspectTask}
        onClose={() => setInspectTask(null)}
        title={`${inspectTask?.task_code || ""} — ${inspectTask?.title || ""}`}
        maxWidth="max-w-2xl"
      >
        {inspectTask && (
          <div className="space-y-4 text-xs">
            <p>{inspectTask.description || "No description provided."}</p>
            <div className="flex flex-wrap gap-2 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3">
              <span>Status: <strong>{inspectTask.status.replace(/_/g, " ")}</strong></span>
              <div className="ml-auto flex gap-2">
                {["completed", "rejected", "cancelled"].map((st) => (
                  <Button
                    key={st}
                    size="sm"
                    variant="secondary"
                    onClick={async () => {
                      await updateTaskStatus(inspectTask.id, st);
                      setInspectTask(null);
                      await loadAll();
                    }}
                  >
                    Mark {st}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="editorial-label">Task Comments</p>
              {taskComments.map((c) => (
                <div key={c.id} className="border border-[var(--border-line)] p-3">
                  <p className="font-semibold">
                    {c.author_name} ({c.author_role}) · {formatDateTime(c.created_at)}
                  </p>
                  <p className="mt-1">{c.body}</p>
                </div>
              ))}
              <form onSubmit={handleAddTaskComment} className="flex gap-2">
                <TextInput
                  placeholder="Add comment or review feedback..."
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" size="sm" loading={saving}>
                  Post
                </Button>
              </form>
            </div>
          </div>
        )}
      </Modal>

      {/* Support Ticket Create Modal */}
      <Modal open={ticketModalOpen} onClose={() => setTicketModalOpen(false)} title="Create Support Ticket">
        <form onSubmit={handleCreateTicket} className="space-y-4">
          <SelectInput
            label="Customer *"
            required
            value={ticketForm.customerId}
            onChange={(e) => setTicketForm((p) => ({ ...p, customerId: e.target.value }))}
          >
            <option value="">Select customer...</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name} ({c.email})
              </option>
            ))}
          </SelectInput>
          <SelectInput
            label="Related Order (Optional)"
            value={ticketForm.orderId}
            onChange={(e) => setTicketForm((p) => ({ ...p, orderId: e.target.value }))}
          >
            <option value="">None</option>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.order_number} — {o.customer_name_snapshot}
              </option>
            ))}
          </SelectInput>
          <TextInput
            label="Subject *"
            required
            value={ticketForm.subject}
            onChange={(e) => setTicketForm((p) => ({ ...p, subject: e.target.value }))}
          />
          <SelectInput
            label="Assign Staff Member"
            value={ticketForm.assignedTo}
            onChange={(e) => setTicketForm((p) => ({ ...p, assignedTo: e.target.value }))}
          >
            <option value="">Unassigned</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name} ({s.role_name})
              </option>
            ))}
          </SelectInput>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setTicketModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Create Ticket
            </Button>
          </div>
        </form>
      </Modal>

      {/* Support Thread Modal */}
      <Modal
        open={!!inspectTicket}
        onClose={() => setInspectTicket(null)}
        title={`${inspectTicket?.ticket_number || ""} — ${inspectTicket?.subject || ""}`}
        maxWidth="max-w-2xl"
      >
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
                      await updateSupportTicket(inspectTicket.id, { status: st }, false);
                      setInspectTicket(null);
                      await loadAll();
                    }}
                  >
                    Mark {st.replace(/_/g, " ")}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {ticketMessages.map((m) => (
                <div key={m.id} className="border border-[var(--border-line)] p-3">
                  <p className="font-semibold">
                    {m.sender_name} ({m.sender_type}) {m.is_internal ? "[INTERNAL NOTE]" : ""} ·{" "}
                    {formatDateTime(m.created_at)}
                  </p>
                  <p className="mt-1">{m.message}</p>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendReply} className="space-y-2">
              <TextArea
                rows={2}
                placeholder="Write reply or internal note..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={replyInternal}
                    onChange={(e) => setReplyInternal(e.target.checked)}
                  />
                  Internal staff/admin note only
                </label>
                <Button type="submit" size="sm" loading={saving}>
                  Send Message
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
