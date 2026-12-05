import { getSupabaseClient } from "@/lib/supabase/client";

export async function listNotifications({ filter = "all" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("admin_notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (filter === "unread") query = query.eq("is_read", false);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}

export async function getUnreadNotificationCount() {
  const client = getSupabaseClient();
  const { count, error } = await client
    .from("admin_notifications")
    .select("id", { count: "exact", head: true })
    .eq("is_read", false);
  if (error) return 0;
  return count || 0;
}

export async function markNotificationRead(id) {
  const client = getSupabaseClient();
  const { error } = await client
    .from("admin_notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function markAllNotificationsRead() {
  const client = getSupabaseClient();
  const { error } = await client
    .from("admin_notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("is_read", false);
  if (error) throw new Error(error.message);
}
