import { describe, expect, it } from "vitest";
import { statusToBadgeVariant } from "@/components/common/Badge";
import {
  STAFF_MODULE_LABELS,
  getAllowedOrderTransitionsForStaff,
  hasAnyPermission,
  hasPermission,
  resolveEffectivePermissions,
} from "@/lib/rbac/staffPermissions";

describe("Ni Hao Phase 3 Staff RBAC & Permission Security Contracts", () => {
  it("enforces strict precedence: explicit REVOKE > explicit GRANT > role permission", () => {
    const rolePerms = ["dashboard.view", "orders.view", "orders.confirm", "orders.pack"];
    const overrides = [
      // Grant extra inventory visibility
      { permission_code: "inventory.view", effect: "grant" },
      // Revoke orders.confirm (explicitly revoked from role)
      { permission_code: "orders.confirm", effect: "revoke" },
      // Both grant and revoke on same permission -> REVOKE must strictly win
      { permission_code: "orders.cancel", effect: "grant" },
      { permission_code: "orders.cancel", effect: "revoke" },
    ];

    const effective = resolveEffectivePermissions(rolePerms, overrides);
    expect(effective).toContain("dashboard.view");
    expect(effective).toContain("orders.view");
    expect(effective).toContain("orders.pack");
    expect(effective).toContain("inventory.view");
    expect(effective).not.toContain("orders.confirm");
    expect(effective).not.toContain("orders.cancel");
  });

  it("gates order transitions accurately per staff permission without breaking strict state machine", () => {
    // Delivery Manager with pack + dispatch (no confirm or cancel)
    const deliveryPerms = ["orders.view", "orders.pack", "orders.dispatch"];
    expect(getAllowedOrderTransitionsForStaff("pending", deliveryPerms)).toEqual([]);
    expect(getAllowedOrderTransitionsForStaff("confirmed", deliveryPerms)).toEqual(["packed"]);
    expect(getAllowedOrderTransitionsForStaff("shipped", deliveryPerms)).toEqual([
      "out_for_delivery",
    ]);

    // Manager with cancel + update_status
    const managerPerms = ["orders.view", "orders.update_status", "orders.cancel"];
    expect(getAllowedOrderTransitionsForStaff("pending", managerPerms)).toEqual([
      "confirmed",
      "processing",
      "cancelled",
    ]);
    // Even managers cannot jump delivered -> anything (terminal order state)
    expect(getAllowedOrderTransitionsForStaff("delivered", managerPerms)).toEqual([]);
  });

  it("checks permission helpers cleanly for Accountants and Suppliers", () => {
    const accountantPerms = [
      "dashboard.view",
      "finance.view_records",
      "finance.view_summary",
      "finance.view_invoices",
      "reports.export",
    ];
    expect(hasPermission(accountantPerms, "finance.view_invoices")).toBe(true);
    expect(hasPermission(accountantPerms, "inventory.adjust")).toBe(false);
    expect(hasAnyPermission(accountantPerms, ["orders.cancel", "reports.export"])).toBe(true);
    expect(hasAnyPermission(accountantPerms, ["products.create", "products.delete"])).toBe(false);
  });

  it("maps Phase 3 staff account, task, and support ticket statuses to badge variants", () => {
    expect(statusToBadgeVariant("active")).toBe("success");
    expect(statusToBadgeVariant("completed")).toBe("success");
    expect(statusToBadgeVariant("under_review")).toBe("warning");
    expect(statusToBadgeVariant("suspended")).toBe("error");
    expect(statusToBadgeVariant("urgent")).toBe("warning");
    expect(statusToBadgeVariant("closed")).toBe("muted");
  });

  it("defines module labels for all 9 RBAC permission domains", () => {
    expect(Object.keys(STAFF_MODULE_LABELS)).toEqual([
      "dashboard",
      "products",
      "inventory",
      "orders",
      "customers",
      "delivery",
      "finance",
      "tasks",
      "reports",
    ]);
  });
});
