import { getSupabaseClient } from "@/lib/supabase/client";
import { logActivity } from "@/services/activityService";

export async function listBanners({ placement = "" } = {}) {
  const client = getSupabaseClient();
  let query = client
    .from("banners")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (placement) query = query.eq("placement", placement);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}

export async function createBanner(payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("banners")
    .insert({
      title: payload.title.trim(),
      subtitle: payload.subtitle?.trim() || null,
      description: payload.description?.trim() || null,
      placement: payload.placement || "hero",
      cta_text: payload.cta_text?.trim() || null,
      destination_path: payload.destination_path?.trim() || null,
      desktop_image_url: payload.desktop_image_url.trim(),
      desktop_storage_path: payload.desktop_storage_path || null,
      mobile_image_url: payload.mobile_image_url?.trim() || null,
      mobile_storage_path: payload.mobile_storage_path || null,
      display_order: Number(payload.display_order || 0),
      starts_at: payload.starts_at ? new Date(payload.starts_at).toISOString() : null,
      ends_at: payload.ends_at ? new Date(payload.ends_at).toISOString() : null,
      is_active: Boolean(payload.is_active),
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("banner.created", "banner", data.id, { title: data.title });
  return data;
}

export async function updateBanner(id, payload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("banners")
    .update({
      title: payload.title.trim(),
      subtitle: payload.subtitle?.trim() || null,
      description: payload.description?.trim() || null,
      placement: payload.placement || "hero",
      cta_text: payload.cta_text?.trim() || null,
      destination_path: payload.destination_path?.trim() || null,
      desktop_image_url: payload.desktop_image_url.trim(),
      desktop_storage_path: payload.desktop_storage_path || null,
      mobile_image_url: payload.mobile_image_url?.trim() || null,
      mobile_storage_path: payload.mobile_storage_path || null,
      display_order: Number(payload.display_order || 0),
      starts_at: payload.starts_at ? new Date(payload.starts_at).toISOString() : null,
      ends_at: payload.ends_at ? new Date(payload.ends_at).toISOString() : null,
      is_active: Boolean(payload.is_active),
    })
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  await logActivity("banner.updated", "banner", id, { title: data.title });
  return data;
}

export async function deleteBanner(id) {
  const client = getSupabaseClient();
  const { error } = await client.from("banners").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity("banner.deleted", "banner", id);
}
