import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";
import { logActivity } from "@/services/activityService";

export const DEFAULT_OPERATIONAL_CONFIG = {
  orders: {
    allow_guest_checkout: true,
    require_cancel_reason: true,
    return_window_days: 7,
  },
  inventory: {
    default_low_stock_threshold: 10,
    expiry_alert_days: 30,
    auto_deduct_on_order: true,
  },
  notifications: {
    low_stock_alerts: true,
    out_of_stock_alerts: true,
    new_order_alerts: true,
  },
  payments: {
    allow_cod: true,
    allow_upi_card: true,
    cod_max_order_inr: 5000,
    razorpay_enabled: false,
    razorpay_mode: "test",
    razorpay_key_id: "",
    webhook_configured: false,
  },
  shipping: {
    default_courier_provider: "Delhivery",
    packaging_handling_note: "Commercially sealed & shelf-stable packaged snack box.",
  },
  invoice: {
    invoice_prefix: "NH-INV",
    footer_note: "Thank you for shopping international shelf-stable snacks with Ni Hao.",
  },
};

export async function getWebsiteSettings() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("website_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateWebsiteSettings(payload, actorId) {
  const client = getSupabaseClient();
  const baseRow = {
    id: 1,
    brand_name: payload.brand_name.trim(),
    tagline: payload.tagline?.trim() || "",
    logo_url: payload.logo_url?.trim() || null,
    logo_storage_path: payload.logo_storage_path || null,
    support_email: payload.support_email?.trim() || null,
    support_phone: payload.support_phone?.trim() || null,
    business_address: payload.business_address?.trim() || null,
    business_city: payload.business_city?.trim() || null,
    business_state: payload.business_state?.trim() || null,
    business_pincode: payload.business_pincode?.trim() || null,
    currency_code: payload.currency_code || "INR",
    language_code: payload.language_code || "en",
    is_gst_registered: Boolean(payload.is_gst_registered),
    gstin: payload.is_gst_registered ? payload.gstin?.trim().toUpperCase() || null : null,
    legal_business_name: payload.legal_business_name?.trim() || null,
    fssai_license: payload.fssai_license?.trim() || null,
    default_shipping_charge_inr: Number(payload.default_shipping_charge_inr || 0),
    default_free_shipping_threshold_inr:
      payload.default_free_shipping_threshold_inr !== "" &&
      payload.default_free_shipping_threshold_inr != null
        ? Number(payload.default_free_shipping_threshold_inr)
        : null,
    default_theme: payload.default_theme || "system",
    announcement_text: payload.announcement_text?.trim() || null,
    updated_by: actorId || null,
  };

  const normalizedOps = payload.operational_config
    ? {
        ...payload.operational_config,
        payment_razorpay_configured: Boolean(
          payload.operational_config?.payments?.razorpay_enabled,
        ),
        payment_cod_enabled: payload.operational_config?.payments?.allow_cod !== false,
      }
    : undefined;

  const fullRow = {
    ...baseRow,
    is_gst_inclusive: Boolean(payload.is_gst_inclusive),
    ...(normalizedOps ? { operational_config: normalizedOps } : {}),
  };

  let { data, error } = await client.from("website_settings").upsert(fullRow).select().single();
  if (error && isSchemaCacheError(error)) {
    ({ data, error } = await client.from("website_settings").upsert(baseRow).select().single());
  }
  if (error) throw new Error(error.message);
  await logActivity("settings.updated", "website_settings", "1", {
    brand_name: data.brand_name,
    is_gst_registered: data.is_gst_registered,
  });
  return data;
}
