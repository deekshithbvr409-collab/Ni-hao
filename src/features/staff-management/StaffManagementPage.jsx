import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Edit2,
  Eye,
  KeyRound,
  Plus,
  Shield,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ConfirmDialog, Modal } from "@/components/common/Modal";
import { Pagination } from "@/components/common/Pagination";
import { StatePanel } from "@/components/common/StatePanel";
import { EditorialBarChart } from "@/components/charts/EditorialBarChart";
import {
  CheckboxInput,
  PasswordInput,
  SelectInput,
  TextArea,
  TextInput,
} from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { useAuth } from "@/features/authentication/AuthContext";
import { STAFF_MODULE_LABELS } from "@/lib/rbac/staffPermissions";
import { formatDate, formatDateTime } from "@/lib/utilities/format";
import { validateStaffInput } from "@/lib/validation/validators";
import {
  getStaffMemberDetail,
  getTeamPerformanceSummary,
  initiateStaffPasswordReset,
  listStaffActivityLogsAdmin,
  listStaffMembers,
  listStaffMetadata,
  provisionStaffAccount,
  saveStaffPermissionOverrides,
  saveStaffRole,
  updateStaffMemberAdmin,
} from "@/services/staffManagementService";

export function StaffManagementPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("directory");
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  // Create Staff Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createErrors, setCreateErrors] = useState({});
  const [createModalError, setCreateModalError] = useState(null);
  const [createForm, setCreateForm] = useState({
    mode: "create",
    auth_user_id: "",
    full_name: "",
    email: "",
    phone: "",
    department: "",
    password: "",
    role_id: "",
    status: "active",
    responsibilities: "",
    joined_at: new Date().toISOString().slice(0, 10),
  });

  // Edit Staff Modal
  const [editTarget, setEditTarget] = useState(null);
  const [editErrors, setEditErrors] = useState({});
  const [editForm, setEditForm] = useState({
    full_name: "",
    phone: "",
    department: "",
    role_id: "",
    status: "active",
    responsibilities: "",
    joined_at: "",
  });

  // Confirmation Dialog for destructive / high-impact staff actions
  const [confirmState, setConfirmState] = useState(null);

  // Permissions Override Modal
  const [overrideTarget, setOverrideTarget] = useState(null);
  const [overrideMap, setOverrideMap] = useState({});

  // Detail & Performance Modal
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Reset Password Modal
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPasswordVal, setResetPasswordVal] = useState("");

  // Role Modal
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [roleForm, setRoleForm] = useState({
    id: null,
    name: "",
    description: "",
    is_active: true,
    permission_codes: [],
  });

  // Activity Monitor state
  const [logs, setLogs] = useState([]);
  const [logFilters, setLogFilters] = useState({
    staffId: "",
    module: "",
    action: "",
    startDate: "",
    endDate: "",
  });
  const [inspectLog, setInspectLog] = useState(null);

  // Performance Summary state
  const [perfDays, setPerfDays] = useState("30");
  const [perfData, setPerfData] = useState({ rows: [], moduleTotals: [] });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [meta, listRes] = await Promise.all([
        listStaffMetadata(),
        listStaffMembers({ search, roleId: roleFilter, status: statusFilter }),
      ]);
      setMigrationRequired(meta.migrationRequired || listRes.migrationRequired);
      setRoles(meta.roles);
      setPermissions(meta.permissions);
      setStaffList(listRes.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const loadLogs = useCallback(async () => {
    if (migrationRequired) return;
    try {
      setLogs(await listStaffActivityLogsAdmin(logFilters));
    } catch (err) {
      setError(err.message);
    }
  }, [logFilters, migrationRequired]);

  const loadPerformance = useCallback(async () => {
    if (migrationRequired) return;
    try {
      const res = await getTeamPerformanceSummary({ days: Number(perfDays) });
      setPerfData(res);
    } catch (err) {
      setError(err.message);
    }
  }, [perfDays, migrationRequired]);

  useEffect(() => {
    if (tab === "activity") loadLogs();
    if (tab === "performance") loadPerformance();
  }, [tab, loadLogs, loadPerformance]);

  const sortedStaff = [...staffList].sort((a, b) => {
    if (sortBy === "name") return (a.full_name || "").localeCompare(b.full_name || "");
    if (sortBy === "last_login") {
      return new Date(b.last_login_at || 0) - new Date(a.last_login_at || 0);
    }
    return new Date(b.created_at) - new Date(a.created_at);
  });

  const pagedStaff = sortedStaff.slice((page - 1) * pageSize, page * pageSize);

  const openCreateModal = () => {
    setCreateErrors({});
    setCreateModalError(null);
    setCreateForm({
      mode: "create",
      auth_user_id: "",
      full_name: "",
      email: "",
      phone: "",
      department: "",
      password: "",
      role_id: roles[0]?.id || "",
      status: "active",
      responsibilities: "",
      joined_at: new Date().toISOString().slice(0, 10),
    });
    setCreateOpen(true);
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setCreateModalError(null);
    const errors = validateStaffInput(createForm, {
      requirePassword: createForm.mode !== "link_uuid",
      requireUuid: createForm.mode === "link_uuid",
    });
    setCreateErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    setError(null);
    try {
      await provisionStaffAccount(createForm, user?.id);
      setFeedback(`Staff account "${createForm.full_name.trim()}" created for ${createForm.email.trim().toLowerCase()}.`);
      setCreateOpen(false);
      await loadAll();
    } catch (err) {
      setCreateModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (staff) => {
    setEditErrors({});
    setEditTarget(staff);
    setEditForm({
      full_name: staff.full_name || "",
      phone: staff.phone || "",
      department: staff.department || "",
      role_id: staff.role_id || "",
      status: staff.status || "active",
      responsibilities: staff.responsibilities || "",
      joined_at: staff.joined_at || "",
    });
  };

  const commitSaveEdit = async (target, patch) => {
    setSaving(true);
    setError(null);
    try {
      await updateStaffMemberAdmin(target.id, patch, user?.id);
      setFeedback(`Updated staff account "${patch.full_name.trim()}".`);
      setEditTarget(null);
      setConfirmState(null);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;

    const errors = validateStaffInput({ ...editForm, email: editTarget.email });
    setEditErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const statusChangedToRestricted =
      editTarget.status === "active" && editForm.status !== "active";
    const roleChanged = editTarget.role_id !== editForm.role_id;

    if (statusChangedToRestricted || roleChanged) {
      const nextRoleName = roles.find((r) => r.id === editForm.role_id)?.name || "selected role";
      setConfirmState({
        title: statusChangedToRestricted
          ? `${editForm.status === "suspended" ? "Suspend" : "Deactivate"} Staff Access?`
          : "Confirm Staff Role Change",
        message: statusChangedToRestricted
          ? `Setting ${editTarget.full_name} to "${editForm.status}" revokes Staff Portal sign-in while preserving all historical order, inventory, and activity logs.`
          : `Change ${editTarget.full_name}'s assigned role to "${nextRoleName}"? Their Staff Portal module access updates immediately.`,
        confirmLabel: statusChangedToRestricted ? "Confirm Status Change" : "Confirm Role Update",
        danger: statusChangedToRestricted,
        onConfirm: () => commitSaveEdit(editTarget, editForm),
      });
      return;
    }

    await commitSaveEdit(editTarget, editForm);
  };

  const handleToggleQuickStatus = (staff) => {
    const nextStatus = staff.status === "active" ? "inactive" : "active";
    const deactivating = nextStatus !== "active";
    setConfirmState({
      title: deactivating ? `Deactivate ${staff.full_name}?` : `Reactivate ${staff.full_name}?`,
      message: deactivating
        ? `This disables Staff Portal login for ${staff.email} without deleting any historical activity or assignment records.`
        : `This restores Staff Portal sign-in access for ${staff.email} under their assigned role (${staff.role_name}).`,
      confirmLabel: deactivating ? "Deactivate Account" : "Activate Account",
      danger: deactivating,
      onConfirm: async () => {
        setSaving(true);
        setError(null);
        try {
          await updateStaffMemberAdmin(
            staff.id,
            {
              status: nextStatus,
              audit_reason: deactivating
                ? "Quick deactivation by administrator"
                : "Quick reactivation by administrator",
            },
            user?.id,
          );
          setFeedback(
            `${staff.full_name} marked ${nextStatus}. Historical records remain preserved.`,
          );
          setConfirmState(null);
          await loadAll();
        } catch (err) {
          setError(err.message);
        } finally {
          setSaving(false);
        }
      },
    });
  };

  const openOverridesModal = (staff) => {
    setOverrideTarget(staff);
    const map = {};
    for (const ov of staff.staff_permission_overrides || []) {
      map[ov.permission_code] = ov.effect;
    }
    setOverrideMap(map);
  };

  const handleSaveOverrides = async (e) => {
    e.preventDefault();
    if (!overrideTarget) return;
    setSaving(true);
    setError(null);
    try {
      const overrides = Object.entries(overrideMap)
        .filter(([, effect]) => effect === "grant" || effect === "revoke")
        .map(([permission_code, effect]) => ({ permission_code, effect }));
      await saveStaffPermissionOverrides(overrideTarget.id, overrides, user?.id);
      setFeedback(`Permission overrides saved for ${overrideTarget.full_name}.`);
      setOverrideTarget(null);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openDetailModal = async (staffId) => {
    setDetailLoading(true);
    setDetail({ profile: { id: staffId } });
    try {
      setDetail(await getStaffMemberDetail(staffId));
    } catch (err) {
      setError(err.message);
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    setSaving(true);
    setError(null);
    try {
      const res = await initiateStaffPasswordReset({
        staffId: resetTarget.id,
        email: resetTarget.email,
        newPassword: resetPasswordVal,
      });
      setFeedback(
        res.method === "direct"
          ? `Password updated for ${resetTarget.email}.`
          : `Password recovery email sent to ${resetTarget.email}.`,
      );
      setResetTarget(null);
      setResetPasswordVal("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openRoleModal = (role = null) => {
    if (role) {
      setRoleForm({
        id: role.id,
        name: role.name,
        description: role.description || "",
        is_active: role.is_active !== false,
        permission_codes: role.permission_codes || [],
      });
    } else {
      setRoleForm({
        id: null,
        name: "",
        description: "",
        is_active: true,
        permission_codes: ["dashboard.view", "tasks.view", "tasks.update", "tasks.comment", "tasks.submit"],
      });
    }
    setRoleModalOpen(true);
  };

  const handleSaveRole = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await saveStaffRole(roleForm, user?.id);
      setFeedback(`Saved role "${roleForm.name}".`);
      setRoleModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const permissionsByModule = permissions.reduce((acc, p) => {
    acc[p.module] = acc[p.module] || [];
    acc[p.module].push(p);
    return acc;
  }, {});

  const activeCount = staffList.filter((s) => s.status === "active").length;
  const inactiveCount = staffList.length - activeCount;
  const recentLogins24h = staffList.filter(
    (s) => s.last_login_at && Date.now() - new Date(s.last_login_at).getTime() <= 24 * 3600 * 1000,
  ).length;

  return (
    <div className="space-y-6">
      {migrationRequired && (
        <div className="border border-amber-500/40 bg-amber-500/10 p-4 text-xs">
          <strong>Migration 008 Required:</strong> Run{" "}
          <code>supabase/migrations/008_phase3_staff_panel.sql</code> in Supabase SQL Editor to enable{" "}
          <code>staff_profiles</code>, <code>staff_roles</code>, permissions, tasks, and staff activity tracking.
        </div>
      )}

      {error && <StatePanel kind="error" title="Staff Management Error" description={error} />}
      {feedback && (
        <div className="border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      {/* KPI Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Total Staff</p>
          <p className="mt-2 text-2xl font-bold">{staffList.length}</p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Active Accounts</p>
          <p className="mt-2 text-2xl font-bold">{activeCount}</p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Suspended / Inactive</p>
          <p className="mt-2 text-2xl font-bold">{inactiveCount}</p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Configured Roles</p>
          <p className="mt-2 text-2xl font-bold">{roles.length}</p>
        </div>
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
          <p className="editorial-label text-[var(--text-muted)]">Logins (Last 24h)</p>
          <p className="mt-2 text-2xl font-bold">{recentLogins24h}</p>
        </div>
      </div>

      {/* Navigation Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={tab === "directory" ? "primary" : "secondary"} onClick={() => setTab("directory")}>
            <Users className="h-4 w-4" />
            Staff Directory
          </Button>
          <Button size="sm" variant={tab === "roles" ? "primary" : "secondary"} onClick={() => setTab("roles")}>
            <Shield className="h-4 w-4" />
            Roles & Templates ({roles.length})
          </Button>
          <Button size="sm" variant={tab === "activity" ? "primary" : "secondary"} onClick={() => setTab("activity")}>
            <Activity className="h-4 w-4" />
            Staff Activity Monitor
          </Button>
          <Button size="sm" variant={tab === "performance" ? "primary" : "secondary"} onClick={() => setTab("performance")}>
            <BarChart3 className="h-4 w-4" />
            Team Performance
          </Button>
        </div>

        {!migrationRequired && tab === "directory" && (
          <Button size="sm" onClick={openCreateModal}>
            <UserPlus className="h-4 w-4" />
            Add Staff Account
          </Button>
        )}
        {!migrationRequired && tab === "roles" && (
          <Button size="sm" onClick={() => openRoleModal(null)}>
            <Plus className="h-4 w-4" />
            Create Custom Role
          </Button>
        )}
      </div>

      {tab === "directory" && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <TextInput
              placeholder="Search ID, name, email, department..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-64"
            />
            <SelectInput
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="w-48"
            >
              <option value="">All Roles</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-44"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
            </SelectInput>
            <SelectInput
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-44"
            >
              <option value="newest">Sort: Newest</option>
              <option value="name">Sort: Name</option>
              <option value="last_login">Sort: Last Login</option>
            </SelectInput>
          </div>

          <DataTable
            loading={loading}
            emptyTitle="No staff accounts found"
            emptyDescription="Use Add Staff Account to provision a staff member via Supabase Auth."
            rows={pagedStaff}
            columns={[
              {
                key: "staff_code",
                header: "Staff ID",
                render: (r) => <span className="font-mono text-xs font-semibold">{r.staff_code}</span>,
              },
              {
                key: "profile",
                header: "Staff Member",
                render: (r) => (
                  <div className="flex items-center gap-3">
                    {r.avatar_url ? (
                      <img
                        src={r.avatar_url}
                        alt={r.full_name}
                        className="h-8 w-8 border border-[var(--border-line)] object-cover"
                      />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center border border-[var(--border-line)] bg-[var(--bg-subtle)] text-xs font-bold">
                        {(r.full_name || "S")[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold">{r.full_name}</p>
                      <p className="text-xs text-[var(--text-muted)]">{r.email}</p>
                    </div>
                  </div>
                ),
              },
              { key: "phone", header: "Phone", render: (r) => r.phone || "—" },
              {
                key: "role",
                header: "Role & Department",
                render: (r) => (
                  <div>
                    <Badge variant="dark">{r.role_name}</Badge>
                    {r.department && (
                      <p className="mt-1 text-[11px] font-medium text-[var(--text-primary)]">
                        {r.department}
                      </p>
                    )}
                    {(r.staff_permission_overrides || []).length > 0 && (
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {r.staff_permission_overrides.length} permission override(s)
                      </p>
                    )}
                  </div>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (r) => <Badge variant={statusToBadgeVariant(r.status)}>{r.status}</Badge>,
              },
              { key: "joined_at", header: "Joined", render: (r) => formatDate(r.joined_at) },
              { key: "last_login_at", header: "Last Login", render: (r) => formatDateTime(r.last_login_at) },
              {
                key: "actions",
                header: "Actions",
                render: (r) => (
                  <div className="flex flex-wrap gap-1.5">
                    <Button size="sm" variant="secondary" onClick={() => openDetailModal(r.id)} title="View Profile & Performance">
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openEditModal(r)} title="Edit Profile, Role & Status">
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openOverridesModal(r)} title="Individual Permissions">
                      <Shield className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setResetTarget(r)} title="Reset Access / Password">
                      <KeyRound className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant={r.status === "active" ? "danger" : "secondary"}
                      onClick={() => handleToggleQuickStatus(r)}
                      title={r.status === "active" ? "Deactivate Staff Account" : "Reactivate Staff Account"}
                    >
                      {r.status === "active" ? (
                        <UserX className="h-3.5 w-3.5" />
                      ) : (
                        <UserCheck className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                ),
              },
            ]}
          />
          <Pagination page={page} pageSize={pageSize} total={sortedStaff.length} onPageChange={setPage} />
        </>
      )}

      {tab === "roles" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {roles.map((role) => (
            <div
              key={role.id}
              className="flex flex-col justify-between border border-[var(--border-line)] bg-[var(--bg-surface)] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold">{role.name}</h3>
                    <p className="font-mono text-[11px] text-[var(--text-muted)]">{role.slug}</p>
                  </div>
                  <Badge variant={role.is_active ? "success" : "muted"}>
                    {role.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">{role.description || "—"}</p>
                <p className="mt-3 text-xs font-semibold">
                  {role.permission_codes?.length || 0} default permissions assigned
                </p>
              </div>
              <div className="mt-4 flex justify-end border-t border-[var(--border-line)] pt-3">
                <Button size="sm" variant="secondary" onClick={() => openRoleModal(role)}>
                  Configure Permissions
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "activity" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3 border border-[var(--border-line)] bg-[var(--bg-surface)] p-4">
            <SelectInput
              label="Staff Member"
              value={logFilters.staffId}
              onChange={(e) => setLogFilters((p) => ({ ...p, staffId: e.target.value }))}
              className="w-52"
            >
              <option value="">All Staff</option>
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} ({s.staff_code})
                </option>
              ))}
            </SelectInput>
            <SelectInput
              label="Module"
              value={logFilters.module}
              onChange={(e) => setLogFilters((p) => ({ ...p, module: e.target.value }))}
              className="w-40"
            >
              <option value="">All Modules</option>
              {["authentication", "orders", "inventory", "products", "delivery", "support", "tasks", "profile"].map(
                (m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ),
              )}
            </SelectInput>
            <TextInput
              label="Action Search"
              placeholder="e.g. login, status..."
              value={logFilters.action}
              onChange={(e) => setLogFilters((p) => ({ ...p, action: e.target.value }))}
              className="w-44"
            />
            <TextInput
              label="From Date"
              type="date"
              value={logFilters.startDate}
              onChange={(e) => setLogFilters((p) => ({ ...p, startDate: e.target.value }))}
            />
            <TextInput
              label="To Date"
              type="date"
              value={logFilters.endDate}
              onChange={(e) => setLogFilters((p) => ({ ...p, endDate: e.target.value }))}
            />
          </div>

          <DataTable
            emptyTitle="No staff activity logs recorded"
            emptyDescription="Staff logins, logouts, status transitions, stock changes, and task updates appear here."
            rows={logs}
            columns={[
              {
                key: "staff",
                header: "Staff",
                render: (r) => (
                  <div>
                    <p className="font-semibold">{r.staff_name}</p>
                    <p className="text-xs text-[var(--text-muted)]">{r.staff_email}</p>
                  </div>
                ),
              },
              { key: "module", header: "Module", render: (r) => <Badge variant="neutral">{r.module}</Badge> },
              { key: "action", header: "Action", render: (r) => <span className="font-mono text-xs">{r.action}</span> },
              {
                key: "target",
                header: "Target",
                render: (r) => (
                  <span className="text-xs text-[var(--text-muted)]">
                    {r.target_type || "—"} {r.target_id ? `(${String(r.target_id).slice(0, 8)}...)` : ""}
                  </span>
                ),
              },
              { key: "created_at", header: "Timestamp", render: (r) => formatDateTime(r.created_at) },
              {
                key: "inspect",
                header: "Details",
                render: (r) => (
                  <Button size="sm" variant="secondary" onClick={() => setInspectLog(r)}>
                    Inspect
                  </Button>
                ),
              },
            ]}
          />
        </div>
      )}

      {tab === "performance" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4 text-xs">
            <span>
              <strong>Truthful Activity & Completion Reporting:</strong> Counts reflect recorded tasks and immutable event logs only — distinct from qualitative evaluation.
            </span>
            <SelectInput value={perfDays} onChange={(e) => setPerfDays(e.target.value)} className="w-40">
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
            </SelectInput>
          </div>

          {perfData.moduleTotals.length > 0 && (
            <EditorialBarChart
              title="Module-Wise Recorded Staff Activities"
              subtitle={`Events recorded over the past ${perfDays} days`}
              data={perfData.moduleTotals}
            />
          )}

          <DataTable
            emptyTitle="No staff performance data available"
            emptyDescription="Metrics populate once staff members execute tasks and operational workflows."
            rows={perfData.rows}
            columns={[
              {
                key: "name",
                header: "Staff Member",
                render: (r) => (
                  <div>
                    <p className="font-semibold">{r.full_name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {r.staff_code} · {r.role_name}
                    </p>
                  </div>
                ),
              },
              { key: "tasks", header: "Tasks (Done / Total)", render: (r) => `${r.tasks_completed} / ${r.tasks_assigned}` },
              {
                key: "overdue",
                header: "Pending / Overdue",
                render: (r) => `${r.tasks_pending} (${r.tasks_overdue} overdue)`,
              },
              {
                key: "avg_hours",
                header: "Avg Task Hours",
                render: (r) => (r.avg_completion_hours != null ? `${r.avg_completion_hours}h` : "—"),
              },
              { key: "orders_processed", header: "Orders" },
              { key: "inventory_updates", header: "Inventory" },
              { key: "support_handled", header: "Support" },
              { key: "delivery_updates", header: "Delivery" },
            ]}
          />
        </div>
      )}

      {/* Add Staff Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Staff Account"
        subtitle="Creates a verified Email + Password staff login without affecting your Admin session."
        maxWidth="max-w-2xl"
      >
        <datalist id="staff-departments-list">
          <option value="Operations Management" />
          <option value="Warehouse & Inventory" />
          <option value="Order Fulfillment" />
          <option value="Customer Support" />
          <option value="Dispatch & Logistics" />
          <option value="Finance & GST" />
          <option value="Supply & Procurement" />
        </datalist>

        <form onSubmit={handleCreateStaff} className="space-y-4" noValidate>
          {createModalError && (
            <div role="alert" className="border border-[var(--color-error)] bg-[var(--color-error)]/5 p-3 text-xs font-medium text-[var(--color-error)]">
              {createModalError}
            </div>
          )}

          <SelectInput
            label="Provisioning Mode"
            value={createForm.mode}
            onChange={(e) => {
              setCreateForm((p) => ({ ...p, mode: e.target.value }));
              setCreateErrors({});
              setCreateModalError(null);
            }}
          >
            <option value="create">Create New Email + Password Staff Account (Recommended)</option>
            <option value="link_uuid">Link Existing Supabase Auth User UUID</option>
          </SelectInput>

          {createForm.mode === "link_uuid" && (
            <TextInput
              label="Supabase Auth User UUID *"
              required
              placeholder="Paste UUID from Supabase Dashboard -> Authentication -> Users"
              value={createForm.auth_user_id}
              error={createErrors.auth_user_id}
              onChange={(e) => {
                setCreateForm((p) => ({ ...p, auth_user_id: e.target.value }));
                setCreateErrors((err) => ({ ...err, auth_user_id: undefined }));
              }}
            />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Full Name *"
              required
              placeholder="e.g. Priya Sharma"
              value={createForm.full_name}
              error={createErrors.full_name}
              onChange={(e) => {
                setCreateForm((p) => ({ ...p, full_name: e.target.value }));
                setCreateErrors((err) => ({ ...err, full_name: undefined }));
              }}
            />
            <TextInput
              label="Email Address *"
              type="email"
              required
              placeholder="staff@nihao.in"
              value={createForm.email}
              error={createErrors.email}
              onChange={(e) => {
                setCreateForm((p) => ({ ...p, email: e.target.value }));
                setCreateErrors((err) => ({ ...err, email: undefined }));
              }}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Phone Number"
              placeholder="+91 98765 43210"
              value={createForm.phone}
              error={createErrors.phone}
              onChange={(e) => {
                setCreateForm((p) => ({ ...p, phone: e.target.value }));
                setCreateErrors((err) => ({ ...err, phone: undefined }));
              }}
            />
            <TextInput
              label="Department"
              list="staff-departments-list"
              placeholder="e.g. Warehouse & Inventory"
              value={createForm.department}
              onChange={(e) => setCreateForm((p) => ({ ...p, department: e.target.value }))}
            />
          </div>

          {createForm.mode !== "link_uuid" && (
            <PasswordInput
              label="Temporary Password (min 8 chars) *"
              required
              placeholder="Assign an initial password for immediate login"
              hint="Account is verified upon creation so staff can sign in immediately with Email + Password."
              value={createForm.password}
              error={createErrors.password}
              onChange={(e) => {
                setCreateForm((p) => ({ ...p, password: e.target.value }));
                setCreateErrors((err) => ({ ...err, password: undefined }));
              }}
            />
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <SelectInput
              label="Assigned Role *"
              required
              value={createForm.role_id}
              error={createErrors.role_id}
              onChange={(e) => {
                setCreateForm((p) => ({ ...p, role_id: e.target.value }));
                setCreateErrors((err) => ({ ...err, role_id: undefined }));
              }}
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              label="Account Status"
              value={createForm.status}
              onChange={(e) => setCreateForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </SelectInput>
            <TextInput
              label="Joining Date"
              type="date"
              value={createForm.joined_at}
              onChange={(e) => setCreateForm((p) => ({ ...p, joined_at: e.target.value }))}
            />
          </div>

          <TextArea
            label="Assigned Responsibilities"
            rows={2}
            value={createForm.responsibilities}
            onChange={(e) => setCreateForm((p) => ({ ...p, responsibilities: e.target.value }))}
            placeholder="Shift, warehouse zone, or customer support scope..."
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              <UserCheck className="h-4 w-4" />
              Create Staff Account
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Staff Modal */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title={`Edit Staff — ${editTarget?.staff_code || ""}`}>
        {editTarget && (
          <form onSubmit={handleSaveEdit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                label="Full Name *"
                required
                value={editForm.full_name}
                error={editErrors.full_name}
                onChange={(e) => {
                  setEditForm((p) => ({ ...p, full_name: e.target.value }));
                  setEditErrors((err) => ({ ...err, full_name: undefined }));
                }}
              />
              <TextInput
                label="Department"
                list="staff-departments-list"
                placeholder="e.g. Order Fulfillment"
                value={editForm.department}
                onChange={(e) => setEditForm((p) => ({ ...p, department: e.target.value }))}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                label="Phone"
                value={editForm.phone}
                error={editErrors.phone}
                onChange={(e) => {
                  setEditForm((p) => ({ ...p, phone: e.target.value }));
                  setEditErrors((err) => ({ ...err, phone: undefined }));
                }}
              />
              <TextInput
                label="Joining Date"
                type="date"
                value={editForm.joined_at}
                onChange={(e) => setEditForm((p) => ({ ...p, joined_at: e.target.value }))}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectInput
                label="Assigned Role *"
                value={editForm.role_id}
                error={editErrors.role_id}
                onChange={(e) => {
                  setEditForm((p) => ({ ...p, role_id: e.target.value }));
                  setEditErrors((err) => ({ ...err, role_id: undefined }));
                }}
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </SelectInput>
              <SelectInput
                label="Account Status *"
                value={editForm.status}
                onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="inactive">Inactive</option>
              </SelectInput>
            </div>
            <TextArea
              label="Responsibilities"
              rows={2}
              value={editForm.responsibilities}
              onChange={(e) => setEditForm((p) => ({ ...p, responsibilities: e.target.value }))}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Individual Permission Overrides Modal */}
      <Modal
        open={!!overrideTarget}
        onClose={() => setOverrideTarget(null)}
        title={`Individual Permissions — ${overrideTarget?.full_name || ""}`}
        subtitle="Precedence Rule: Explicit REVOKE > Explicit GRANT > Assigned Role Permissions"
        maxWidth="max-w-4xl"
      >
        {overrideTarget && (
          <form onSubmit={handleSaveOverrides} className="space-y-4">
            <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3 text-xs">
              Role Template: <strong>{overrideTarget.role_name}</strong>. Set per-permission overrides below only where an individual differs from their role template.
            </div>
            <div className="max-h-[55vh] space-y-4 overflow-y-auto pr-1">
              {Object.entries(permissionsByModule).map(([mod, list]) => (
                <div key={mod} className="border border-[var(--border-line)] p-4">
                  <p className="editorial-label mb-3">{STAFF_MODULE_LABELS[mod] || mod}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {list.map((p) => {
                      const roleHas = (overrideTarget.staff_roles?.staff_role_permissions || []).some(
                        (rp) => rp.permission_code === p.code,
                      );
                      const ov = overrideMap[p.code] || "inherit";
                      return (
                        <div key={p.code} className="flex items-center justify-between gap-2 border border-[var(--border-line)] px-3 py-2 text-xs">
                          <div>
                            <p className="font-semibold">{p.label}</p>
                            <p className="text-[11px] text-[var(--text-muted)]">
                              Role: {roleHas ? "Granted" : "Not Granted"}
                            </p>
                          </div>
                          <select
                            className="h-8 border border-[var(--border-line)] bg-[var(--bg-surface)] px-2 text-xs"
                            value={ov}
                            onChange={(e) =>
                              setOverrideMap((prev) => ({
                                ...prev,
                                [p.code]: e.target.value === "inherit" ? undefined : e.target.value,
                              }))
                            }
                          >
                            <option value="inherit">Inherit ({roleHas ? "Allow" : "Deny"})</option>
                            <option value="grant">Force GRANT</option>
                            <option value="revoke">Force REVOKE</option>
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setOverrideTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Save Permission Overrides
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Staff Profile & Performance Detail Modal */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail?.profile?.full_name ? `${detail.profile.full_name} (${detail.profile.staff_code})` : "Staff Profile"}
        maxWidth="max-w-4xl"
      >
        {detailLoading ? (
          <StatePanel kind="loading" title="Loading staff profile & performance..." />
        ) : detail?.profile ? (
          <div className="space-y-5 text-xs">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="border border-[var(--border-line)] p-4 space-y-1">
                <p className="editorial-label text-[var(--text-muted)]">Account Details</p>
                <p className="pt-1"><strong>Role:</strong> {detail.profile.staff_roles?.name}</p>
                <p><strong>Department:</strong> {detail.profile.department || "—"}</p>
                <p><strong>Status:</strong> <Badge variant={statusToBadgeVariant(detail.profile.status)}>{detail.profile.status}</Badge></p>
                <p><strong>Email:</strong> {detail.profile.email}</p>
                <p><strong>Phone:</strong> {detail.profile.phone || "—"}</p>
                <p><strong>Joined:</strong> {formatDate(detail.profile.joined_at)}</p>
                <p><strong>Last Login:</strong> {formatDateTime(detail.profile.last_login_at)}</p>
                <p><strong>Responsibilities:</strong> {detail.profile.responsibilities || "—"}</p>
              </div>
              <div className="border border-[var(--border-line)] p-4 space-y-1">
                <p className="editorial-label text-[var(--text-muted)]">Recorded Performance Indicators</p>
                <p className="pt-1"><strong>Tasks Completed / Assigned:</strong> {detail.performance.tasksCompleted} / {detail.performance.tasksAssigned}</p>
                <p><strong>Pending / Overdue Tasks:</strong> {detail.performance.tasksPending} ({detail.performance.tasksOverdue} overdue)</p>
                <p><strong>Avg Task Completion Time:</strong> {detail.performance.avgCompletionHours != null ? `${detail.performance.avgCompletionHours} hrs` : "—"}</p>
                <p><strong>Orders Events:</strong> {detail.performance.ordersProcessed}</p>
                <p><strong>Inventory Events:</strong> {detail.performance.inventoryUpdates}</p>
                <p><strong>Support Events:</strong> {detail.performance.supportHandled}</p>
                <p><strong>Delivery Events:</strong> {detail.performance.deliveryUpdates}</p>
              </div>
            </div>

            <div className="border border-[var(--border-line)] p-4">
              <p className="editorial-label text-[var(--text-muted)]">
                Resolved Effective Permissions ({detail.effectivePermissions.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {detail.effectivePermissions.map((code) => (
                  <Badge key={code} variant="neutral">
                    {code}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="border border-[var(--border-line)] p-4">
              <p className="editorial-label mb-2 text-[var(--text-muted)]">Recent Activity History</p>
              {(detail.activityLogs || []).slice(0, 8).map((l) => (
                <div key={l.id} className="flex justify-between border-b border-[var(--border-line)] py-1.5 last:border-b-0">
                  <span>
                    <strong>{l.module}</strong> · {l.action}
                  </span>
                  <span className="text-[var(--text-muted)]">{formatDateTime(l.created_at)}</span>
                </div>
              ))}
              {(detail.activityLogs || []).length === 0 && (
                <p className="text-[var(--text-muted)]">No staff activity recorded yet.</p>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Reset Staff Password Modal */}
      <Modal
        open={!!resetTarget}
        onClose={() => {
          setResetTarget(null);
          setResetPasswordVal("");
        }}
        title={`Reset Staff Access — ${resetTarget?.full_name || ""}`}
      >
        {resetTarget && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <p className="text-xs text-[var(--text-muted)]">
              Enter a new temporary password (minimum 8 characters) to update it directly, or leave blank to send a password reset email to <strong>{resetTarget.email}</strong>.
            </p>
            <PasswordInput
              label="Optional New Temporary Password (min 8 chars)"
              value={resetPasswordVal}
              onChange={(e) => setResetPasswordVal(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setResetTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {resetPasswordVal.trim() ? "Set Password Directly" : "Send Reset Email"}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirmState}
        onClose={() => setConfirmState(null)}
        onConfirm={confirmState?.onConfirm}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        danger={confirmState?.danger}
        loading={saving}
      />

      {/* Create / Edit Role Modal */}
      <Modal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title={roleForm.id ? `Edit Role — ${roleForm.name}` : "Create Custom Staff Role"}
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSaveRole} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Role Name *"
              required
              value={roleForm.name}
              onChange={(e) => setRoleForm((p) => ({ ...p, name: e.target.value }))}
            />
            <div className="flex items-end pb-1">
              <CheckboxInput
                label="Role is Active"
                checked={roleForm.is_active}
                onChange={(e) => setRoleForm((p) => ({ ...p, is_active: e.target.checked }))}
              />
            </div>
          </div>
          <TextInput
            label="Role Description"
            value={roleForm.description}
            onChange={(e) => setRoleForm((p) => ({ ...p, description: e.target.value }))}
          />

          <div className="max-h-[45vh] space-y-3 overflow-y-auto pr-1">
            {Object.entries(permissionsByModule).map(([mod, list]) => (
              <div key={mod} className="border border-[var(--border-line)] p-3">
                <p className="editorial-label mb-2">{STAFF_MODULE_LABELS[mod] || mod}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {list.map((p) => (
                    <CheckboxInput
                      key={p.code}
                      label={p.label}
                      description={p.code}
                      checked={roleForm.permission_codes.includes(p.code)}
                      onChange={(e) =>
                        setRoleForm((prev) => ({
                          ...prev,
                          permission_codes: e.target.checked
                            ? [...prev.permission_codes, p.code]
                            : prev.permission_codes.filter((c) => c !== p.code),
                        }))
                      }
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setRoleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Role & Permissions
            </Button>
          </div>
        </form>
      </Modal>

      {/* Inspect Log Modal */}
      <Modal
        open={!!inspectLog}
        onClose={() => setInspectLog(null)}
        title={`Activity Detail — ${inspectLog?.action || ""}`}
      >
        {inspectLog && (
          <div className="space-y-3 text-xs">
            <p><strong>Staff:</strong> {inspectLog.staff_name} ({inspectLog.staff_email})</p>
            <p><strong>Module / Time:</strong> {inspectLog.module} · {formatDateTime(inspectLog.created_at)}</p>
            <pre className="overflow-x-auto border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3">
              {JSON.stringify(
                {
                  previous_value: inspectLog.previous_value,
                  new_value: inspectLog.new_value,
                  context: inspectLog.context,
                },
                null,
                2,
              )}
            </pre>
          </div>
        )}
      </Modal>
    </div>
  );
}
