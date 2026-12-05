import { getSupabaseClient } from "@/lib/supabase/client";
import { logActivity } from "@/services/activityService";

export async function listCountries({ status = "" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("countries")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}

export async function upsertCountry(payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("countries")
    .upsert(
      {
        code: String(payload.code || "").trim().toUpperCase(),
        name: payload.name.trim(),
        slug: payload.slug.trim(),
        region: payload.region?.trim() || null,
        description: payload.description?.trim() || null,
        flag_code: payload.flag_code?.trim() || null,
        image_url: payload.image_url?.trim() || null,
        display_order: Number(payload.display_order || 0),
        status: payload.status || "active",
      },
      { onConflict: "code" },
    )
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("country.upserted", "country", data.code, { name: data.name });
  return data;
}
