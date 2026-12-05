import { useCallback, useEffect, useState } from "react";
import { CheckCheck } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput } from "@/components/forms/FormField";
import { formatDateTime } from "@/lib/utilities/format";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/services/notificationService";

export function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listNotifications({ filter }));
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
    await markNotificationRead(id);
    await load();
  };

  const handleMarkAll = async () => {
    await markAllNotificationsRead();
    await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <SelectInput value={filter} onChange={(e) => setFilter(e.target.value)} className="w-44">
          <option value="all">All Notifications</option>
          <option value="unread">Unread Only</option>
        </SelectInput>
        <Button size="sm" variant="secondary" onClick={handleMarkAll}>
          <CheckCheck className="h-3.5 w-3.5" />
          Mark All Read
        </Button>
      </div>

      {error && (
        <div role="alert" className="border border-[var(--color-error)] p-3 text-xs text-[var(--color-error)]">
          {error}
        </div>
      )}

      {loading ? (
        <StatePanel kind="loading" title="Loading notifications..." />
      ) : items.length === 0 ? (
        <StatePanel
          kind="empty"
          title="No Notifications"
          description="Low-stock alerts, out-of-stock warnings, and order status updates appear here automatically."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`flex flex-wrap items-start justify-between gap-4 border p-4 ${
                n.is_read
                  ? "border-[var(--border-line)] bg-[var(--bg-surface)]"
                  : "border-[var(--border-strong)] bg-[var(--bg-subtle)]"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={statusToBadgeVariant(n.notification_type)}>
                    {n.notification_type}
                  </Badge>
                  {!n.is_read && <Badge variant="dark">Unread</Badge>}
                  <span className="text-xs text-[var(--text-muted)]">
                    {formatDateTime(n.created_at)}
                  </span>
                </div>
                <p className="text-sm font-bold">{n.title}</p>
                <p className="text-xs text-[var(--text-muted)]">{n.message}</p>
              </div>

              {!n.is_read && (
                <Button size="sm" variant="secondary" onClick={() => handleMarkRead(n.id)}>
                  Mark Read
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
