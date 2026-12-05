import { describe, expect, it } from "vitest";
import {
  getRedirectPathForRole,
  resolveAuthenticatedRoleContext,
  signInUnified,
} from "@/services/authService";
import { checkRegistrationEmailAvailable } from "@/services/customerAuthService";
import {
  cancelCustomerOrder,
  validatePromoCodeForSubtotal,
} from "@/services/customerPortalService";
import {
  validateAddressInput,
  validateCustomerRegistration,
} from "@/lib/validation/validators";

describe("Ni Hao Unified Authentication & Customer Module Contracts", () => {
  it("routes authenticated users strictly by backend-verified role and blocks invalid defaults", () => {
    expect(getRedirectPathForRole("admin")).toBe("/dashboard");
    expect(getRedirectPathForRole("admin", "/orders")).toBe("/orders");
    expect(getRedirectPathForRole("admin", "/staff/orders")).toBe("/dashboard");

    expect(getRedirectPathForRole("staff")).toBe("/staff/dashboard");
    expect(getRedirectPathForRole("staff", "/staff/orders")).toBe("/staff/orders");
    expect(getRedirectPathForRole("staff", "/staff/login")).toBe("/staff/dashboard");
    expect(getRedirectPathForRole("staff", "/dashboard")).toBe("/staff/dashboard");

    expect(getRedirectPathForRole("customer")).toBe("/");
    expect(getRedirectPathForRole("customer", "/checkout")).toBe("/checkout");
    expect(getRedirectPathForRole("customer", "/account")).toBe("/account");
    expect(getRedirectPathForRole("customer", "/dashboard")).toBe("/");
    expect(getRedirectPathForRole("customer", "/staff/dashboard")).toBe("/");

    expect(getRedirectPathForRole(null, "/dashboard")).toBeNull();
    expect(getRedirectPathForRole("unknown", "/staff/dashboard")).toBeNull();
  });

  it("validates customer registration fields including terms acceptance and password strength", () => {
    const invalid = validateCustomerRegistration({
      full_name: "A",
      email: "bad-email",
      phone: "123",
      password: "weak",
      confirm_password: "other",
      terms_accepted: false,
    });

    expect(invalid.full_name).toBeTruthy();
    expect(invalid.email).toBeTruthy();
    expect(invalid.phone).toBeTruthy();
    expect(invalid.password).toBeTruthy();
    expect(invalid.confirm_password).toBeTruthy();
    expect(invalid.terms_accepted).toBeTruthy();

    const valid = validateCustomerRegistration({
      full_name: "Ananya Nair",
      email: "ananya.nair@example.com",
      phone: "+91 98765 43210",
      password: "Password123",
      confirm_password: "Password123",
      terms_accepted: true,
    });
    expect(valid).toEqual({});
  });

  it("validates Indian customer delivery addresses cleanly", () => {
    const invalid = validateAddressInput({
      recipient_name: "A",
      phone: "12",
      house_building: "",
      city: "",
      state: "",
      pincode: "123",
    });
    expect(invalid.recipient_name).toBeTruthy();
    expect(invalid.phone).toBeTruthy();
    expect(invalid.house_building).toBeTruthy();
    expect(invalid.city).toBeTruthy();
    expect(invalid.state).toBeTruthy();
    expect(invalid.pincode).toBeTruthy();

    const valid = validateAddressInput({
      recipient_name: "Ananya Nair",
      phone: "9876543210",
      house_building: "Flat 402, Lotus Heights",
      street: "Indiranagar 100ft Rd",
      area: "HAL 2nd Stage",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560038",
    });
    expect(valid).toEqual({});
  });

  it("exposes unified auth and customer portal service contracts", () => {
    expect(typeof signInUnified).toBe("function");
    expect(typeof resolveAuthenticatedRoleContext).toBe("function");
    expect(typeof checkRegistrationEmailAvailable).toBe("function");
    expect(typeof cancelCustomerOrder).toBe("function");
    expect(typeof validatePromoCodeForSubtotal).toBe("function");
  });
});
