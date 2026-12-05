import { getAllowedNextOrderStatuses } from "@/services/orderService";

/**
 * Resolves effective staff permissions using strict precedence:
 * Explicit REVOKE > Explicit GRANT > Role Permission.
 * Never consumes editable client metadata; inputs come from PostgreSQL RBAC tables.
 */
export function resolveEffectivePermissions(rolePermissions = [], overrides = []) {
  const effective = new Set(Array.isArray(rolePermissions) ? rolePermissions : []);

  // Apply explicit grants first
  for (const ov of overrides || []) {
    if (ov?.effect === "grant" && ov?.permission_code) {
      effective.add(ov.permission_code);
    }
  }

  // Apply explicit revokes last so a revoke ALWAYS wins
  for (const ov of overrides || []) {
    if (ov?.effect === "revoke" && ov?.permission_code) {
      effective.delete(ov.permission_code);
    }
  }

  return Array.from(effective).sort();
}

export function hasPermission(effectivePermissions, code) {
  if (!code) return true;
  if (!Array.isArray(effectivePermissions)) return false;
  return effectivePermissions.includes(code);
}

export function hasAnyPermission(effectivePermissions, codes = []) {
  if (!Array.isArray(codes) || codes.length === 0) return true;
  return codes.some((c) => hasPermission(effectivePermissions, c));
}

export function getAllowedOrderTransitionsForStaff(currentStatus, effectivePermissions = []) {
  const validNext = getAllowedNextOrderStatuses(currentStatus);
  const canGenericUpdate = hasPermission(effectivePermissions, "orders.update_status");

  return validNext.filter((next) => {
    if (next === "cancelled") {
      return hasPermission(effectivePermissions, "orders.cancel");
    }
    if (canGenericUpdate) return true;
    if (next === "confirmed") return hasPermission(effectivePermissions, "orders.confirm");
    if (next === "packed") return hasPermission(effectivePermissions, "orders.pack");
    if (next === "shipped" || next === "out_for_delivery") {
      return hasPermission(effectivePermissions, "orders.dispatch");
    }
    return false;
  });
}

export const STAFF_MODULE_LABELS = {
  dashboard: "Dashboard",
  products: "Products",
  inventory: "Inventory",
  orders: "Orders",
  customers: "Customers & Support",
  delivery: "Delivery & Shipments",
  finance: "Finance (Read-Only)",
  tasks: "Tasks",
  reports: "Reports",
};
