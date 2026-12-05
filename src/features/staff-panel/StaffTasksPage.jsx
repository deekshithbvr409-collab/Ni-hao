import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { useAuth } from "@/features/authentication/AuthContext";
import { formatDateTime } from "@/lib/utilities/format";
import { listStaffMembers } from "@/services/staffManagementService";
import {
  addTaskComment,
  createStaffTask,
  listTaskComments,
  listTasks,
  updateTaskStatus,
} from "@/services/staffOperationsService";

export function StaffTasksPage() {
  const { user, staffProfile, staffRole, canStaff } = useAuth();
  const canManageTeam = canStaff("tasks.assign") || canStaff("tasks.manage");
  const canUpdate = canStaff("tasks.update") || canStaff("tasks.submit") || canManageTeam;
  const canComment = canStaff("tasks.comment") || canManageTeam;

  const [scope, setScope] = useState("mine"); // "mine" | "team"
  const [tasks, setTasks] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  const [inspectTask, setInspectTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentBody, setCommentBody] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: "",
    description: "",
    assigned_to: "",
    priority: "medium",
    due_at: "",
  });

  const load = useCallback(async () => {
    if (!staffProfile?.id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await listTasks({
        assignedTo: scope === "mine" ? staffProfile.id : "",
        status: statusFilter,
      });
      setTasks(res.items);
      if (canManageTeam) {
        const stRes = await listStaffMembers();
        setStaffList(stRes.items || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [staffProfile?.id, scope, statusFilter, canManageTeam]);

  useEffect(() => {
    load();
  }, [load]);

  const openTaskDetail = async (task) => {
    setInspectTask(task);
    setCommentBody("");
    try {
      setComments(await listTaskComments(task.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusTransition = async (taskId, newStatus) => {
    setSaving(true);
    setError(null);
    try {
      const updated = await updateTaskStatus(taskId, newStatus);
      setFeedback(`Task ${updated.task_code} updated to ${newStatus.replace(/_/g, " ")}.`);
      await load();
      if (inspectTask?.id === taskId) {
        setInspectTask((p) => ({ ...p, status: newStatus }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!inspectTask || !commentBody.trim()) return;
    setSaving(true);
    try {
      await addTaskComment({
        taskId: inspectTask.id,
        authorId: user?.id,
        authorName: staffProfile?.full_name || "Staff Member",
        authorRole: staffRole?.name || "Staff",
        body: commentBody,
      });
      setCommentBody("");
      setComments(await listTaskComments(inspectTask.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createStaffTask(createForm, user?.id);
      setFeedback("Team task created and assigned.");
      setCreateOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {error && <StatePanel kind="error" title="Task Error" description={error} />}
      {feedback && (
        <div className="border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant={scope === "mine" ? "primary" : "secondary"} onClick={() => setScope("mine")}>
            My Assigned Tasks
          </Button>
          {canManageTeam && (
            <Button size="sm" variant={scope === "team" ? "primary" : "secondary"} onClick={() => setScope("team")}>
              Team Tasks (Manager)
            </Button>
          )}
          <SelectInput
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-44"
          >
            <option value="">All Statuses</option>
            {["pending", "accepted", "in_progress", "under_review", "completed", "rejected", "cancelled"].map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </SelectInput>
        </div>

        {canManageTeam && (
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Assign Team Task
          </Button>
        )}
      </div>

      <DataTable
        loading={loading}
        emptyTitle="No tasks found"
        emptyDescription="Tasks assigned to you by an administrator or manager appear here."
        rows={tasks}
        columns={[
          { key: "task_code", header: "ID", render: (r) => <span className="font-mono text-xs">{r.task_code}</span> },
          {
            key: "title",
            header: "Task",
            render: (r) => (
              <div>
                <p className="font-semibold">{r.title}</p>
                {scope === "team" && (
                  <p className="text-xs text-[var(--text-muted)]">
                    Assignee: {r.staff_profiles?.full_name || "—"}
                  </p>
                )}
              </div>
            ),
          },
          { key: "priority", header: "Priority", render: (r) => <Badge variant={statusToBadgeVariant(r.priority)}>{r.priority}</Badge> },
          { key: "status", header: "Status", render: (r) => <Badge variant={statusToBadgeVariant(r.status)}>{r.status.replace(/_/g, " ")}</Badge> },
          { key: "due_at", header: "Due", render: (r) => formatDateTime(r.due_at) },
          {
            key: "actions",
            header: "Actions",
            render: (r) => (
              <Button size="sm" variant="secondary" onClick={() => openTaskDetail(r)}>
                Open & Update
              </Button>
            ),
          },
        ]}
      />

      {/* Task Detail Modal */}
      <Modal
        open={!!inspectTask}
        onClose={() => setInspectTask(null)}
        title={`${inspectTask?.task_code || ""} — ${inspectTask?.title || ""}`}
        maxWidth="max-w-2xl"
      >
        {inspectTask && (
          <div className="space-y-4 text-xs">
            <p>{inspectTask.description || "No additional instructions provided."}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3">
              <span>
                Current Status: <strong>{inspectTask.status.replace(/_/g, " ")}</strong>
              </span>
              {canUpdate && (
                <div className="flex flex-wrap gap-2">
                  {inspectTask.status === "pending" && (
                    <Button size="sm" loading={saving} onClick={() => handleStatusTransition(inspectTask.id, "accepted")}>
                      Accept Task
                    </Button>
                  )}
                  {(inspectTask.status === "accepted" || inspectTask.status === "pending") && (
                    <Button size="sm" variant="secondary" loading={saving} onClick={() => handleStatusTransition(inspectTask.id, "in_progress")}>
                      Start Progress
                    </Button>
                  )}
                  {(inspectTask.status === "in_progress" || inspectTask.status === "accepted") && (
                    <Button size="sm" loading={saving} onClick={() => handleStatusTransition(inspectTask.id, "under_review")}>
                      Submit Completion
                    </Button>
                  )}
                  {canManageTeam && inspectTask.status === "under_review" && (
                    <>
                      <Button size="sm" loading={saving} onClick={() => handleStatusTransition(inspectTask.id, "completed")}>
                        Approve & Complete
                      </Button>
                      <Button size="sm" variant="danger" loading={saving} onClick={() => handleStatusTransition(inspectTask.id, "rejected")}>
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="editorial-label">Task Discussion & Updates</p>
              {comments.map((c) => (
                <div key={c.id} className="border border-[var(--border-line)] p-3">
                  <p className="font-semibold">
                    {c.author_name} ({c.author_role}) · {formatDateTime(c.created_at)}
                  </p>
                  <p className="mt-1">{c.body}</p>
                </div>
              ))}
              {canComment && (
                <form onSubmit={handlePostComment} className="flex gap-2">
                  <TextInput
                    placeholder="Add progress comment..."
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="submit" size="sm" loading={saving}>
                    Send
                  </Button>
                </form>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Manager Create Task Modal */}
      {canManageTeam && (
        <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Assign Team Task">
          <form onSubmit={handleCreateTask} className="space-y-4">
            <TextInput
              label="Task Title *"
              required
              value={createForm.title}
              onChange={(e) => setCreateForm((p) => ({ ...p, title: e.target.value }))}
            />
            <TextArea
              label="Description"
              rows={3}
              value={createForm.description}
              onChange={(e) => setCreateForm((p) => ({ ...p, description: e.target.value }))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectInput
                label="Assign To *"
                required
                value={createForm.assigned_to}
                onChange={(e) => setCreateForm((p) => ({ ...p, assigned_to: e.target.value }))}
              >
                <option value="">Select staff member...</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name} ({s.role_name})
                  </option>
                ))}
              </SelectInput>
              <SelectInput
                label="Priority"
                value={createForm.priority}
                onChange={(e) => setCreateForm((p) => ({ ...p, priority: e.target.value }))}
              >
                {["low", "medium", "high", "urgent"].map((pr) => (
                  <option key={pr} value={pr}>
                    {pr}
                  </option>
                ))}
              </SelectInput>
            </div>
            <TextInput
              label="Due Date & Time"
              type="datetime-local"
              value={createForm.due_at}
              onChange={(e) => setCreateForm((p) => ({ ...p, due_at: e.target.value }))}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Assign Task
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
