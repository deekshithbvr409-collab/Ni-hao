import { getSupabaseClient } from "@/lib/supabase/client";

export async function logActivity(action, entityType, entityId = null, metadata = {}) {
  const client = getSupabaseClient();
  const { error } = await client.rpc("log_admin_activity", {
    p_action: action,
    p_entity_type: entityType,
    p_entity_id: entityId ? String(entityId) : null,
    p_metadata: metadata,
  });
  if (error) {
    throw new Error(error.message || "Failed to record activity log.");
  }
}

export async function listActivityLogs({ search = "", entityType = "", page = 1, pageSize = 25 } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("activity_logs")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (entityType) {
    query = query.eq("entity_type", entityType);
  }
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`action.ilike.${term},actor_email.ilike.${term},entity_type.ilike.${term}`);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, count, error } = await query.range(from, to);
  if (error) throw new Error(error.message);
  return { items: data || [], total: count || 0 };
}
