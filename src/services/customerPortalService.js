import { getSupabaseClient } from "@/lib/supabase/client";
import { isSchemaCacheError } from "@/lib/supabase/schemaHelpers";
import { getPrimaryProductImageUrl } from "@/lib/utilities/productImages";

/**
 * Persistent Customer Cart, Order Tracking, Self-Cancellation, Notifications & Support Service.
 * All DB writes are strictly scoped by Supabase RLS / SECURITY DEFINER RPCs to active Customer accounts only.
 */

// ----------------------------------------------------------------------------
// 01. PERSISTENT DATABASE CART
// ----------------------------------------------------------------------------
async function getOrCreateCustomerCartId(client, customerId) {
  const { data: existing, error: selErr } = await client
    .from("customer_carts")
    .select("id")
    .eq("customer_id", customerId)
    .maybeSingle();

  if (selErr) {
    if (isSchemaCacheError(selErr)) return null;
    throw new Error(selErr.message);
  }
  if (existing?.id) return existing.id;

  const { data: created, error: insErr } = await client
    .from("customer_carts")
    .insert({ customer_id: customerId })
    .select("id")
    .single();
  if (insErr) throw new Error(insErr.message);
  return created.id;
}

function mapCartRow(row) {
  const variant = row.product_variants;
  const product = variant?.products;
  if (!variant || !product) return null;

  const activeAvailable = Number(
    variant.inventory_levels?.available_stock ??
      variant.inventory_levels?.current_stock ??
      0,
  );
  const isAvailable = product.status === "active" && variant.status === "active" && activeAvailable > 0;

  return {
    cart_item_id: row.id,
    product_id: product.id,
    variant_id: variant.id,
    slug: product.slug,
    name: product.name,
    sku: variant.sku || product.sku,
    variant_name: variant.variant_name || product.pack_size || "Standard Pack",
    country_of_origin: product.country_of_origin || "",
    country_code: product.country_code || "",
    packaging_type: product.packaging_type || "",
    mrp_inr: Number(variant.mrp_inr ?? product.mrp_inr ?? 0),
    selling_price_inr: Number(variant.selling_price_inr ?? product.selling_price_inr ?? 0),
    tax_rate_percent: Number(product.tax_rates?.total_rate_percent ?? 0),
    image_url: getPrimaryProductImageUrl(product),
    quantity: Number(row.quantity || 1),
    available_stock: activeAvailable,
    is_available: isAvailable,
  };
}

export async function loadCustomerDbCart(customerId) {
  if (!customerId) return { items: [], tableReady: true };
  const client = getSupabaseClient();
  const cartId = await getOrCreateCustomerCartId(client, customerId);
  if (!cartId) return { items: [], tableReady: false };

  const { data, error } = await client
    .from("customer_cart_items")
    .select(
      `
      id, variant_id, quantity,
      product_variants (
        id, sku, variant_name, pack_size, mrp_inr, selling_price_inr, status,
        inventory_levels(current_stock, reserved_stock, available_stock),
        products (
          id, name, slug, sku, status, country_of_origin, country_code, packaging_type, pack_size, mrp_inr, selling_price_inr,
          tax_rates(total_rate_percent),
          product_images(public_url, is_primary, display_order)
        )
      )
    `,
    )
    .eq("cart_id", cartId)
    .order("created_at", { ascending: true });

  if (error) {
    if (isSchemaCacheError(error)) return { items: [], tableReady: false };
    throw new Error(error.message);
  }

  return {
    items: (data || []).map(mapCartRow).filter(Boolean),
    tableReady: true,
  };
}

export async function upsertCustomerDbCartItem(customerId, variantId, quantity) {
  const client = getSupabaseClient();
  const cartId = await getOrCreateCustomerCartId(client, customerId);
  if (!cartId) return null;

  const cleanQty = Math.max(1, Number(quantity) || 1);
  const { error } = await client.from("customer_cart_items").upsert(
    {
      cart_id: cartId,
      variant_id: variantId,
      quantity: cleanQty,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "cart_id,variant_id" },
  );
  if (error) throw new Error(error.message);
  return true;
}

export async function removeCustomerDbCartItem(customerId, variantId) {
  const client = getSupabaseClient();
  const cartId = await getOrCreateCustomerCartId(client, customerId);
  if (!cartId) return;
  const { error } = await client
    .from("customer_cart_items")
    .delete()
    .eq("cart_id", cartId)
    .eq("variant_id", variantId);
  if (error) throw new Error(error.message);
}

export async function clearCustomerDbCart(customerId) {
  const client = getSupabaseClient();
  const cartId = await getOrCreateCustomerCartId(client, customerId);
  if (!cartId) return;
  const { error } = await client.from("customer_cart_items").delete().eq("cart_id", cartId);
  if (error) throw new Error(error.message);
}

export async function validatePromoCodeForSubtotal(promoCode, subtotalInr) {
  const clean = String(promoCode || "").trim();
  if (!clean) throw new Error("Enter a promo code to apply.");

  const client = getSupabaseClient();
  const nowIso = new Date().toISOString();
  const { data, error } = await client
    .from("promotions")
    .select("*")
    .eq("status", "active")
    .lte("starts_at", nowIso)
    .gte("ends_at", nowIso);

  if (error) throw new Error(error.message);

  const match = (data || []).find(
    (p) =>
      String(p.promo_code || "").trim().toLowerCase() === clean.toLowerCase() ||
      String(p.name || "").trim().toLowerCase() === clean.toLowerCase(),
  );

  if (!match) {
    throw new Error(`Promo code "${clean}" is invalid or expired.`);
  }

  const minPurchase = Number(match.min_purchase_inr || 0);
  if (subtotalInr < minPurchase) {
    throw new Error(`Minimum subtotal of ₹${minPurchase} is required for "${match.name}".`);
  }

  const discountAmount =
    match.discount_type === "percentage"
      ? Math.min(subtotalInr, Number(((subtotalInr * Number(match.discount_value || 0)) / 100).toFixed(2)))
      : Math.min(subtotalInr, Number(Number(match.discount_value || 0).toFixed(2)));

  return {
    code: match.promo_code || match.name,
    name: match.name,
    discountAmount,
  };
}

// ----------------------------------------------------------------------------
// 02. CUSTOMER ORDERS, TRACKING, CANCELLATION & INVOICES
// ----------------------------------------------------------------------------
export async function fetchCustomerOrdersDetailed() {
  const client = getSupabaseClient();
  const { data: orders, error } = await client
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  if (!orders?.length) return [];

  const orderIds = orders.map((o) => o.id);
  const [histRes, shipRes, invRes, payRes] = await Promise.all([
    client
      .from("order_status_history")
      .select("*")
      .in("order_id", orderIds)
      .order("created_at", { ascending: true }),
    client.from("shipments").select("*, shipment_events(*)").in("order_id", orderIds),
    client.from("invoices").select("*").in("order_id", orderIds),
    client.from("payment_records").select("*").in("order_id", orderIds),
  ]);

  const byId = (list, key = "order_id", single = false) => {
    const map = new Map();
    for (const row of list || []) {
      if (single) {
        map.set(row[key], row);
      } else {
        const arr = map.get(row[key]) || [];
        arr.push(row);
        map.set(row[key], arr);
      }
    }
    return map;
  };

  const histMap = byId(histRes.data);
  const shipMap = byId(shipRes.data, "order_id", true);
  const invMap = byId(invRes.data, "order_id", true);
  const payMap = byId(payRes.data);

  return orders.map((o) => ({
    ...o,
    status_history: histMap.get(o.id) || [],
    shipment: shipMap.get(o.id) || null,
    invoice: invMap.get(o.id) || null,
    payments: payMap.get(o.id) || [],
  }));
}

export async function cancelCustomerOrder(orderId, reason) {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc("customer_cancel_order", {
    p_order_id: orderId,
    p_reason: reason,
  });
  if (error) {
    if (isSchemaCacheError(error)) {
      throw new Error("Order cancellation RPC requires running Migration 011 in Supabase SQL Editor.");
    }
    throw new Error(error.message);
  }
  return data;
}

// ----------------------------------------------------------------------------
// 03. CUSTOMER NOTIFICATIONS
// ----------------------------------------------------------------------------
export async function listCustomerNotifications(limit = 40) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("customer_notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) {
    if (isSchemaCacheError(error)) return [];
    throw new Error(error.message);
  }
  return data || [];
}

export async function markCustomerNotificationRead(id) {
  const client = getSupabaseClient();
  const { error } = await client
    .from("customer_notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function markAllCustomerNotificationsRead(customerId) {
  if (!customerId) return;
  const client = getSupabaseClient();
  const { error } = await client
    .from("customer_notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("customer_id", customerId)
    .eq("is_read", false);
  if (error) throw new Error(error.message);
}

// ----------------------------------------------------------------------------
// 04. CUSTOMER SUPPORT TICKETS (REUSES support_tickets + support_ticket_messages)
// ----------------------------------------------------------------------------
export async function listCustomerSupportTickets() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("support_tickets")
    .select("*, orders(id, order_number)")
    .order("created_at", { ascending: false });
  if (error) {
    if (isSchemaCacheError(error)) return { items: [], migrationRequired: true };
    throw new Error(error.message);
  }
  return { items: data || [], migrationRequired: false };
}

export async function createCustomerSupportTicket({
  customerId,
  customerName,
  orderId = null,
  subject,
  category = "order_issue",
  message,
}) {
  const client = getSupabaseClient();
  const cleanSub = String(subject || "").trim();
  const cleanMsg = String(message || "").trim();
  if (!cleanSub || !cleanMsg) {
    throw new Error("Subject and message details are required.");
  }

  const ticketNumber = `NH-SUP-${Date.now().toString().slice(-6)}`;
  const { data: ticket, error } = await client
    .from("support_tickets")
    .insert({
      ticket_number: ticketNumber,
      customer_id: customerId,
      order_id: orderId || null,
      subject: cleanSub,
      category,
      priority: "medium",
      status: "open",
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  const { error: msgErr } = await client.from("support_ticket_messages").insert({
    ticket_id: ticket.id,
    sender_type: "customer",
    sender_name: customerName || "Customer",
    message: cleanMsg,
    is_internal: false,
  });
  if (msgErr) throw new Error(msgErr.message);

  return ticket;
}

export async function listCustomerTicketMessages(ticketId) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("support_ticket_messages")
    .select("*")
    .eq("ticket_id", ticketId)
    .eq("is_internal", false)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function replyCustomerSupportTicket({ ticketId, customerName, message }) {
  const client = getSupabaseClient();
  const cleanMsg = String(message || "").trim();
  if (!cleanMsg) throw new Error("Reply message cannot be empty.");

  const { data: authData } = await client.auth.getUser();
  const { error } = await client.from("support_ticket_messages").insert({
    ticket_id: ticketId,
    sender_id: authData?.user?.id || null,
    sender_type: "customer",
    sender_name: customerName || "Customer",
    message: cleanMsg,
    is_internal: false,
  });
  if (error) throw new Error(error.message);
}
