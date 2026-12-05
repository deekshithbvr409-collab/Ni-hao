import { useCallback, useEffect, useState } from "react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { TextInput } from "@/components/forms/FormField";
import { useAuth } from "@/features/authentication/AuthContext";
import { STORAGE_BUCKETS, uploadImageToBucket } from "@/lib/supabase/storage";
import { formatDate, formatDateTime } from "@/lib/utilities/format";
import { updateStaffPassword } from "@/services/staffAuthService";
import {
  listMyStaffActivityLogs,
  listTasks,
  updateMyStaffProfile,
} from "@/services/staffOperationsService";

export function StaffProfilePage() {
  const { user, staffProfile, staffRole, staffPermissions, refreshAdmin } = useAuth();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarPath, setAvatarPath] = useState("");
  const [uploading, setUploading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  const [activities, setActivities] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!staffProfile) return;
    setFullName(staffProfile.full_name || "");
    setPhone(staffProfile.phone || "");
    setAvatarUrl(staffProfile.avatar_url || "");
    setAvatarPath(staffProfile.avatar_storage_path || "");
  }, [staffProfile]);

  const loadHistory = useCallback(async () => {
    if (!staffProfile?.id) return;
    try {
      const [logsRes, taskRes] = await Promise.all([
        listMyStaffActivityLogs(staffProfile.id, 30),
        listTasks({ assignedTo: staffProfile.id }),
      ]);
      setActivities(logsRes);
      setTasks(taskRes.items || []);
    } catch {
      // Non-blocking history read
    }
  }, [staffProfile?.id]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded = await uploadImageToBucket(STORAGE_BUCKETS.STAFF_AVATARS, user.id, file);
      setAvatarUrl(uploaded.publicUrl);
      setAvatarPath(uploaded.storagePath);
      await updateMyStaffProfile(user.id, {
        full_name: fullName || staffProfile.full_name,
        phone,
        avatar_url: uploaded.publicUrl,
        avatar_storage_path: uploaded.storagePath,
      });
      await refreshAdmin();
      setFeedback("Profile photo uploaded.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user?.id) return;
    setSavingProfile(true);
    setError(null);
    try {
      await updateMyStaffProfile(user.id, {
        full_name: fullName,
        phone,
        avatar_url: avatarUrl,
        avatar_storage_path: avatarPath,
      });
      await refreshAdmin();
      setFeedback("Personal profile information saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSavingPw(true);
    try {
      await updateStaffPassword(newPassword);
      setNewPassword("");
      setConfirmPassword("");
      setFeedback("Your password has been updated securely.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  if (!staffProfile) {
    return <StatePanel kind="loading" title="Loading Staff Profile..." />;
  }

  return (
    <div className="space-y-6">
      {error && <StatePanel kind="error" title="Profile Error" description={error} />}
      {feedback && (
        <div className="border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editable Personal Details */}
        <form onSubmit={handleSaveProfile} className="space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
          <p className="editorial-label text-[var(--text-muted)]">Personal Information</p>

          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <img src={avatarUrl} alt={staffProfile.full_name} className="h-16 w-16 border border-[var(--border-line)] object-cover" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center border border-[var(--border-line)] bg-[var(--bg-subtle)] text-xl font-bold">
                {(staffProfile.full_name || "S")[0].toUpperCase()}
              </div>
            )}
            <div className="text-xs">
              <label className="inline-block cursor-pointer border border-[var(--border-line)] px-3 py-1.5 font-semibold hover:bg-[var(--bg-subtle)]">
                {uploading ? "Uploading..." : "Upload Profile Photo"}
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploading} />
              </label>
              <p className="mt-1 text-[var(--text-muted)]">JPEG, PNG, WebP, or AVIF (max 2 MB)</p>
            </div>
          </div>

          <TextInput label="Staff ID" value={staffProfile.staff_code} disabled />
          <TextInput label="Email" value={staffProfile.email} disabled />
          <TextInput label="Full Name *" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <TextInput label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />

          <Button type="submit" loading={savingProfile}>
            Save Personal Details
          </Button>
        </form>

        {/* Role & Security Read-Only + Password Update */}
        <div className="space-y-6">
          <div className="space-y-2 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 text-xs">
            <p className="editorial-label text-[var(--text-muted)]">Role & Account Governance (Admin Controlled)</p>
            <p className="pt-1">
              <strong>Assigned Role:</strong> <Badge variant="dark">{staffRole?.name || "—"}</Badge>
            </p>
            <p>
              <strong>Status:</strong> <Badge variant={statusToBadgeVariant(staffProfile.status)}>{staffProfile.status}</Badge>
            </p>
            <p><strong>Joined Date:</strong> {formatDate(staffProfile.joined_at)}</p>
            <p><strong>Last Login:</strong> {formatDateTime(staffProfile.last_login_at)}</p>
            <p><strong>Responsibilities:</strong> {staffProfile.responsibilities || "—"}</p>
            <p className="pt-2 text-[11px] text-[var(--text-muted)]">
              Role, status, and permission modifications are restricted to administrators at the database trigger & RLS level.
            </p>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
            <p className="editorial-label text-[var(--text-muted)]">Change Password</p>
            <TextInput label="New Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            <TextInput label="Confirm New Password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
            <Button type="submit" loading={savingPw}>
              Update Password
            </Button>
          </form>
        </div>
      </div>

      {/* Assigned Permissions */}
      <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
        <p className="editorial-label mb-3 text-[var(--text-muted)]">
          Effective Active Permissions ({staffPermissions.length})
        </p>
        <div className="flex flex-wrap gap-1.5">
          {staffPermissions.map((code) => (
            <Badge key={code} variant="neutral">
              {code}
            </Badge>
          ))}
        </div>
      </div>

      {/* Recent Activities + Task History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 text-xs">
          <p className="editorial-label mb-3 text-[var(--text-muted)]">Recent Work History</p>
          {activities.slice(0, 10).map((a) => (
            <div key={a.id} className="flex justify-between border-b border-[var(--border-line)] py-2 last:border-b-0">
              <span><strong>{a.module}</strong> · {a.action}</span>
              <span className="text-[var(--text-muted)]">{formatDateTime(a.created_at)}</span>
            </div>
          ))}
          {activities.length === 0 && <p className="text-[var(--text-muted)]">No activities logged yet.</p>}
        </div>

        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 text-xs">
          <p className="editorial-label mb-3 text-[var(--text-muted)]">Assigned Task History</p>
          {tasks.slice(0, 10).map((t) => (
            <div key={t.id} className="flex justify-between border-b border-[var(--border-line)] py-2 last:border-b-0">
              <span>{t.task_code} · {t.title}</span>
              <Badge variant={statusToBadgeVariant(t.status)}>{t.status.replace(/_/g, " ")}</Badge>
            </div>
          ))}
          {tasks.length === 0 && <p className="text-[var(--text-muted)]">No tasks assigned yet.</p>}
        </div>
      </div>
    </div>
  );
}
