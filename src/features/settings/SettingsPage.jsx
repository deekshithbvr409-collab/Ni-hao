import { useCallback, useEffect, useState } from "react";
import defaultNiHaoLogo from "@/assets/ni-hao-logo.jpeg";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { CheckboxInput, SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { useTheme } from "@/hooks/useTheme";
import { STORAGE_BUCKETS, uploadImageToBucket } from "@/lib/supabase/storage";
import { validateWebsiteSettingsInput } from "@/lib/validation/validators";
import { useAuth } from "@/features/authentication/AuthContext";
import {
  DEFAULT_OPERATIONAL_CONFIG,
  getWebsiteSettings,
  updateWebsiteSettings,
} from "@/services/settingsService";

export function SettingsPage() {
  const { user } = useAuth();
  const { setMode } = useTheme();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getWebsiteSettings();
      const mergedOps = {
        orders: { ...DEFAULT_OPERATIONAL_CONFIG.orders, ...(data?.operational_config?.orders || {}) },
        inventory: { ...DEFAULT_OPERATIONAL_CONFIG.inventory, ...(data?.operational_config?.inventory || {}) },
        notifications: { ...DEFAULT_OPERATIONAL_CONFIG.notifications, ...(data?.operational_config?.notifications || {}) },
        payments: { ...DEFAULT_OPERATIONAL_CONFIG.payments, ...(data?.operational_config?.payments || {}) },
        shipping: { ...DEFAULT_OPERATIONAL_CONFIG.shipping, ...(data?.operational_config?.shipping || {}) },
        invoice: { ...DEFAULT_OPERATIONAL_CONFIG.invoice, ...(data?.operational_config?.invoice || {}) },
      };
      setForm(
        data
          ? { ...data, operational_config: mergedOps }
          : {
              brand_name: "NI HAO",
              tagline: "South Indian Chinese",
              logo_url: "",
              logo_storage_path: "",
              support_email: "",
              support_phone: "",
              business_address: "",
              business_city: "",
              business_state: "",
              business_pincode: "",
              currency_code: "INR",
              language_code: "en",
              is_gst_registered: false,
              gstin: "",
              legal_business_name: "",
              fssai_license: "",
              default_shipping_charge_inr: 0,
              default_free_shipping_threshold_inr: "",
              default_theme: "system",
              announcement_text: "",
              operational_config: mergedOps,
            },
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const up = await uploadImageToBucket(STORAGE_BUCKETS.BRANDS, "site-logo", file);
      setForm((p) => ({
        ...p,
        logo_url: up.publicUrl,
        logo_storage_path: up.storagePath,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateWebsiteSettingsInput(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const updated = await updateWebsiteSettings(form, user?.id);
      setForm(updated);
      setMode(updated.default_theme || "system");
      setFeedback("Website and business settings saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <StatePanel kind="loading" title="Loading website settings..." />;
  if (!form) return <StatePanel kind="error" title="Settings unavailable" description={error} />;

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      {error && (
        <div role="alert" className="border border-[var(--color-error)] p-3 text-xs text-[var(--color-error)]">
          {error}
        </div>
      )}
      {feedback && (
        <div role="status" className="border border-[var(--color-success)] p-3 text-xs text-[var(--color-success)]">
          {feedback}
        </div>
      )}

      {/* Brand Identity */}
      <section className="space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
        <p className="editorial-label text-[var(--text-muted)]">Brand Identity</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput
            label="Brand Name *"
            value={form.brand_name}
            error={errors.brand_name}
            onChange={(e) => setForm((p) => ({ ...p, brand_name: e.target.value }))}
          />
          <TextInput
            label="Tagline"
            value={form.tagline || ""}
            onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
          />
        </div>
        <TextInput
          label="Announcement Bar Text"
          value={form.announcement_text || ""}
          onChange={(e) => setForm((p) => ({ ...p, announcement_text: e.target.value }))}
        />
        <div className="space-y-2 border border-[var(--border-line)] p-4">
          <p className="editorial-label">Brand Logo (Supabase Storage: brand-assets)</p>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleLogoUpload}
            disabled={uploading}
            className="text-xs"
          />
          <div className="mt-2 flex items-center gap-4">
            <img
              src={form.logo_url || defaultNiHaoLogo}
              alt="Ni Hao brand logo"
              className="h-16 w-16 border border-[var(--border-line)] object-cover p-1"
            />
            <p className="text-xs text-[var(--text-muted)]">
              {form.logo_url
                ? "Using custom logo from Supabase Storage."
                : "Using default bundled Ni Hao logo (ref/NIhaoooo.jpeg). Upload a new file above to override."}
            </p>
          </div>
        </div>
      </section>

      {/* Contact & Business Address */}
      <section className="space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
        <p className="editorial-label text-[var(--text-muted)]">Contact & Business Address</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput
            label="Support Email"
            type="email"
            value={form.support_email || ""}
            error={errors.support_email}
            onChange={(e) => setForm((p) => ({ ...p, support_email: e.target.value }))}
          />
          <TextInput
            label="Support Phone"
            value={form.support_phone || ""}
            onChange={(e) => setForm((p) => ({ ...p, support_phone: e.target.value }))}
          />
        </div>
        <TextArea
          label="Business Address"
          rows={2}
          value={form.business_address || ""}
          onChange={(e) => setForm((p) => ({ ...p, business_address: e.target.value }))}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextInput
            label="City"
            value={form.business_city || ""}
            onChange={(e) => setForm((p) => ({ ...p, business_city: e.target.value }))}
          />
          <TextInput
            label="State"
            value={form.business_state || ""}
            onChange={(e) => setForm((p) => ({ ...p, business_state: e.target.value }))}
          />
          <TextInput
            label="Pincode"
            value={form.business_pincode || ""}
            onChange={(e) => setForm((p) => ({ ...p, business_pincode: e.target.value }))}
          />
        </div>
      </section>

      {/* GST, FSSAI & Defaults */}
      <section className="space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
        <p className="editorial-label text-[var(--text-muted)]">
          Compliance, Currency & Store Defaults
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <CheckboxInput
            label="Business is GST Registered"
            description="Enable only after verifying GST registration and GSTIN."
            checked={form.is_gst_registered}
            onChange={(e) => setForm((p) => ({ ...p, is_gst_registered: e.target.checked }))}
          />
          <CheckboxInput
            label="Catalog Prices Include GST (Tax-Inclusive)"
            description="When enabled, GST is back-calculated from selling price instead of added on top."
            checked={Boolean(form.is_gst_inclusive)}
            onChange={(e) => setForm((p) => ({ ...p, is_gst_inclusive: e.target.checked }))}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <TextInput
            label="GSTIN"
            disabled={!form.is_gst_registered}
            value={form.gstin || ""}
            error={errors.gstin}
            onChange={(e) => setForm((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))}
          />
          <TextInput
            label="Legal Business Name"
            value={form.legal_business_name || ""}
            onChange={(e) => setForm((p) => ({ ...p, legal_business_name: e.target.value }))}
          />
          <TextInput
            label="FSSAI License / Reg #"
            value={form.fssai_license || ""}
            onChange={(e) => setForm((p) => ({ ...p, fssai_license: e.target.value }))}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <TextInput label="Currency" value={form.currency_code} disabled />
          <TextInput label="Language" value={form.language_code} disabled />
          <TextInput
            label="Default Shipping (INR)"
            type="number"
            step="0.01"
            value={form.default_shipping_charge_inr ?? 0}
            onChange={(e) =>
              setForm((p) => ({ ...p, default_shipping_charge_inr: e.target.value }))
            }
          />
          <SelectInput
            label="Default Theme"
            value={form.default_theme || "system"}
            onChange={(e) => setForm((p) => ({ ...p, default_theme: e.target.value }))}
          >
            <option value="system">System Preference</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </SelectInput>
        </div>
      </section>

      {/* Operational Settings (Orders, Inventory, Notifications, Payments, Shipping, Invoice) */}
      <section className="space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
        <p className="editorial-label text-[var(--text-muted)]">
          Operational Settings (Orders, Inventory, Notifications, Payments, Shipping & Invoice)
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-3 border border-[var(--border-line)] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.08em]">Order & Return Policy</p>
            <CheckboxInput
              label="Allow Guest Checkout"
              checked={form.operational_config?.orders?.allow_guest_checkout}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    orders: { ...p.operational_config.orders, allow_guest_checkout: e.target.checked },
                  },
                }))
              }
            />
            <TextInput
              label="Return / Claim Window (Days)"
              type="number"
              min="0"
              value={form.operational_config?.orders?.return_window_days ?? 7}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    orders: { ...p.operational_config.orders, return_window_days: Number(e.target.value || 0) },
                  },
                }))
              }
            />
          </div>

          <div className="space-y-3 border border-[var(--border-line)] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.08em]">Inventory & Expiry</p>
            <TextInput
              label="Default Low-Stock Threshold"
              type="number"
              min="1"
              value={form.operational_config?.inventory?.default_low_stock_threshold ?? 10}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    inventory: {
                      ...p.operational_config.inventory,
                      default_low_stock_threshold: Number(e.target.value || 10),
                    },
                  },
                }))
              }
            />
            <TextInput
              label="Expiry Warning Lead (Days)"
              type="number"
              min="1"
              value={form.operational_config?.inventory?.expiry_alert_days ?? 30}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    inventory: {
                      ...p.operational_config.inventory,
                      expiry_alert_days: Number(e.target.value || 30),
                    },
                  },
                }))
              }
            />
          </div>

          <div className="space-y-3 border border-[var(--border-line)] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.08em]">Payment & Razorpay Policy</p>
            <CheckboxInput
              label="Enable Razorpay Online Checkout"
              checked={Boolean(form.operational_config?.payments?.razorpay_enabled)}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    payments: {
                      ...p.operational_config.payments,
                      razorpay_enabled: e.target.checked,
                    },
                  },
                }))
              }
            />
            <SelectInput
              label="Razorpay Mode"
              value={form.operational_config?.payments?.razorpay_mode || "test"}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    payments: {
                      ...p.operational_config.payments,
                      razorpay_mode: e.target.value,
                    },
                  },
                }))
              }
            >
              <option value="test">Test / Sandbox</option>
              <option value="live">Live Production</option>
            </SelectInput>
            <TextInput
              label="Razorpay Public Key ID"
              placeholder="rzp_test_... or rzp_live_..."
              value={form.operational_config?.payments?.razorpay_key_id || ""}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    payments: {
                      ...p.operational_config.payments,
                      razorpay_key_id: e.target.value.trim(),
                    },
                  },
                }))
              }
            />
            <CheckboxInput
              label="Webhook Secret Configured in Edge Secrets"
              checked={Boolean(form.operational_config?.payments?.webhook_configured)}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    payments: {
                      ...p.operational_config.payments,
                      webhook_configured: e.target.checked,
                    },
                  },
                }))
              }
            />
            <p className="text-[11px] text-[var(--text-muted)]">
              Never enter Razorpay Key Secret or Webhook Secret here; store secrets only via Supabase Edge Function secrets.
            </p>
            <CheckboxInput
              label="Enable Cash on Delivery (COD)"
              checked={form.operational_config?.payments?.allow_cod}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    payments: { ...p.operational_config.payments, allow_cod: e.target.checked },
                  },
                }))
              }
            />
            <TextInput
              label="COD Max Order Limit (INR)"
              type="number"
              min="0"
              value={form.operational_config?.payments?.cod_max_order_inr ?? 5000}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    payments: {
                      ...p.operational_config.payments,
                      cod_max_order_inr: Number(e.target.value || 0),
                    },
                  },
                }))
              }
            />
          </div>

          <div className="space-y-3 border border-[var(--border-line)] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.08em]">Notification Preferences</p>
            <CheckboxInput
              label="Low Stock Alert Feed"
              checked={form.operational_config?.notifications?.low_stock_alerts}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    notifications: {
                      ...p.operational_config.notifications,
                      low_stock_alerts: e.target.checked,
                    },
                  },
                }))
              }
            />
            <CheckboxInput
              label="Out-of-Stock Alert Feed"
              checked={form.operational_config?.notifications?.out_of_stock_alerts}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    notifications: {
                      ...p.operational_config.notifications,
                      out_of_stock_alerts: e.target.checked,
                    },
                  },
                }))
              }
            />
          </div>

          <div className="space-y-3 border border-[var(--border-line)] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.08em]">Shipping & Packaging</p>
            <TextInput
              label="Default Courier Partner"
              value={form.operational_config?.shipping?.default_courier_provider || ""}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    shipping: {
                      ...p.operational_config.shipping,
                      default_courier_provider: e.target.value,
                    },
                  },
                }))
              }
            />
            <TextInput
              label="Packaging Handling Note"
              value={form.operational_config?.shipping?.packaging_handling_note || ""}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    shipping: {
                      ...p.operational_config.shipping,
                      packaging_handling_note: e.target.value,
                    },
                  },
                }))
              }
            />
          </div>

          <div className="space-y-3 border border-[var(--border-line)] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.08em]">Invoice Settings</p>
            <TextInput
              label="Invoice Number Prefix"
              value={form.operational_config?.invoice?.invoice_prefix || "NH-INV"}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    invoice: { ...p.operational_config.invoice, invoice_prefix: e.target.value },
                  },
                }))
              }
            />
            <TextInput
              label="Invoice Footer Note"
              value={form.operational_config?.invoice?.footer_note || ""}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  operational_config: {
                    ...p.operational_config,
                    invoice: { ...p.operational_config.invoice, footer_note: e.target.value },
                  },
                }))
              }
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" loading={saving}>
          Save Website Settings
        </Button>
      </div>
    </form>
  );
}
