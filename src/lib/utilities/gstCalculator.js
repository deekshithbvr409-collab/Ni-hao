/**
 * Deterministic Indian GST & Shipping Zone Calculator matching PostgreSQL `012`.
 */

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export const GST_SLABS = [0, 5, 12, 18, 28];

export const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export function isValidGstin(value) {
  const clean = String(value || "").trim().toUpperCase();
  if (!clean) return true; // Optional unless required
  return GSTIN_PATTERN.test(clean);
}

/**
 * Matches an active shipping zone by customer PIN prefix first, then State.
 */
export function matchShippingZone({ zones = [], pincode = "", state = "" } = {}) {
  const activeZones = (zones || []).filter((z) => z.is_active !== false);
  const cleanPin = String(pincode || "").trim();
  const cleanState = String(state || "").trim().toLowerCase();

  if (cleanPin) {
    const pinMatch = activeZones.find((z) =>
      (z.pincode_prefixes || []).some((pref) => {
        const p = String(pref || "").trim();
        return p && cleanPin.startsWith(p);
      }),
    );
    if (pinMatch) return pinMatch;
  }

  if (cleanState) {
    const stateMatch = activeZones.find((z) =>
      (z.states || []).some((st) => String(st || "").trim().toLowerCase() === cleanState),
    );
    if (stateMatch) return stateMatch;
  }

  return null;
}

/**
 * Calculates Indian GST (CGST+SGST for intra-state vs IGST for inter-state),
 * proportional discount allocation, and inclusive/exclusive taxable values.
 */
export function calculateGstOrderBreakdown({
  items = [],
  discountAmountInr = 0,
  shippingChargeInr = 0,
  isGstRegistered = false,
  isGstInclusive = false,
  sellerState = "",
  customerState = "",
} = {}) {
  const normalizedItems = (items || []).map((it) => {
    const qty = Math.max(0, Number(it.quantity || 0));
    const unitPrice = Math.max(0, Number(it.selling_price_inr || 0));
    const lineGross = round2(unitPrice * qty);
    const taxRate = isGstRegistered ? Math.max(0, Number(it.tax_rate_percent || 0)) : 0;
    return { ...it, qty, unitPrice, lineGross, taxRate };
  });

  const grossSubtotal = round2(normalizedItems.reduce((s, i) => s + i.lineGross, 0));
  const discountTotal = Math.min(grossSubtotal, Math.max(0, round2(discountAmountInr)));

  const cleanSeller = String(sellerState || "").trim().toLowerCase();
  const cleanCustomer = String(customerState || "").trim().toLowerCase();
  const isInterState = Boolean(
    isGstRegistered && cleanSeller && cleanCustomer && cleanSeller !== cleanCustomer,
  );

  let allocatedDisc = 0;
  let subtotalTaxable = 0;
  let taxTotal = 0;

  const lineBreakdowns = normalizedItems.map((item, idx) => {
    let itemDisc = 0;
    if (discountTotal > 0 && grossSubtotal > 0) {
      if (idx === normalizedItems.length - 1) {
        itemDisc = Math.max(0, round2(discountTotal - allocatedDisc));
      } else {
        itemDisc = round2(discountTotal * (item.lineGross / grossSubtotal));
        allocatedDisc = round2(allocatedDisc + itemDisc);
      }
    }

    const netLine = Math.max(0, round2(item.lineGross - itemDisc));
    let taxableValue = netLine;
    let taxAmount = 0;

    if (isGstRegistered && item.taxRate > 0) {
      if (isGstInclusive) {
        taxableValue = round2(netLine / (1 + item.taxRate / 100));
        taxAmount = round2(netLine - taxableValue);
      } else {
        taxableValue = netLine;
        taxAmount = round2(taxableValue * (item.taxRate / 100));
      }
    }

    const lineTotal = isGstInclusive ? netLine : round2(taxableValue + taxAmount);
    subtotalTaxable = round2(subtotalTaxable + taxableValue);
    taxTotal = round2(taxTotal + taxAmount);

    return {
      variant_id: item.variant_id,
      taxRate: item.taxRate,
      allocatedDiscount: itemDisc,
      taxableValue,
      taxAmount,
      lineTotal,
    };
  });

  const cgstTotal = isInterState ? 0 : round2(taxTotal / 2);
  const sgstTotal = isInterState ? 0 : round2(taxTotal - cgstTotal);
  const igstTotal = isInterState ? round2(taxTotal) : 0;
  const shippingCharge = Math.max(0, round2(shippingChargeInr));
  const grandTotal = Math.max(0, round2(subtotalTaxable + taxTotal + shippingCharge));

  return {
    grossSubtotal,
    discountTotal,
    subtotalTaxable,
    cgstTotal,
    sgstTotal,
    igstTotal,
    taxTotal,
    shippingCharge,
    grandTotal,
    isInterState,
    lineBreakdowns,
  };
}
