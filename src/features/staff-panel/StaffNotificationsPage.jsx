import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCheck } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { formatDateTime } from "@/lib/utilities/format";
import {
  listStaffNotifications,
  markAllStaffNotificationsRead,
  markStaffNotificationRead,
} from "@/services/staffOperationsService";

export function StaffNotificationsPage() {
  const [filter, setFilter] = useState("all");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listStaffNotifications({ filter }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleMarkRead = async (id) => {
    try {
      await markStaffNotificationRead(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllStaffNotificationsRead();
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button size="sm" variant={filter === "all" ? "primary" : "secondary"} onClick={() => setFilter("all")}>
            All Notifications
          </Button>
          <Button size="sm" variant={filter === "unread" ? "primary" : "secondary"} onClick={() => setFilter("unread")}>
            Unread Only
          </Button>
        </div>
        <Button size="sm" variant="secondary" onClick={handleMarkAll}>
          <CheckCheck className="h-4 w-4" />
          Mark All Read
        </Button>
      </div>

      {error && <StatePanel kind="error" title="Notification Error" description={error} />}

      {loading ? (
        <StatePanel kind="loading" title="Loading notifications..." />
      ) : items.length === 0 ? (
        <StatePanel
          kind="empty"
          title="No notifications"
          description="Task assignments, stock alerts, permission changes, and announcements appear here."
        />
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <div
              key={n.id}
              className={`flex flex-wrap items-start justify-between gap-4 border border-[var(--border-line)] p-4 ${
                n.is_read ? "bg-[var(--bg-surface)]" : "bg-[var(--bg-subtle)]"
              }`}
            >
              <div className="space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={n.is_read ? "muted" : "warning"}>{n.category}</Badge>
                  <p className="font-bold">{n.title}</p>
                </div>
                <p className="text-[var(--text-primary)]">{n.message}</p>
                <p className="text-[var(--text-muted)]">{formatDateTime(n.created_at)}</p>
              </div>
              <div className="flex items-center gap-2">
                {n.link_path && (
                  <Link
                    to={n.link_path}
                    className="border border-[var(--border-line)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-surface)]"
                  >
                    Open
                  </Link>
                )}
                {!n.is_read && (
                  <Button size="sm" variant="secondary" onClick={() => handleMarkRead(n.id)}>
                    Mark Read
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
