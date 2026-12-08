import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  FileText,
  HelpCircle,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  Truck,
  User,
  XCircle,
} from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { StatePanel } from "@/components/common/StatePanel";
import {
  CheckboxInput,
  PasswordInput,
  SelectInput,
  TextArea,
  TextInput,
} from "@/components/forms/FormField";
import { useAuth } from "@/features/authentication/AuthContext";
import { CustomerSupportPanel } from "@/features/storefront/CustomerSupportPage";
import { formatDateTime, formatInr } from "@/lib/utilities/format";
import { validateAddressInput } from "@/lib/validation/validators";
import {
  deleteCustomerAddress,
  fetchCustomerAddresses,
  resendCustomerSignupVerification,
  saveCustomerAddress,
  setDefaultCustomerAddress,
  updateCustomerPassword,
} from "@/services/customerAuthService";
import {
  cancelCustomerOrder,
  fetchCustomerOrdersDetailed,
  listCustomerNotifications,
  markAllCustomerNotificationsRead,
  markCustomerNotificationRead,
} from "@/services/customerPortalService";
import { buildPrintableInvoiceHtml } from "@/services/invoiceService";
import { fetchStorefrontSettings } from "@/services/storefrontService";

const TRACKING_STEPS = [
  { key: "pending", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "packed", label: "Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

export function CustomerAccountPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    user,
    customerProfile,
    passwordRecoveryMode,
    setPasswordRecoveryMode,
    refreshCustomerProfile,
    loading: authLoading,
    logout,
  } = useAuth();

  const initialTab = searchParams.get("tab") || "orders";
  const [accountTab, setAccountTab] = useState(initialTab);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [settings, setSettings] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);

  // Order detail / cancel modals
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");

  // Profile & password forms
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // Address form
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrErrors, setAddrErrors] = useState({});
  const [addressForm, setAddressForm] = useState({
    address_type: "Home",
    recipient_name: "",
    phone: "",
    house_building: "",
    street: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    is_default: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const isRecoveryActive = passwordRecoveryMode || searchParams.get("mode") === "recovery";

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t && ["orders", "profile", "addresses", "notifications", "support", "security"].includes(t)) {
      setAccountTab(t);
    }
    if (searchParams.get("verified") === "1") {
      setFeedback("Your email address is verified and your customer account is active.");
    }
  }, [searchParams]);

  const switchTab = (next) => {
    setAccountTab(next);
    setError(null);
    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);
      sp.set("tab", next);
      return sp;
    });
  };

  const loadAccountData = useCallback(async () => {
    if (!user) return;
    setDataLoading(true);
    try {
      const cp = customerProfile || (await refreshCustomerProfile());
      const [ordList, addrList, notifList, st] = await Promise.all([
        fetchCustomerOrdersDetailed().catch(() => []),
        cp?.id ? fetchCustomerAddresses(cp.id) : Promise.resolve([]),
        listCustomerNotifications(40).catch(() => []),
        fetchStorefrontSettings().catch(() => null),
      ]);
      setOrders(ordList || []);
      setAddresses(addrList || []);
      setNotifications(notifList || []);
      setSettings(st);
      setProfileName(cp?.full_name || user.user_metadata?.full_name || "");
      setProfilePhone(cp?.phone || user.user_metadata?.phone || "");
    } finally {
      setDataLoading(false);
    }
  }, [user, customerProfile, refreshCustomerProfile]);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  const handleResendVerification = async () => {
    if (!user?.email) return;
    setSubmitting(true);
    setError(null);
    try {
      await resendCustomerSignupVerification(user.email);
      setFeedback(`Verification email re-sent to ${user.email}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await updateCustomerPassword(newPassword);
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordRecoveryMode(false);
      if (searchParams.get("mode") === "recovery") {
        searchParams.delete("mode");
        setSearchParams(searchParams, { replace: true });
      }
      setFeedback("Your password has been updated securely.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setSubmitting(true);
    try {
      await refreshCustomerProfile({ fullName: profileName, phone: profilePhone });
      setFeedback("Profile details updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!customerProfile?.id) {
      setError("Customer profile is still initializing.");
      return;
    }
    const errs = validateAddressInput(addressForm);
    setAddrErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    setError(null);
    try {
      await saveCustomerAddress(customerProfile.id, addressForm);
      setShowAddressForm(false);
      setAddrErrors({});
      setAddressForm({
        address_type: "Home",
        recipient_name: "",
        phone: "",
        house_building: "",
        street: "",
        area: "",
        city: "",
        state: "",
        pincode: "",
        is_default: false,
      });
      await loadAccountData();
      setFeedback("Saved delivery address added.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelOrder = async (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    setSubmitting(true);
    setError(null);
    try {
      await cancelCustomerOrder(cancelTarget.id, cancelReason);
      setFeedback(`Order ${cancelTarget.order_number} cancelled and inventory restored.`);
      setCancelTarget(null);
      setCancelReason("");
      await loadAccountData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintInvoice = (ord) => {
    const invoicePayload = ord.invoice || {
      invoice_number: `REC-${ord.order_number}`,
      issued_at: ord.created_at,
      is_gst_invoice: Boolean(settings?.is_gst_registered && settings?.gstin),
      seller_gstin_snapshot: settings?.gstin || null,
      seller_state_snapshot: settings?.business_state || null,
      customer_gstin_snapshot: ord.customer_gstin || null,
      place_of_supply_state:
        ord.place_of_supply_state || ord.delivery_address_snapshot?.state || null,
      customer_name_snapshot: ord.customer_name_snapshot,
      customer_email_snapshot: ord.customer_email_snapshot,
      billing_address_snapshot: ord.delivery_address_snapshot,
      subtotal_inr: ord.subtotal_inr,
      discount_amount_inr: ord.discount_amount_inr,
      shipping_charge_inr: ord.shipping_charge_inr,
      cgst_amount_inr: ord.cgst_amount_inr,
      sgst_amount_inr: ord.sgst_amount_inr,
      igst_amount_inr: ord.igst_amount_inr,
      total_tax_inr: ord.tax_amount_inr,
      total_amount_inr: ord.total_amount_inr,
      line_items_snapshot: ord.order_items || [],
    };
    const html = buildPrintableInvoiceHtml(invoicePayload, settings || {});
    const win = window.open("", "_blank", "noopener,noreferrer");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/login", { replace: true, state: { signedOut: true } });
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <StatePanel kind="loading" title="Loading customer workspace..." />
      </div>
    );
  }

  if (user && isRecoveryActive) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
          <p className="editorial-label text-[var(--text-muted)]">Account Recovery</p>
          <h1 className="mt-1 text-2xl font-extrabold uppercase tracking-tight">Set New Password</h1>
          {error && (
            <div role="alert" className="mt-4 border border-[var(--color-error)] p-3 text-xs text-[var(--color-error)]">
              {error}
            </div>
          )}
          <form onSubmit={handleUpdatePassword} className="mt-5 space-y-4">
            <PasswordInput
              label="New Password (min 8 chars) *"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <PasswordInput
              label="Confirm New Password *"
              required
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
            />
            <Button type="submit" className="w-full" loading={submitting}>
              Update Password
            </Button>
          </form>
        </div>
      </div>
    );
  }

  const unreadNotifs = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-line)] pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="editorial-label text-[var(--text-muted)]">Customer Account</p>
            <Badge variant={user?.email_confirmed_at ? "success" : "warning"}>
              {user?.email_confirmed_at ? "Email Verified" : "Verification Pending"}
            </Badge>
            <Badge variant="dark">Customer</Badge>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold uppercase tracking-tight">
            {customerProfile?.full_name || user?.email}
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            {user?.email} {customerProfile?.phone ? `· ${customerProfile.phone}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!user?.email_confirmed_at && (
            <Button size="sm" variant="secondary" onClick={handleResendVerification} loading={submitting}>
              Resend Verification Email
            </Button>
          )}
          <Button variant="secondary" onClick={handleSignOut}>
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </Button>
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 border border-[var(--color-error)] p-3 text-xs text-[var(--color-error)]">
          {error}
        </div>
      )}
      {feedback && (
        <div role="status" className="mb-4 flex items-center gap-2 border border-[var(--color-success)] p-3 text-xs text-[var(--color-success)]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Customer Hub Navigation Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Button size="sm" variant={accountTab === "orders" ? "primary" : "secondary"} onClick={() => switchTab("orders")}>
          <Package className="h-4 w-4" />
          My Orders ({orders.length})
        </Button>
        <Button size="sm" variant={accountTab === "profile" ? "primary" : "secondary"} onClick={() => switchTab("profile")}>
          <User className="h-4 w-4" />
          Profile
        </Button>
        <Button size="sm" variant={accountTab === "addresses" ? "primary" : "secondary"} onClick={() => switchTab("addresses")}>
          <MapPin className="h-4 w-4" />
          Addresses ({addresses.length})
        </Button>
        <Button size="sm" variant={accountTab === "notifications" ? "primary" : "secondary"} onClick={() => switchTab("notifications")}>
          <Bell className="h-4 w-4" />
          Notifications {unreadNotifs > 0 ? `(${unreadNotifs})` : ""}
        </Button>
        <Button size="sm" variant={accountTab === "support" ? "primary" : "secondary"} onClick={() => switchTab("support")}>
          <HelpCircle className="h-4 w-4" />
          Support
        </Button>
        <Button size="sm" variant={accountTab === "security" ? "primary" : "secondary"} onClick={() => switchTab("security")}>
          <KeyRound className="h-4 w-4" />
          Password
        </Button>
      </div>

      {accountTab === "orders" && (
        <>
          {dataLoading ? (
            <StatePanel kind="loading" title="Loading order history & tracking..." />
          ) : orders.length === 0 ? (
            <StatePanel
              kind="empty"
              title="No orders placed yet"
              description="Explore our packaged snacks, chips, ramen, and international treats."
            />
          ) : (
            <div className="space-y-5">
              {orders.map((ord) => {
                const canCancel = ["pending", "confirmed", "processing"].includes(ord.order_status);
                const currentStepIdx = TRACKING_STEPS.findIndex((s) => s.key === ord.order_status);
                return (
                  <div key={ord.id} className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-line)] pb-3">
                      <div>
                        <p className="text-base font-extrabold">{ord.order_number}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          Placed {formatDateTime(ord.created_at)} · Payment Method:{" "}
                          <span className="uppercase">{ord.payment_method.replace(/_/g, " ")}</span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={statusToBadgeVariant(ord.order_status)}>
                          {ord.order_status.replace(/_/g, " ")}
                        </Badge>
                        <Badge variant={statusToBadgeVariant(ord.payment_status)}>
                          Pay: {ord.payment_status.replace(/_/g, " ")}
                        </Badge>
                        <span className="ml-1 text-base font-extrabold">{formatInr(ord.total_amount_inr)}</span>
                      </div>
                    </div>

                    {/* Visual Order Tracking Progress */}
                    {ord.order_status !== "cancelled" ? (
                      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-7">
                        {TRACKING_STEPS.map((step, idx) => {
                          const reached = currentStepIdx >= idx;
                          return (
                            <div
                              key={step.key}
                              className={`border px-2 py-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.06em] ${
                                reached
                                  ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-surface)]"
                                  : "border-[var(--border-line)] text-[var(--text-muted)]"
                              }`}
                            >
                              {step.label}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="border border-[var(--color-error)]/40 bg-[var(--color-error)]/5 px-3 py-2 text-xs text-[var(--color-error)]">
                        <strong>Cancelled:</strong> {ord.cancellation_reason || "Order cancelled"}
                      </div>
                    )}

                    {/* Line Items & Shipment Details */}
                    <div className="grid gap-4 text-xs sm:grid-cols-2">
                      <div className="space-y-1">
                        <p className="editorial-label text-[var(--text-muted)]">Items</p>
                        {(ord.order_items || []).map((it) => (
                          <p key={it.id}>
                            {it.quantity} × <strong>{it.product_name_snapshot}</strong> ({it.variant_description_snapshot}) —{" "}
                            {formatInr(it.line_total_inr)}
                          </p>
                        ))}
                      </div>
                      <div className="space-y-1">
                        <p className="editorial-label flex items-center gap-1 text-[var(--text-muted)]">
                          <Truck className="h-3.5 w-3.5" /> Delivery & Shipment
                        </p>
                        <p className="text-[var(--text-muted)]">
                          {ord.delivery_address_snapshot?.address_line_1},{" "}
                          {ord.delivery_address_snapshot?.city}, {ord.delivery_address_snapshot?.state} —{" "}
                          {ord.delivery_address_snapshot?.pincode}
                        </p>
                        {ord.shipment && (
                          <p className="font-medium">
                            Courier: {ord.shipment.courier_provider || "Assigned"}{" "}
                            {ord.shipment.tracking_number ? `· AWB: ${ord.shipment.tracking_number}` : ""}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border-line)] pt-3">
                      <Button size="sm" variant="secondary" onClick={() => handlePrintInvoice(ord)}>
                        <FileText className="h-3.5 w-3.5" />
                        {ord.invoice ? "Download GST Invoice" : "View Order Receipt"}
                      </Button>
                      {canCancel && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            setCancelTarget(ord);
                            setCancelReason("");
                          }}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel Order
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {accountTab === "profile" && (
        <form onSubmit={handleSaveProfile} className="max-w-lg space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
          <p className="editorial-label text-[var(--text-muted)]">Personal Profile</p>
          <TextInput label="Registered Email" value={user?.email || ""} disabled hint="Email changes require account verification procedures." />
          <TextInput label="Full Name *" required value={profileName} onChange={(e) => setProfileName(e.target.value)} />
          <TextInput label="Phone Number" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} />
          <Button type="submit" loading={submitting}>
            Save Profile
          </Button>
        </form>
      )}

      {accountTab === "addresses" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setShowAddressForm((v) => !v)}>
              <Plus className="h-4 w-4" />
              {showAddressForm ? "Hide Form" : "Add Delivery Address"}
            </Button>
          </div>

          {showAddressForm && (
            <form onSubmit={handleAddAddress} className="space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6" noValidate>
              <div className="grid gap-4 sm:grid-cols-3">
                <SelectInput
                  label="Address Type"
                  value={addressForm.address_type}
                  onChange={(e) => setAddressForm((p) => ({ ...p, address_type: e.target.value }))}
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </SelectInput>
                <TextInput
                  label="Full Name *"
                  required
                  value={addressForm.recipient_name}
                  error={addrErrors.recipient_name}
                  onChange={(e) => setAddressForm((p) => ({ ...p, recipient_name: e.target.value }))}
                />
                <TextInput
                  label="Phone Number *"
                  required
                  value={addressForm.phone}
                  error={addrErrors.phone}
                  onChange={(e) => setAddressForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <TextInput
                  label="House / Building *"
                  required
                  value={addressForm.house_building}
                  error={addrErrors.house_building}
                  onChange={(e) => setAddressForm((p) => ({ ...p, house_building: e.target.value }))}
                />
                <TextInput
                  label="Street / Road"
                  value={addressForm.street}
                  onChange={(e) => setAddressForm((p) => ({ ...p, street: e.target.value }))}
                />
                <TextInput
                  label="Area / Landmark"
                  value={addressForm.area}
                  onChange={(e) => setAddressForm((p) => ({ ...p, area: e.target.value }))}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <TextInput
                  label="City *"
                  required
                  value={addressForm.city}
                  error={addrErrors.city}
                  onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))}
                />
                <TextInput
                  label="State *"
                  required
                  value={addressForm.state}
                  error={addrErrors.state}
                  onChange={(e) => setAddressForm((p) => ({ ...p, state: e.target.value }))}
                />
                <TextInput
                  label="PIN Code *"
                  required
                  value={addressForm.pincode}
                  error={addrErrors.pincode}
                  onChange={(e) => setAddressForm((p) => ({ ...p, pincode: e.target.value }))}
                />
              </div>
              <CheckboxInput
                label="Set as default delivery address"
                checked={addressForm.is_default}
                onChange={(e) => setAddressForm((p) => ({ ...p, is_default: e.target.checked }))}
              />
              <Button type="submit" loading={submitting}>
                Save Address
              </Button>
            </form>
          )}

          {addresses.length === 0 ? (
            <StatePanel kind="empty" title="No saved addresses" description="Save an Indian delivery address for faster checkout." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {addresses.map((a) => (
                <div key={a.id} className="flex items-start justify-between border border-[var(--border-line)] bg-[var(--bg-surface)] p-4 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <strong>{a.address_type || a.label || "Home"}</strong>
                      {a.is_default && <Badge variant="success">Default</Badge>}
                    </div>
                    <p className="mt-1 font-semibold">{a.recipient_name} · {a.phone}</p>
                    <p className="mt-1 text-[var(--text-muted)]">
                      {a.address_line_1} {a.address_line_2 || ""}, {a.city}, {a.state} — {a.pincode}
                    </p>
                    {!a.is_default && customerProfile?.id && (
                      <button
                        type="button"
                        onClick={async () => {
                          await setDefaultCustomerAddress(customerProfile.id, a.id);
                          await loadAccountData();
                        }}
                        className="mt-2 font-semibold uppercase tracking-[0.08em] underline"
                      >
                        Make Default
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="Delete address"
                    onClick={async () => {
                      await deleteCustomerAddress(a.id);
                      await loadAccountData();
                    }}
                    className="p-1 text-[var(--color-error)] hover:opacity-80"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {accountTab === "notifications" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4 text-xs">
            <span>
              In-app notifications track registration, orders, payments, shipments, and cancellations automatically.
            </span>
            {unreadNotifs > 0 && customerProfile?.id && (
              <Button
                size="sm"
                variant="secondary"
                onClick={async () => {
                  await markAllCustomerNotificationsRead(customerProfile.id);
                  await loadAccountData();
                }}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark All Read
              </Button>
            )}
          </div>

          {notifications.length === 0 ? (
            <StatePanel
              kind="empty"
              title="No customer notifications yet"
              description="Updates appear automatically when you place orders or when order/payment/delivery statuses change."
            />
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`flex flex-wrap items-start justify-between gap-3 border p-4 text-xs ${
                    n.is_read
                      ? "border-[var(--border-line)] bg-[var(--bg-surface)] opacity-80"
                      : "border-[var(--text-primary)] bg-[var(--bg-surface)]"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={n.is_read ? "muted" : "dark"}>{n.category}</Badge>
                      <span className="font-bold">{n.title}</span>
                    </div>
                    <p className="mt-1 text-[var(--text-muted)]">{n.message}</p>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {formatDateTime(n.created_at)}
                    </p>
                  </div>
                  {!n.is_read && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        await markCustomerNotificationRead(n.id);
                        await loadAccountData();
                      }}
                    >
                      Mark Read
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {accountTab === "support" && <CustomerSupportPanel embedded initialOrders={orders} />}

      {accountTab === "security" && (
        <form onSubmit={handleUpdatePassword} className="max-w-lg space-y-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
          <p className="editorial-label text-[var(--text-muted)]">Change Password</p>
          <PasswordInput
            label="New Password (min 8 chars) *"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <PasswordInput
            label="Confirm Password *"
            required
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
          />
          <Button type="submit" loading={submitting}>
            Update Password
          </Button>
        </form>
      )}

      {/* Cancel Order Modal */}
      <Modal
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title={`Cancel Order ${cancelTarget?.order_number || ""}`}
      >
        {cancelTarget && (
          <form onSubmit={handleCancelOrder} className="space-y-4">
            <p className="text-xs text-[var(--text-muted)]">
              Cancelling order <strong>{cancelTarget.order_number}</strong> restores reserved stock back to inventory. This action cannot be undone.
            </p>
            <TextArea
              label="Cancellation Reason *"
              rows={3}
              required
              placeholder="e.g. Ordered incorrect quantity or delivery delay"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setCancelTarget(null)}>
                Keep Order
              </Button>
              <Button type="submit" variant="danger" loading={submitting}>
                Confirm Cancellation
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
