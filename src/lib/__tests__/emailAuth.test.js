import { describe, expect, it } from "vitest";
import { validateEmail } from "@/lib/validation/validators";
import { getEmailRedirectUrl } from "@/services/customerAuthService";

describe("Ni Hao Email Authentication Contracts", () => {
  it("validates customer, staff, and admin email addresses cleanly", () => {
    expect(validateEmail("customer@nihao.in")).toBe(true);
    expect(validateEmail("ops.manager+blr@example.co.in")).toBe(true);
    expect(validateEmail("invalid-email")).toBe(false);
    expect(validateEmail("missing@domain")).toBe(false);
    expect(validateEmail("")).toBe(false);
  });

  it("constructs safe callback URLs for verification, magic links, and recovery", () => {
    const callbackUrl = getEmailRedirectUrl("/auth/callback?next=/account");
    expect(callbackUrl).toContain("/auth/callback?next=/account");
  });
});
