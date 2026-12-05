import { describe, expect, it, vi } from "vitest";
import * as adminAuthService from "@/services/authService";
import * as staffAuthService from "@/services/staffAuthService";
import { validateStaffInput } from "@/lib/validation/validators";

const { safeSupabaseSignOut } = adminAuthService;

describe("Ni Hao Phase 3+ Admin & Staff Authentication Repairs", () => {
  it("safeSupabaseSignOut clears session even when global revoke fails or session is expired", async () => {
    const signOutMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("JWT expired"))
      .mockResolvedValueOnce({ error: null });

    const mockClient = { auth: { signOut: signOutMock } };
    await expect(safeSupabaseSignOut(mockClient)).resolves.toBeUndefined();

    expect(signOutMock).toHaveBeenCalledTimes(2);
    expect(signOutMock).toHaveBeenNthCalledWith(1, { scope: "global" });
    expect(signOutMock).toHaveBeenNthCalledWith(2, { scope: "local" });
  });

  it("safeSupabaseSignOut clears sb-*-auth-token localStorage fallback if both SDK calls reject", async () => {
    const storageMap = new Map([
      ["sb-fpnwghlehkzfghfyqsxz-auth-token", "{}"],
      ["ni_hao_cart", "[]"],
    ]);
    const origWindow = globalThis.window;
    globalThis.window = {
      localStorage: new Proxy(
        {},
        {
          ownKeys: () => Array.from(storageMap.keys()),
          getOwnPropertyDescriptor: (_t, prop) => ({
            enumerable: true,
            configurable: true,
            value: storageMap.get(String(prop)),
          }),
          removeItem: undefined,
          get: (_t, prop) => {
            if (prop === "removeItem") return (k) => storageMap.delete(k);
            return storageMap.get(String(prop));
          },
        },
      ),
    };

    try {
      const mockClient = {
        auth: {
          signOut: vi.fn().mockRejectedValue(new Error("Network down")),
        },
      };
      await safeSupabaseSignOut(mockClient);
      expect(storageMap.has("sb-fpnwghlehkzfghfyqsxz-auth-token")).toBe(false);
      // Unrelated storefront cart data MUST be preserved
      expect(storageMap.has("ni_hao_cart")).toBe(true);
    } finally {
      globalThis.window = origWindow;
    }
  });

  it("enforces Email + Password only exports on Admin and Staff auth services (no OTP/magic-link exports)", () => {
    expect(typeof adminAuthService.signInAdmin).toBe("function");
    expect(typeof adminAuthService.signOutAdmin).toBe("function");
    expect(typeof adminAuthService.sendAdminPasswordReset).toBe("function");
    expect(adminAuthService.sendAdminEmailOtp).toBeUndefined();
    expect(adminAuthService.verifyAdminEmailOtp).toBeUndefined();

    expect(typeof staffAuthService.signInStaff).toBe("function");
    expect(typeof staffAuthService.signOutStaff).toBe("function");
    expect(typeof staffAuthService.sendStaffPasswordReset).toBe("function");
    expect(staffAuthService.sendStaffEmailOtp).toBeUndefined();
    expect(staffAuthService.verifyStaffEmailOtp).toBeUndefined();
  });

  it("validates staff account creation and edit inputs accurately", () => {
    const invalid = validateStaffInput(
      {
        full_name: "A",
        email: "not-an-email",
        phone: "123",
        role_id: "",
        password: "short",
      },
      { requirePassword: true },
    );
    expect(invalid.full_name).toBeTruthy();
    expect(invalid.email).toBeTruthy();
    expect(invalid.phone).toBeTruthy();
    expect(invalid.role_id).toBeTruthy();
    expect(invalid.password).toBeTruthy();

    const validCreate = validateStaffInput(
      {
        full_name: "Priya Sharma",
        email: "priya.sharma@nihao.in",
        phone: "+91 98765 43210",
        department: "Order Fulfillment",
        role_id: "00000000-0000-0000-0000-000000000001",
        password: "TempPassword#2026",
      },
      { requirePassword: true },
    );
    expect(validCreate).toEqual({});

    const badUuid = validateStaffInput(
      {
        full_name: "Priya Sharma",
        email: "priya.sharma@nihao.in",
        role_id: "00000000-0000-0000-0000-000000000001",
        auth_user_id: "not-a-uuid",
      },
      { requireUuid: true },
    );
    expect(badUuid.auth_user_id).toBeTruthy();
  });
});
