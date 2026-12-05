import { getSupabaseClient } from "@/lib/supabase/client";

function toStartIso(days) {
  if (!days || days === "all") return null;
  const d = new Date();
  d.setDate(d.getDate() - Number(days));
  return d.toISOString();
}

export async function generateReportsSnapshot({ days = 30 } = {}) {
  const client = getSupabaseClient();
  const startIso = toStartIso(days);

  let ordersQ = client
    .from("orders")
    .select(
      "id, order_number, customer_id, customer_name_snapshot, customer_email_snapshot, order_status, payment_status, subtotal_inr, discount_amount_inr, shipping_charge_inr, tax_amount_inr, total_amount_inr, created_at",
    )
    .order("created_at", { ascending: false });
  if (startIso) ordersQ = ordersQ.gte("created_at", startIso);

  let itemsQ = client
    .from("order_items")
    .select("order_id, product_id, product_name_snapshot, sku_snapshot, quantity, line_total_inr, created_at");
  if (startIso) itemsQ = itemsQ.gte("created_at", startIso);

  const [
    ordersRes,
    orderItemsRes,
    productsRes,
    categoriesRes,
    variantsRes,
    movementsRes,
    customersRes,
  ] = await Promise.all([
    ordersQ,
    itemsQ,
    client.from("products").select("id, name, sku, status, category_id, selling_price_inr, country_of_origin"),
    client.from("categories").select("id, name, parent_id"),
    client
      .from("product_variants")
      .select(
        "id, sku, variant_name, pack_size, mrp_inr, selling_price_inr, products(name, status), inventory_levels(current_stock, low_stock_threshold), inventory_batches(id, batch_number, expiry_date, best_before_date, remaining_quantity, status)",
      ),
    client
      .from("inventory_movements")
      .select("id, movement_type, quantity_change, previous_quantity, resulting_quantity, reason, created_at, product_variants(sku, variant_name, products(name))")
      .order("created_at", { ascending: false })
      .limit(40),
    client.from("customer_profiles").select("id, full_name, email, phone, status, created_at"),
  ]);

  const firstErr = [
    ordersRes.error,
    orderItemsRes.error,
    productsRes.error,
    categoriesRes.error,
    variantsRes.error,
    movementsRes.error,
    customersRes.error,
  ].find(Boolean);
  if (firstErr) throw new Error(firstErr.message);

  const orders = ordersRes.data || [];
  const orderItems = orderItemsRes.data || [];
  const products = productsRes.data || [];
  const categories = categoriesRes.data || [];
  const variants = variantsRes.data || [];
  const movements = movementsRes.data || [];
  const customers = customersRes.data || [];

  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const productCatMap = new Map(products.map((p) => [p.id, catMap.get(p.category_id) || "Uncategorized"]));

  // 1. Sales report
  const validOrders = orders.filter((o) => o.order_status !== "cancelled");
  const validOrderIds = new Set(validOrders.map((o) => o.id));
  const totalRevenue = validOrders.reduce((s, o) => s + Number(o.total_amount_inr || 0), 0);
  const totalDiscounts = validOrders.reduce((s, o) => s + Number(o.discount_amount_inr || 0), 0);
  const totalTax = validOrders.reduce((s, o) => s + Number(o.tax_amount_inr || 0), 0);
  const totalShipping = validOrders.reduce((s, o) => s + Number(o.shipping_charge_inr || 0), 0);
  const avgOrderValue = validOrders.length > 0 ? totalRevenue / validOrders.length : 0;

  const byProductMap = new Map();
  const byCategoryMap = new Map();
  for (const item of orderItems) {
    if (!validOrderIds.has(item.order_id)) continue;
    const pKey = item.product_id || item.sku_snapshot;
    const pCur = byProductMap.get(pKey) || {
      product_id: item.product_id,
      name: item.product_name_snapshot,
      sku: item.sku_snapshot,
      units: 0,
      revenue: 0,
    };
    pCur.units += Number(item.quantity || 0);
    pCur.revenue += Number(item.line_total_inr || 0);
    byProductMap.set(pKey, pCur);

    const cName = productCatMap.get(item.product_id) || "Other";
    const cCur = byCategoryMap.get(cName) || { category: cName, units: 0, revenue: 0 };
    cCur.units += Number(item.quantity || 0);
    cCur.revenue += Number(item.line_total_inr || 0);
    byCategoryMap.set(cName, cCur);
  }

  const salesByProduct = Array.from(byProductMap.values()).sort((a, b) => b.revenue - a.revenue);
  const salesByCategory = Array.from(byCategoryMap.values()).sort((a, b) => b.revenue - a.revenue);

  // 2. Inventory report
  const today = new Date();
  const soonCutoff = new Date();
  soonCutoff.setDate(today.getDate() + 30);

  let totalStockUnits = 0;
  let totalStockValuationSelling = 0;
  const lowStockRows = [];
  const outOfStockRows = [];
  const expiryAlertRows = [];

  for (const v of variants) {
    const stock = Number(v.inventory_levels?.current_stock || 0);
    const threshold = Number(v.inventory_levels?.low_stock_threshold ?? 10);
    const sellPrice = Number(v.selling_price_inr || 0);
    totalStockUnits += stock;
    totalStockValuationSelling += stock * sellPrice;

    const activeBatches = (v.inventory_batches || []).filter(
      (b) => b.status === "active" && Number(b.remaining_quantity || 0) > 0,
    );
    const earliestBatchDate = activeBatches
      .map((b) => b.expiry_date || b.best_before_date)
      .filter(Boolean)
      .sort()[0] || null;

    const row = {
      id: v.id,
      sku: v.sku,
      product: v.products?.name || "Unknown",
      variant: v.variant_name || v.pack_size || "Standard",
      stock,
      threshold,
      expiry_date: earliestBatchDate,
    };

    if (stock <= 0) outOfStockRows.push(row);
    else if (stock <= threshold) lowStockRows.push(row);

    for (const batch of activeBatches) {
      const expStr = batch.expiry_date || batch.best_before_date;
      if (expStr) {
        const expDate = new Date(expStr);
        if (!Number.isNaN(expDate.getTime()) && expDate <= soonCutoff) {
          expiryAlertRows.push({
            ...row,
            id: `${v.id}-${batch.id}`,
            batch_number: batch.batch_number,
            isExpired: expDate < today,
            expStr,
          });
        }
      }
    }
  }

  // 3. Customers report
  const newCustomersCount = startIso
    ? customers.filter((c) => new Date(c.created_at) >= new Date(startIso)).length
    : customers.length;

  const customerOrderStats = new Map();
  for (const o of validOrders) {
    const key = o.customer_id || o.customer_email_snapshot;
    const cur = customerOrderStats.get(key) || {
      id: key,
      name: o.customer_name_snapshot,
      email: o.customer_email_snapshot,
      orders: 0,
      spend: 0,
      lastOrderAt: o.created_at,
    };
    cur.orders += 1;
    cur.spend += Number(o.total_amount_inr || 0);
    if (new Date(o.created_at) > new Date(cur.lastOrderAt)) cur.lastOrderAt = o.created_at;
    customerOrderStats.set(key, cur);
  }
  const customerSpendRows = Array.from(customerOrderStats.values()).sort((a, b) => b.spend - a.spend);
  const repeatCustomersCount = customerSpendRows.filter((c) => c.orders >= 2).length;

  // 4. Products performance
  const soldProductIds = new Set(salesByProduct.map((p) => p.product_id));
  const slowMovingProducts = products
    .filter((p) => p.status === "active" && !soldProductIds.has(p.id))
    .slice(0, 25);

  const statusBreakdown = products.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {});

  return {
    sales: {
      totalOrders: orders.length,
      validOrders: validOrders.length,
      cancelledOrders: orders.length - validOrders.length,
      totalRevenue,
      avgOrderValue,
      totalDiscounts,
      totalTax,
      totalShipping,
      byProduct: salesByProduct,
      byCategory: salesByCategory,
    },
    inventory: {
      totalVariants: variants.length,
      totalStockUnits,
      totalStockValuationSelling,
      lowStockRows,
      outOfStockRows,
      expiryAlertRows,
      recentMovements: movements,
    },
    customers: {
      totalCustomers: customers.length,
      newCustomersCount,
      repeatCustomersCount,
      customerSpendRows,
    },
    products: {
      totalProducts: products.length,
      statusBreakdown,
      bestSelling: salesByProduct.slice(0, 20),
      slowMovingProducts,
    },
  };
}
