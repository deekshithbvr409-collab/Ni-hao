import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
} from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { CheckboxInput, SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/features/authentication/AuthContext";
import { formatInr } from "@/lib/utilities/format";
import {
  calculateGstOrderBreakdown,
  isValidGstin,
  matchShippingZone,
} from "@/lib/utilities/gstCalculator";
import { loadRazorpayCheckoutScript } from "@/lib/utilities/razorpayLoader";
import { validateAddressInput } from "@/lib/validation/validators";
import {
  fetchCustomerAddresses,
  saveCustomerAddress,
} from "@/services/customerAuthService";
import { validatePromoCodeForSubtotal } from "@/services/customerPortalService";
import {
  createRazorpayOrder,
  fetchActiveShippingZones,
  fetchStorefrontSettings,
  placeStorefrontOrder,
  verifyRazorpayPayment,
} from "@/services/storefrontService";

function makeIdempotencyKey() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CheckoutPage({ cartOnly = false }) {
  const { user, customerProfile, isCustomer, shoppingRestricted } = useAuth();
  const {
    items,
    subtotalInr,
    mrpSavingsInr,
    hasAvailabilityIssue,
    updateQuantity,
    removeItem,
    clearCart,
    refreshCart,
  } = useCart();

  const [zones, setZones] = useState([]);
  const [settings, setSettings] = useState(null);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [saveNewAddress, setSaveNewAddress] = useState(true);
  const [selectedZoneId, setSelectedZoneId] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState(null);
  const [applyingPromo, setApplyingPromo] = useState(false);

  const [idempotencyKey, setIdempotencyKey] = useState(makeIdempotencyKey);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const [form, setForm] = useState({
    recipient_name: "",
    customer_email: "",
    phone: "",
    house_building: "",
    street: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    address_type: "Home",
    payment_method: "razorpay_upi",
    customer_gstin: "",
    notes: "",
  });

  useEffect(() => {
    Promise.all([
      fetchActiveShippingZones().catch(() => []),
      fetchStorefrontSettings().catch(() => null),
    ]).then(([z, st]) => {
      setZones(z);
      if (z[0]) setSelectedZoneId(z[0].id);
      setSettings(st);
      setSettingsLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!zones.length) return;
    const matched = matchShippingZone({
      zones,
      pincode: form.pincode,
      state: form.state,
    });
    if (matched && matched.id !== selectedZoneId) {
      setSelectedZoneId(matched.id);
    }
  }, [zones, form.pincode, form.state, selectedZoneId]);

  const applyAddressToForm = (addr) => {
    if (!addr) return;
    setSelectedAddressId(addr.id || "");
    setForm((prev) => ({
      ...prev,
      recipient_name: addr.recipient_name || prev.recipient_name,
      phone: addr.phone || prev.phone,
      house_building: addr.house_building || addr.address_line_1 || "",
      street: addr.street || "",
      area: addr.area || addr.address_line_2 || "",
      city: addr.city || "",
      state: addr.state || "",
      pincode: addr.pincode || "",
      address_type: addr.address_type || addr.label || "Home",
    }));
    setFieldErrors({});
  };

  useEffect(() => {
    if (!user || !isCustomer) return;
    setForm((prev) => ({
      ...prev,
      recipient_name:
        prev.recipient_name || customerProfile?.full_name || user.user_metadata?.full_name || "",
      customer_email: prev.customer_email || user.email || "",
      phone: prev.phone || customerProfile?.phone || user.user_metadata?.phone || "",
    }));

    if (customerProfile?.id) {
      fetchCustomerAddresses(customerProfile.id)
        .then((addrs) => {
          setSavedAddresses(addrs);
          const def = addrs.find((a) => a.is_default) || addrs[0];
          if (def) applyAddressToForm(def);
        })
        .catch(() => {});
    }
  }, [user, isCustomer, customerProfile]);

  const promoDiscount = appliedPromo ? appliedPromo.discountAmount : 0;
  const gstBreakdown = useMemo(
    () =>
      calculateGstOrderBreakdown({
        items,
        discountAmountInr: promoDiscount,
        isGstRegistered: Boolean(settings?.is_gst_registered),
        isGstInclusive: Boolean(settings?.is_gst_inclusive),
        sellerState: settings?.business_state,
        customerState: form.state,
      }),
    [items, promoDiscount, settings, form.state],
  );

  const discountedSubtotal = Math.max(0, subtotalInr - promoDiscount);
  const estimatedTax = gstBreakdown.taxTotal;

  const activeZone = zones.find((z) => z.id === selectedZoneId);
  const shippingCharge = activeZone
    ? activeZone.free_shipping_threshold_inr != null &&
      discountedSubtotal >= Number(activeZone.free_shipping_threshold_inr)
      ? 0
      : Number(activeZone.shipping_charge_inr || 0)
    : Number(
        settings?.default_free_shipping_threshold_inr != null &&
          discountedSubtotal >= Number(settings.default_free_shipping_threshold_inr)
          ? 0
          : settings?.default_shipping_charge_inr || 0,
      );

  const grandTotal = Math.max(0, gstBreakdown.subtotalTaxable + estimatedTax + shippingCharge);
  const razorpayKeyId =
    import.meta.env.VITE_RAZORPAY_KEY_ID ||
    settings?.operational_config?.payments?.razorpay_key_id ||
    "";
  const razorpayConfigured = Boolean(
    (settings?.operational_config?.payments?.razorpay_enabled ||
      settings?.operational_config?.payment_razorpay_configured) &&
      razorpayKeyId,
  );
  const codMaxOrderInr = Number(settings?.operational_config?.payments?.cod_max_order_inr ?? 5000);
  const codAllowedBySettings =
    settings?.operational_config?.payments?.allow_cod !== false &&
    settings?.operational_config?.payment_cod_enabled !== false;
  const codEnabled = codAllowedBySettings && (codMaxOrderInr <= 0 || grandTotal <= codMaxOrderInr);

  const handleApplyPromo = async () => {
    setPromoError(null);
    setApplyingPromo(true);
    try {
      const res = await validatePromoCodeForSubtotal(promoInput, subtotalInr);
      setAppliedPromo(res);
    } catch (err) {
      setAppliedPromo(null);
      setPromoError(err.message);
    } finally {
      setApplyingPromo(false);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (shoppingRestricted || !isCustomer) {
      setError("Only active Customer accounts can place orders.");
      return;
    }
    if (items.length === 0) return;

    if (hasAvailabilityIssue) {
      setError("Some items in your bag are out of stock or exceed available inventory. Update quantities first.");
      return;
    }

    const errs = validateAddressInput(form);
    if (form.customer_gstin.trim() && !isValidGstin(form.customer_gstin)) {
      errs.customer_gstin = "Enter a valid 15-character Indian GSTIN or leave blank.";
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError("Fix the highlighted delivery address fields before placing your order.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const line1 = [form.house_building.trim(), form.street.trim()].filter(Boolean).join(", ");
      if (!selectedAddressId && saveNewAddress && customerProfile?.id) {
        await saveCustomerAddress(customerProfile.id, {
          ...form,
          address_line_1: line1,
          address_line_2: form.area.trim(),
          is_default: savedAddresses.length === 0,
        }).catch(() => {});
      }

      const orderPayload = {
        customer_name: form.recipient_name.trim(),
        customer_email: user.email,
        customer_phone: form.phone.trim(),
        delivery_address: {
          recipient_name: form.recipient_name.trim(),
          phone: form.phone.trim(),
          address_type: form.address_type,
          house_building: form.house_building.trim(),
          street: form.street.trim(),
          area: form.area.trim(),
          address_line_1: line1,
          address_line_2: form.area.trim() || null,
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
          country: "India",
        },
        payment_method: form.payment_method,
        items: items.map((i) => ({ variant_id: i.variant_id, quantity: i.quantity })),
        shipping_zone_id: selectedZoneId || null,
        notes: form.notes.trim() || null,
        promo_code: appliedPromo?.code || null,
        idempotency_key: idempotencyKey,
        customer_gstin: form.customer_gstin.trim().toUpperCase() || null,
      };

      if (form.payment_method !== "cod") {
        if (!settingsLoaded) {
          throw new Error("Payment settings are still loading. Please try again in a moment.");
        }
        if (!razorpayConfigured) {
          throw new Error(
            "Razorpay online checkout is currently disabled in Admin Settings or missing Key ID. Please select Cash on Delivery (COD) or enable Razorpay in Admin -> Settings.",
          );
        }

        const RazorpayCtor = await loadRazorpayCheckoutScript();
        const rzpSession = await createRazorpayOrder(orderPayload);

        await new Promise((resolve, reject) => {
          const rzp = new RazorpayCtor({
            key: rzpSession.key_id || razorpayKeyId,
            amount: rzpSession.amount_paise,
            currency: rzpSession.currency || "INR",
            name: settings?.brand_name || "Ni Hao",
            description: `Order ${rzpSession.order?.order_number || ""}`,
            order_id: rzpSession.razorpay_order_id,
            prefill: {
              name: form.recipient_name.trim(),
              email: user.email || "",
              contact: form.phone.trim(),
            },
            notes: {
              order_id: rzpSession.order?.id || "",
              order_number: rzpSession.order?.order_number || "",
            },
            theme: { color: "#101010" },
            handler: async (response) => {
              try {
                const verified = await verifyRazorpayPayment({
                  order_id: rzpSession.order?.id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                });
                setConfirmedOrder(verified.order || rzpSession.order);
                setIdempotencyKey(makeIdempotencyKey());
                await clearCart();
                resolve();
              } catch (verifyErr) {
                reject(verifyErr);
              }
            },
            modal: {
              ondismiss: () => {
                reject(
                  new Error(
                    `Payment cancelled before completion. Order ${rzpSession.order?.order_number || ""} is saved as pending; click Confirm & Place Order again to retry.`,
                  ),
                );
              },
            },
          });

          rzp.on("payment.failed", (resp) => {
            const msg =
              resp?.error?.description ||
              resp?.error?.reason ||
              "Razorpay payment failed. Please retry.";
            reject(new Error(msg));
          });

          rzp.open();
        });
        return;
      }

      const order = await placeStorefrontOrder(orderPayload);

      setConfirmedOrder(order);
      setIdempotencyKey(makeIdempotencyKey());
      await clearCart();
    } catch (err) {
      setError(err.message);
      await refreshCart();
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--color-success)]" />
        <p className="editorial-label mt-4 text-[var(--text-muted)]">Order Placed</p>
        <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight">
          Order {confirmedOrder.order_number}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Thank you, {confirmedOrder.customer_name_snapshot}. Verified Total:{" "}
          <strong>{formatInr(confirmedOrder.total_amount_inr)}</strong>. Stock has been allocated
          via FEFO batch order.
        </p>

        <div className="mx-auto mt-5 flex max-w-md flex-wrap items-center justify-center gap-2 border border-[var(--border-line)] bg-[var(--bg-surface)] p-4 text-xs">
          <span>
            Order Status: <Badge variant={statusToBadgeVariant(confirmedOrder.order_status)}>{confirmedOrder.order_status}</Badge>
          </span>
          <span>
            Payment Status: <Badge variant={statusToBadgeVariant(confirmedOrder.payment_status)}>{confirmedOrder.payment_status}</Badge>
          </span>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/account?tab=orders">
            <Button>Track & View My Orders</Button>
          </Link>
          <Link to="/shop">
            <Button variant="secondary">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <StatePanel
          kind="empty"
          title="Your Shopping Bag is Empty"
          description="Explore packaged ramen, chips, chocolates, and traditional snacks from 15 countries."
          action={
            <Link to="/shop">
              <Button>Shop Packaged Snacks</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-line)] pb-4">
        <div>
          <p className="editorial-label text-[var(--text-muted)]">
            {cartOnly ? "Step 1 · Review Bag" : "Step 2 · Delivery, Payment & Order Confirmation"}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold uppercase tracking-tight">
            {cartOnly ? "Shopping Bag" : "Customer Checkout"}
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
          <ShieldCheck className="h-4 w-4" />
          Totals & Stock Verified by Server
        </div>
      </div>

      {hasAvailabilityIssue && (
        <div role="alert" className="mb-6 flex items-start gap-2.5 border border-[var(--color-error)] bg-[var(--color-error)]/5 p-4 text-xs text-[var(--color-error)]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            One or more snacks in your bag became unavailable or exceed current stock. Adjust quantities or remove unavailable items to proceed.
          </span>
        </div>
      )}

      {error && (
        <div role="alert" className="mb-6 border border-[var(--color-error)] bg-[var(--color-error)]/5 p-3 text-xs font-medium text-[var(--color-error)]">
          {error}
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Bag Items List (always visible on /cart; compact preview or editable on /checkout) */}
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.variant_id}
                className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-16 w-16 shrink-0 border border-[var(--border-line)] object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <Link to={`/product/${item.slug}`} className="truncate font-bold hover:underline">
                      {item.name}
                    </Link>
                    <p className="text-xs text-[var(--text-muted)]">
                      {item.variant_name} · {item.sku} · {item.country_of_origin}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
                      <span>{formatInr(item.selling_price_inr)}</span>
                      {item.mrp_inr > item.selling_price_inr && (
                        <span className="text-xs font-normal text-[var(--text-muted)] line-through">
                          {formatInr(item.mrp_inr)}
                        </span>
                      )}
                    </div>
                    {item.is_available === false && (
                      <p className="mt-1 text-[11px] font-semibold text-[var(--color-error)]">
                        Out of stock or unavailable (Stock: {item.available_stock ?? 0})
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center border border-[var(--border-line)]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateQuantity(item.variant_id, item.quantity - 1)}
                      className="p-2 hover:bg-[var(--bg-subtle)]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 text-xs font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateQuantity(item.variant_id, item.quantity + 1)}
                      className="p-2 hover:bg-[var(--bg-subtle)]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove item"
                    onClick={() => removeItem(item.variant_id)}
                    className="p-2 text-[var(--color-error)] hover:opacity-80"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {!cartOnly && (
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-6 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6" noValidate>
              {/* Saved Address Selector */}
              {savedAddresses.length > 0 && (
                <div className="space-y-3 border-b border-[var(--border-line)] pb-5">
                  <div className="flex items-center justify-between">
                    <p className="editorial-label flex items-center gap-1.5 text-[var(--text-muted)]">
                      <MapPin className="h-3.5 w-3.5" />
                      Select Saved Delivery Address
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAddressId("");
                        setForm((p) => ({
                          ...p,
                          house_building: "",
                          street: "",
                          area: "",
                          city: "",
                          state: "",
                          pincode: "",
                        }));
                      }}
                      className="text-xs font-semibold uppercase tracking-[0.08em] underline"
                    >
                      + Use New Address
                    </button>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => applyAddressToForm(addr)}
                        className={`border p-3 text-left text-xs transition-colors ${
                          selectedAddressId === addr.id
                            ? "border-[var(--text-primary)] bg-[var(--bg-subtle)]"
                            : "border-[var(--border-line)] hover:border-[var(--text-primary)]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <strong>{addr.address_type || addr.label || "Address"}</strong>
                          {addr.is_default && <Badge variant="success">Default</Badge>}
                        </div>
                        <p className="mt-1 font-semibold">{addr.recipient_name} · {addr.phone}</p>
                        <p className="mt-0.5 text-[var(--text-muted)]">
                          {addr.address_line_1}, {addr.city}, {addr.state} — {addr.pincode}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                <TextInput
                  label="Recipient Full Name *"
                  value={form.recipient_name}
                  error={fieldErrors.recipient_name}
                  onChange={(e) => setForm((p) => ({ ...p, recipient_name: e.target.value }))}
                />
                <TextInput label="Account Email" value={user?.email || ""} disabled />
                <TextInput
                  label="Phone Number *"
                  value={form.phone}
                  error={fieldErrors.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <TextInput
                  label="House / Building *"
                  value={form.house_building}
                  error={fieldErrors.house_building}
                  onChange={(e) => setForm((p) => ({ ...p, house_building: e.target.value }))}
                />
                <TextInput
                  label="Street / Road"
                  value={form.street}
                  onChange={(e) => setForm((p) => ({ ...p, street: e.target.value }))}
                />
                <TextInput
                  label="Area / Landmark"
                  value={form.area}
                  onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <TextInput
                  label="City *"
                  value={form.city}
                  error={fieldErrors.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                />
                <TextInput
                  label="State *"
                  value={form.state}
                  error={fieldErrors.state}
                  onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                />
                <TextInput
                  label="PIN Code *"
                  value={form.pincode}
                  error={fieldErrors.pincode}
                  onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
                />
                <SelectInput
                  label="Address Type"
                  value={form.address_type}
                  onChange={(e) => setForm((p) => ({ ...p, address_type: e.target.value }))}
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </SelectInput>
              </div>

              {!selectedAddressId && (
                <CheckboxInput
                  label="Save this delivery address to my profile"
                  checked={saveNewAddress}
                  onChange={(e) => setSaveNewAddress(e.target.checked)}
                />
              )}

              <div className="grid gap-4 border-t border-[var(--border-line)] pt-5 sm:grid-cols-2">
                {zones.length > 0 && (
                  <SelectInput
                    label="Delivery Zone"
                    value={selectedZoneId}
                    onChange={(e) => setSelectedZoneId(e.target.value)}
                  >
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.zone_name} — {formatInr(z.shipping_charge_inr)}{" "}
                        {z.estimated_delivery_text ? `(${z.estimated_delivery_text})` : ""}
                      </option>
                    ))}
                  </SelectInput>
                )}

                <SelectInput
                  label="Payment Method"
                  value={form.payment_method}
                  onChange={(e) => setForm((p) => ({ ...p, payment_method: e.target.value }))}
                >
                  <option value="razorpay_upi">UPI (Razorpay)</option>
                  <option value="razorpay_card">Debit / Credit Card (Razorpay)</option>
                  <option value="razorpay_netbanking">Net Banking (Razorpay)</option>
                  {codEnabled && <option value="cod">Cash on Delivery (COD)</option>}
                </SelectInput>
              </div>

              {form.payment_method !== "cod" && settingsLoaded && razorpayConfigured && (
                <div className="flex items-start gap-2.5 border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 p-3 text-xs">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
                  <span>
                    <strong>Razorpay Checkout Active ({settings?.operational_config?.payments?.razorpay_mode === "live" ? "Live" : "Test Mode"}):</strong> Clicking{" "}
                    <strong>Pay with Razorpay</strong> will open the secure Razorpay payment popup before confirming your order.
                  </span>
                </div>
              )}

              {form.payment_method !== "cod" && settingsLoaded && !razorpayConfigured && (
                <div className="flex items-start gap-2.5 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-muted)]">
                  <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                  <span>
                    <strong>Razorpay Gateway Disabled:</strong> Enable Razorpay Checkout and set a Public Key ID in Admin Settings, or switch Payment Method to Cash on Delivery (COD).
                  </span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Customer GSTIN (Optional for B2B Tax Invoice)"
                  placeholder="e.g. 29ABCDE1234F1Z5"
                  value={form.customer_gstin}
                  error={fieldErrors.customer_gstin}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, customer_gstin: e.target.value.toUpperCase() }))
                  }
                />
                <TextArea
                  label="Delivery Notes (Optional)"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                />
              </div>
            </form>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
            <p className="editorial-label text-[var(--text-muted)]">Order Summary</p>

            {/* Promo Code Field */}
            {!cartOnly && (
              <div className="border-b border-[var(--border-line)] pb-4">
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <TextInput
                      label="Promo / Offer Code"
                      placeholder="Enter promo code"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value);
                        setPromoError(null);
                      }}
                    />
                  </div>
                  <Button
                    size="md"
                    variant="secondary"
                    loading={applyingPromo}
                    onClick={handleApplyPromo}
                  >
                    <Tag className="h-3.5 w-3.5" />
                    Apply
                  </Button>
                </div>
                {promoError && <p className="mt-1 text-xs text-[var(--color-error)]">{promoError}</p>}
                {appliedPromo && (
                  <p className="mt-1 text-xs font-medium text-[var(--color-success)]">
                    Applied {appliedPromo.code}: −{formatInr(appliedPromo.discountAmount)}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Items Subtotal</span>
                <span>{formatInr(subtotalInr)}</span>
              </div>
              {mrpSavingsInr > 0 && (
                <div className="flex justify-between text-xs text-[var(--color-success)]">
                  <span>MRP Product Savings</span>
                  <span>−{formatInr(mrpSavingsInr)}</span>
                </div>
              )}
              {promoDiscount > 0 && (
                <div className="flex justify-between text-xs text-[var(--color-success)]">
                  <span>Promo Discount</span>
                  <span>−{formatInr(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Delivery Charge</span>
                <span>{shippingCharge === 0 ? "Free / ₹0" : formatInr(shippingCharge)}</span>
              </div>
              {settings?.is_gst_registered ? (
                !gstBreakdown.isInterState ? (
                  <>
                    <div className="flex justify-between text-xs text-[var(--text-muted)]">
                      <span>CGST (Intra-State)</span>
                      <span>{formatInr(gstBreakdown.cgstTotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-[var(--text-muted)]">
                      <span>SGST (Intra-State)</span>
                      <span>{formatInr(gstBreakdown.sgstTotal)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-xs text-[var(--text-muted)]">
                    <span>IGST (Inter-State)</span>
                    <span>{formatInr(gstBreakdown.igstTotal)}</span>
                  </div>
                )
              ) : (
                <div className="flex justify-between text-xs text-[var(--text-muted)]">
                  <span>GST (Non-GST Seller)</span>
                  <span>{formatInr(0)}</span>
                </div>
              )}
              {settings?.is_gst_registered && settings?.is_gst_inclusive && (
                <p className="text-[11px] text-[var(--text-muted)]">
                  Prices shown are GST-inclusive; tax component is included in item prices.
                </p>
              )}
              <div className="flex justify-between border-t border-[var(--border-line)] pt-2 text-base font-extrabold">
                <span>Total Payable</span>
                <span>{formatInr(grandTotal)}</span>
              </div>
            </div>

            {cartOnly ? (
              <Link to="/checkout" className="block">
                <Button size="lg" className="w-full" disabled={hasAvailabilityIssue}>
                  Proceed to Checkout
                </Button>
              </Link>
            ) : (
              <Button
                type="submit"
                form="checkout-form"
                size="lg"
                className="w-full"
                loading={submitting}
                disabled={hasAvailabilityIssue || (form.payment_method !== "cod" && !settingsLoaded)}
              >
                {form.payment_method !== "cod" && razorpayConfigured
                  ? `Pay with Razorpay (${formatInr(grandTotal)})`
                  : `Confirm & Place Order (${formatInr(grandTotal)})`}
              </Button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
