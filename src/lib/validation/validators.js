import {
  findExcludedFreshTerm,
  getPublishReadinessIssues,
} from "@/lib/utilities/skuGenerator";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export function validateEmail(email) {
  return EMAIL_REGEX.test(String(email || "").trim());
}

export function validateProductInput(data) {
  const errors = {};
  if (!String(data.name || "").trim()) errors.name = "Product name is required.";
  if (!String(data.slug || "").trim()) errors.slug = "Slug is required.";
  if (!String(data.sku || "").trim()) errors.sku = "SKU is required.";
  if (!String(data.category_id || "").trim()) errors.category_id = "Category is required.";

  const excluded = findExcludedFreshTerm(
    `${data.name || ""} ${data.short_description || ""} ${data.description || ""}`,
  );
  if (excluded) {
    errors.name = `Excluded product type ("${excluded}"): only shelf-stable packaged snacks and dry noodles are permitted.`;
  }

  const mrp = Number(data.mrp_inr);
  const selling = Number(data.selling_price_inr);
  if (!Number.isFinite(mrp) || mrp < 0) {
    errors.mrp_inr = "MRP must be a non-negative number.";
  }
  if (!Number.isFinite(selling) || selling < 0) {
    errors.selling_price_inr = "Selling price must be a non-negative number.";
  }
  if (Number.isFinite(mrp) && Number.isFinite(selling) && mrp > 0 && selling > mrp) {
    errors.selling_price_inr = "Selling price cannot exceed MRP.";
  }

  if (data.status === "active") {
    const readinessIssues = getPublishReadinessIssues(data);
    if (readinessIssues.length > 0) {
      errors.status = readinessIssues[0];
    }
  }
  return errors;
}

export function validateVariantInput(data) {
  const errors = {};
  if (!String(data.variant_name || "").trim()) errors.variant_name = "Variant name is required.";
  if (!String(data.sku || "").trim()) errors.sku = "Variant SKU is required.";
  const mrp = Number(data.mrp_inr);
  const selling = Number(data.selling_price_inr);
  if (!Number.isFinite(mrp) || mrp < 0) errors.mrp_inr = "MRP must be 0 or greater.";
  if (!Number.isFinite(selling) || selling < 0) {
    errors.selling_price_inr = "Selling price must be 0 or greater.";
  }
  if (Number.isFinite(mrp) && Number.isFinite(selling) && mrp > 0 && selling > mrp) {
    errors.selling_price_inr = "Selling price cannot exceed MRP.";
  }
  if (data.multipack_quantity !== "" && data.multipack_quantity != null) {
    const mp = Number(data.multipack_quantity);
    if (!Number.isInteger(mp) || mp <= 0) {
      errors.multipack_quantity = "Multipack quantity must be a positive integer.";
    }
  }
  return errors;
}

export function validateCategoryInput(data, editingId = null) {
  const errors = {};
  if (!String(data.name || "").trim()) errors.name = "Category name is required.";
  if (!String(data.slug || "").trim()) errors.slug = "Category slug is required.";
  if (editingId && data.parent_id === editingId) {
    errors.parent_id = "A category cannot be its own parent.";
  }
  return errors;
}

export function validateBrandInput(data) {
  const errors = {};
  if (!String(data.name || "").trim()) errors.name = "Brand name is required.";
  if (!String(data.slug || "").trim()) errors.slug = "Brand slug is required.";
  if (data.website_url && !/^https?:\/\//i.test(data.website_url.trim())) {
    errors.website_url = "Website URL must start with http:// or https://.";
  }
  return errors;
}

export function validateSupplierInput(data) {
  const errors = {};
  if (!String(data.name || "").trim()) errors.name = "Supplier name is required.";
  if (data.email && !validateEmail(data.email)) {
    errors.email = "Enter a valid supplier email address.";
  }
  if (data.gstin && !GSTIN_REGEX.test(data.gstin.trim().toUpperCase())) {
    errors.gstin = "Enter a valid 15-character Indian GSTIN.";
  }
  return errors;
}

export function validateInventoryAdjustment(data) {
  const errors = {};
  if (!data.variant_id) errors.variant_id = "Select a product variant.";
  const delta = Number(data.quantity_change);
  if (!Number.isInteger(delta) || delta === 0) {
    errors.quantity_change = "Quantity change must be a non-zero integer.";
  }
  if (!String(data.reason || "").trim()) {
    errors.reason = "A reason is required for every inventory movement.";
  }
  return errors;
}

export function validateBatchInput(data) {
  const errors = {};
  if (!data.variant_id) errors.variant_id = "Select a product variant.";
  if (!String(data.batch_number || "").trim()) errors.batch_number = "Batch/lot number is required.";
  const qty = Number(data.initial_quantity);
  if (!Number.isInteger(qty) || qty < 0) {
    errors.initial_quantity = "Initial quantity must be a non-negative integer.";
  }
  if (data.manufactured_date && data.expiry_date && data.expiry_date < data.manufactured_date) {
    errors.expiry_date = "Expiry date cannot be earlier than manufacturing date.";
  }
  return errors;
}

export function validatePromotionInput(data) {
  const errors = {};
  if (!String(data.name || "").trim()) errors.name = "Campaign name is required.";
  const value = Number(data.discount_value);
  if (!Number.isFinite(value) || value <= 0) {
    errors.discount_value = "Discount value must be greater than 0.";
  }
  if (data.discount_type === "percentage" && value > 100) {
    errors.discount_value = "Percentage discount cannot exceed 100%.";
  }
  if (!data.starts_at) errors.starts_at = "Start date/time is required.";
  if (!data.ends_at) errors.ends_at = "End date/time is required.";
  if (data.starts_at && data.ends_at && new Date(data.ends_at) < new Date(data.starts_at)) {
    errors.ends_at = "End date must be on or after the start date.";
  }
  return errors;
}

export function validateTaxRateInput(data) {
  const errors = {};
  if (!String(data.name || "").trim()) errors.name = "Tax name is required.";
  const total = Number(data.total_rate_percent);
  const cgst = Number(data.cgst_percent || 0);
  const sgst = Number(data.sgst_percent || 0);
  const igst = Number(data.igst_percent || 0);
  if (!Number.isFinite(total) || total < 0 || total > 100) {
    errors.total_rate_percent = "Total tax rate must be between 0 and 100.";
  }
  if (cgst < 0 || sgst < 0 || igst < 0) {
    errors.cgst_percent = "Tax components cannot be negative.";
  }
  return errors;
}

export function validateShippingZoneInput(data) {
  const errors = {};
  if (!String(data.zone_name || "").trim()) errors.zone_name = "Zone name is required.";
  const charge = Number(data.shipping_charge_inr);
  if (!Number.isFinite(charge) || charge < 0) {
    errors.shipping_charge_inr = "Shipping charge must be 0 or greater.";
  }
  if (
    data.free_shipping_threshold_inr !== "" &&
    data.free_shipping_threshold_inr != null &&
    Number(data.free_shipping_threshold_inr) < 0
  ) {
    errors.free_shipping_threshold_inr = "Free-shipping threshold cannot be negative.";
  }
  return errors;
}

export function validateBannerInput(data) {
  const errors = {};
  if (!String(data.title || "").trim()) errors.title = "Banner title is required.";
  if (!String(data.desktop_image_url || "").trim()) {
    errors.desktop_image_url = "Desktop banner image is required.";
  }
  if (data.starts_at && data.ends_at && new Date(data.ends_at) < new Date(data.starts_at)) {
    errors.ends_at = "End date must be after start date.";
  }
  return errors;
}

export function validateWebsiteSettingsInput(data) {
  const errors = {};
  if (!String(data.brand_name || "").trim()) errors.brand_name = "Brand name is required.";
  if (data.support_email && !validateEmail(data.support_email)) {
    errors.support_email = "Enter a valid support email.";
  }
  if (data.is_gst_registered && data.gstin && !GSTIN_REGEX.test(data.gstin.trim().toUpperCase())) {
    errors.gstin = "Enter a valid 15-character GSTIN.";
  }
  return errors;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validateStaffInput(
  data,
  { requirePassword = false, requireUuid = false } = {},
) {
  const errors = {};
  const fullName = String(data?.full_name || "").trim();
  const email = String(data?.email || "").trim();
  const phone = String(data?.phone || "").trim();
  const password = String(data?.password || "");

  if (fullName.length < 2) {
    errors.full_name = "Full name must be at least 2 characters.";
  }
  if (!validateEmail(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (phone) {
    const digits = phone.replace(/[\s+\-()]/g, "");
    if (!/^\d{7,15}$/.test(digits)) {
      errors.phone = "Enter a valid phone number (7 to 15 digits).";
    }
  }
  if (!String(data?.role_id || "").trim()) {
    errors.role_id = "Select a staff role.";
  }
  if (requirePassword && password.length < 8) {
    errors.password = "Temporary password must be at least 8 characters.";
  }
  if (requireUuid && !UUID_REGEX.test(String(data?.auth_user_id || "").trim())) {
    errors.auth_user_id = "Enter a valid Supabase Auth user UUID.";
  }
  return errors;
}

export function validateCustomerRegistration(data) {
  const errors = {};
  const fullName = String(data?.full_name || "").trim();
  const email = String(data?.email || "").trim();
  const phone = String(data?.phone || "").trim();
  const password = String(data?.password || "");
  const confirmPassword = String(data?.confirm_password || "");

  if (fullName.length < 2) {
    errors.full_name = "Full name must be at least 2 characters.";
  }
  if (!validateEmail(email)) {
    errors.email = "Enter a valid email address.";
  }
  const phoneDigits = phone.replace(/[\s+\-()]/g, "");
  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (!/^\d{10,15}$/.test(phoneDigits)) {
    errors.phone = "Enter a valid phone number (10 to 15 digits).";
  }
  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = "Password must include at least one letter and one number.";
  }
  if (confirmPassword !== password) {
    errors.confirm_password = "Passwords do not match.";
  }
  if (!data?.terms_accepted) {
    errors.terms_accepted = "You must accept the Terms and Conditions to create an account.";
  }
  return errors;
}

export function validateAddressInput(data) {
  const errors = {};
  if (String(data?.recipient_name || "").trim().length < 2) {
    errors.recipient_name = "Recipient full name is required.";
  }
  const digits = String(data?.phone || "").replace(/[\s+\-()]/g, "");
  if (!/^\d{10,15}$/.test(digits)) {
    errors.phone = "Enter a valid 10–15 digit phone number.";
  }
  if (!String(data?.house_building || data?.address_line_1 || "").trim()) {
    errors.house_building = "House / Building or Street address is required.";
  }
  if (!String(data?.city || "").trim()) {
    errors.city = "City is required.";
  }
  if (!String(data?.state || "").trim()) {
    errors.state = "State is required.";
  }
  if (!/^\d{6}$/.test(String(data?.pincode || "").trim())) {
    errors.pincode = "Enter a valid 6-digit Indian PIN code.";
  }
  return errors;
}
