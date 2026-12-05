import { getSupabaseClient } from "@/lib/supabase/client";
import { logActivity } from "@/services/activityService";

export async function listCustomers({ search = "", status = "" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("customer_profiles")
    .select(
      `
      *,
      orders(id, total_amount_inr, order_status, created_at)
    `,
    )
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`full_name.ilike.${term},email.ilike.${term},phone.ilike.${term}`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  return (data || []).map((c) => {
    const validOrders = (c.orders || []).filter((o) => o.order_status !== "cancelled");
    const totalSpent = validOrders.reduce((s, o) => s + Number(o.total_amount_inr || 0), 0);
    return {
      ...c,
      order_count: (c.orders || []).length,
      total_spent_inr: totalSpent,
    };
  });
}

export async function getCustomerDetail(customerId) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("customer_profiles")
    .select(
      `
      *,
      customer_addresses(*),
      orders(id, order_number, order_status, payment_status, total_amount_inr, created_at)
    `,
    )
    .eq("id", customerId)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateCustomerStatus(customerId, status) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("customer_profiles")
    .update({ status })
    .eq("id", customerId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("customer.status_updated", "customer_profile", customerId, { status });
  return data;
}
