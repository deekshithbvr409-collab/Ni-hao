import { getSupabaseClient } from "@/lib/supabase/client";

function bucketKey(isoDate, granularity) {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "Unknown";
  if (granularity === "yearly") return String(d.getUTCFullYear());
  if (granularity === "monthly") return isoDate.slice(0, 7);
  if (granularity === "weekly") {
    const day = d.getUTCDay();
    const diff = d.getUTCDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), diff));
    return monday.toISOString().slice(0, 10);
  }
  return isoDate.slice(0, 10);
}

export async function getDashboardMetrics({ days = 30, granularity = "daily" } = {}) {
  const client = getSupabaseClient();
  const sinceIso = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const [
    ordersRes,
    customersCountRes,
    recentCustomersRes,
    productsRes,
    inventoryRes,
    recentOrdersRes,
    recentMovementsRes,
    orderItemsRes,
    recentPaymentsRes,
  ] = await Promise.all([
    client
      .from("orders")
      .select("id, order_status, payment_status, total_amount_inr, created_at")
      .gte("created_at", sinceIso),
    client.from("customer_profiles").select("id", { count: "exact", head: true }),
    client
      .from("customer_profiles")
      .select("id, full_name, email, phone, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    client
      .from("products")
      .select("id, status, category_id, categories:categories!products_category_id_fkey(id, name)"),
    client
      .from("inventory_levels")
      .select("id, variant_id, current_stock, available_stock, low_stock_threshold, product_variants(sku, variant_name, products(name))"),
    client
      .from("orders")
      .select("id, order_number, customer_name_snapshot, order_status, payment_status, total_amount_inr, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
    client
      .from("inventory_movements")
      .select("id, movement_type, quantity_change, previous_quantity, resulting_quantity, reason, created_at, product_variants(sku, variant_name)")
      .order("created_at", { ascending: false })
      .limit(8),
    client
      .from("order_items")
      .select("order_id, product_id, product_name_snapshot, quantity, line_total_inr, created_at")
      .gte("created_at", sinceIso),
    client
      .from("payment_records")
      .select("id, order_id, payment_method, payment_status, amount_inr, gateway_name, gateway_payment_id, created_at, orders(order_number, customer_name_snapshot)")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const errors = [
    ordersRes.error,
    customersCountRes.error,
    recentCustomersRes.error,
    productsRes.error,
    inventoryRes.error,
    recentOrdersRes.error,
    recentMovementsRes.error,
    orderItemsRes.error,
    recentPaymentsRes.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    throw new Error(errors[0].message);
  }

  const orders = ordersRes.data || [];
  const products = productsRes.data || [];
  const inventory = inventoryRes.data || [];
  const orderItems = orderItemsRes.data || [];

  const totalOrders = orders.length;
  const nonCancelledOrders = orders.filter((o) => o.order_status !== "cancelled");
  const salesRevenue = nonCancelledOrders.reduce(
    (sum, o) => sum + Number(o.total_amount_inr || 0),
    0,
  );
  const averageOrderValue =
    nonCancelledOrders.length > 0 ? salesRevenue / nonCancelledOrders.length : 0;

  const statusDistribution = orders.reduce((acc, o) => {
    acc[o.order_status] = (acc[o.order_status] || 0) + 1;
    return acc;
  }, {});

  const pendingOrders = statusDistribution.pending || 0;
  const processingOrders =
    (statusDistribution.confirmed || 0) +
    (statusDistribution.processing || 0) +
    (statusDistribution.packed || 0);
  const completedOrders = statusDistribution.delivered || 0;
  const cancelledOrders = statusDistribution.cancelled || 0;

  // Group revenue & order counts by chosen granularity (daily / weekly / monthly / yearly)
  const trendMap = new Map();
  for (const o of orders) {
    if (o.order_status === "cancelled") continue;
    const key = bucketKey(o.created_at, granularity);
    const existing = trendMap.get(key) || { date: key, revenue: 0, orders: 0 };
    existing.revenue += Number(o.total_amount_inr || 0);
    existing.orders += 1;
    trendMap.set(key, existing);
  }
  const salesTrend = Array.from(trendMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  const productCategoryMap = new Map(
    products.map((p) => [p.id, p.categories?.name || "Uncategorized"]),
  );

  // Best-selling products & best-performing categories aggregated from actual order_items
  const cancelledOrderIds = new Set(
    orders.filter((o) => o.order_status === "cancelled").map((o) => o.id),
  );
  const productSalesMap = new Map();
  const categorySalesMap = new Map();

  for (const item of orderItems) {
    if (cancelledOrderIds.has(item.order_id)) continue;
    const qty = Number(item.quantity || 0);
    const rev = Number(item.line_total_inr || 0);

    const prevProd = productSalesMap.get(item.product_id) || {
      product_id: item.product_id,
      name: item.product_name_snapshot,
      units: 0,
      revenue: 0,
    };
    prevProd.units += qty;
    prevProd.revenue += rev;
    productSalesMap.set(item.product_id, prevProd);

    const catName = productCategoryMap.get(item.product_id) || "Uncategorized";
    const prevCat = categorySalesMap.get(catName) || {
      category: catName,
      units: 0,
      revenue: 0,
    };
    prevCat.units += qty;
    prevCat.revenue += rev;
    categorySalesMap.set(catName, prevCat);
  }

  const bestSellingProducts = Array.from(productSalesMap.values())
    .sort((a, b) => b.units - a.units)
    .slice(0, 6);

  const bestPerformingCategories = Array.from(categorySalesMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  const totalInventoryUnits = inventory.reduce((s, r) => s + Number(r.current_stock || 0), 0);
  const lowStockAlerts = inventory
    .filter((r) => Number(r.current_stock) <= Number(r.low_stock_threshold))
    .sort((a, b) => Number(a.current_stock) - Number(b.current_stock))
    .slice(0, 8)
    .map((r) => ({
      variant_id: r.variant_id,
      sku: r.product_variants?.sku || "—",
      product_name: r.product_variants?.products?.name || "Unknown",
      variant_name: r.product_variants?.variant_name || "",
      current_stock: r.current_stock,
      low_stock_threshold: r.low_stock_threshold,
    }));

  const outOfStockCount = inventory.filter((r) => Number(r.current_stock) <= 0).length;
  const lowStockCount = inventory.filter(
    (r) => Number(r.current_stock) > 0 && Number(r.current_stock) <= Number(r.low_stock_threshold),
  ).length;

  return {
    kpis: {
      totalOrders,
      pendingOrders,
      processingOrders,
      completedOrders,
      cancelledOrders,
      totalCustomers: customersCountRes.count || 0,
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.status === "active").length,
      totalInventoryUnits,
      lowStockCount,
      outOfStockCount,
      salesRevenue,
      averageOrderValue,
    },
    recentOrders: recentOrdersRes.data || [],
    recentCustomers: recentCustomersRes.data || [],
    recentMovements: recentMovementsRes.data || [],
    recentTransactions: recentPaymentsRes.data || [],
    lowStockAlerts,
    bestSellingProducts,
    bestPerformingCategories,
    statusDistribution,
    salesTrend,
    hasPredictiveHistory: salesTrend.length >= 14,
  };
}
