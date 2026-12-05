import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/authentication/AuthContext";
import { getPrimaryProductImageUrl } from "@/lib/utilities/productImages";
import {
  clearCustomerDbCart,
  loadCustomerDbCart,
  removeCustomerDbCartItem,
  upsertCustomerDbCartItem,
} from "@/services/customerPortalService";

const CART_STORAGE_KEY = "ni_hao_cart_v1";
const CartContext = createContext(null);

function readStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { user, isCustomer, shoppingRestricted, customerProfile } = useAuth();
  const [items, setItems] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dbCartReady, setDbCartReady] = useState(false);
  const [syncingCart, setSyncingCart] = useState(false);
  const [cartError, setCartError] = useState(null);

  const refreshCart = useCallback(async () => {
    if (shoppingRestricted || !isCustomer || !customerProfile?.id) {
      setItems([]);
      setDrawerOpen(false);
      localStorage.removeItem(CART_STORAGE_KEY);
      return;
    }

    setSyncingCart(true);
    try {
      const res = await loadCustomerDbCart(customerProfile.id);
      setDbCartReady(Boolean(res.tableReady));
      if (res.tableReady) {
        setItems(res.items || []);
      } else {
        setItems(readStoredCart());
      }
    } catch {
      setItems(readStoredCart());
    } finally {
      setSyncingCart(false);
    }
  }, [shoppingRestricted, isCustomer, customerProfile?.id]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  useEffect(() => {
    if (shoppingRestricted || !isCustomer) return;
    if (!dbCartReady) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [items, dbCartReady, shoppingRestricted, isCustomer]);

  const addItem = async (product, variant, quantity = 1) => {
    setCartError(null);

    if (shoppingRestricted) {
      const msg = "Administrator and Staff accounts are restricted from shopping or using carts.";
      setCartError(msg);
      return { ok: false, restricted: true, reason: msg };
    }

    if (!user || !isCustomer || !customerProfile?.id) {
      const msg = "Please sign in with a Customer account to add items to your shopping bag.";
      setCartError(msg);
      return { ok: false, requiresAuth: true, reason: msg };
    }

    if (!product || !variant) {
      return { ok: false, reason: "Select a product variant first." };
    }

    const maxAvail = Number(
      variant.inventory_levels?.available_stock ?? variant.inventory_levels?.current_stock ?? 0,
    );
    if (maxAvail <= 0) {
      const msg = "This snack is currently out of stock.";
      setCartError(msg);
      return { ok: false, reason: msg };
    }

    const reqQty = Math.max(1, Number(quantity) || 1);
    const existing = items.find((i) => i.variant_id === variant.id);
    const nextQty = Math.min(maxAvail, (existing?.quantity || 0) + reqQty);

    if (dbCartReady) {
      try {
        await upsertCustomerDbCartItem(customerProfile.id, variant.id, nextQty);
        await refreshCart();
      } catch (err) {
        setCartError(err.message);
        return { ok: false, reason: err.message };
      }
    } else {
      const primaryImage = getPrimaryProductImageUrl(product);
      setItems((prev) => {
        if (existing) {
          return prev.map((i) =>
            i.variant_id === variant.id ? { ...i, quantity: nextQty, available_stock: maxAvail } : i,
          );
        }
        return [
          ...prev,
          {
            product_id: product.id,
            variant_id: variant.id,
            slug: product.slug,
            name: product.name,
            sku: variant.sku || product.sku,
            variant_name: variant.variant_name || product.pack_size || "Standard Pack",
            country_of_origin: product.country_of_origin || "",
            country_code: product.country_code || "",
            packaging_type: product.packaging_type || "",
            mrp_inr: Number(variant.mrp_inr ?? product.mrp_inr ?? 0),
            selling_price_inr: Number(variant.selling_price_inr ?? product.selling_price_inr ?? 0),
            image_url: primaryImage,
            quantity: nextQty,
            available_stock: maxAvail,
            is_available: true,
          },
        ];
      });
    }

    setDrawerOpen(true);
    return { ok: true };
  };

  const updateQuantity = async (variantId, quantity) => {
    if (shoppingRestricted || !isCustomer || !customerProfile?.id) return;
    const rawQty = Number(quantity);
    if (rawQty <= 0) {
      await removeItem(variantId);
      return;
    }

    const target = items.find((i) => i.variant_id === variantId);
    const maxAvail = target?.available_stock ?? 999;
    const clampedQty = Math.min(Math.max(1, rawQty), Math.max(1, maxAvail));

    if (dbCartReady) {
      try {
        await upsertCustomerDbCartItem(customerProfile.id, variantId, clampedQty);
        await refreshCart();
      } catch (err) {
        setCartError(err.message);
      }
    } else {
      setItems((prev) =>
        prev.map((i) => (i.variant_id === variantId ? { ...i, quantity: clampedQty } : i)),
      );
    }
  };

  const removeItem = async (variantId) => {
    if (shoppingRestricted || !isCustomer || !customerProfile?.id) return;
    if (dbCartReady) {
      try {
        await removeCustomerDbCartItem(customerProfile.id, variantId);
        await refreshCart();
      } catch (err) {
        setCartError(err.message);
      }
    } else {
      setItems((prev) => prev.filter((i) => i.variant_id !== variantId));
    }
  };

  const clearCart = async () => {
    setItems([]);
    localStorage.removeItem(CART_STORAGE_KEY);
    if (isCustomer && customerProfile?.id && dbCartReady) {
      await clearCustomerDbCart(customerProfile.id).catch(() => {});
    }
  };

  const summary = useMemo(() => {
    const count = items.reduce((s, i) => s + Number(i.quantity || 0), 0);
    const subtotal = items.reduce(
      (s, i) => s + Number(i.selling_price_inr || 0) * Number(i.quantity || 0),
      0,
    );
    const mrpTotal = items.reduce(
      (s, i) =>
        s +
        Number(Math.max(i.mrp_inr || i.selling_price_inr || 0, i.selling_price_inr || 0)) *
          Number(i.quantity || 0),
      0,
    );
    const unavailableItems = items.filter(
      (i) => i.is_available === false || (i.available_stock != null && i.quantity > i.available_stock),
    );
    return {
      count,
      subtotal,
      mrpSavings: Math.max(0, mrpTotal - subtotal),
      hasAvailabilityIssue: unavailableItems.length > 0,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        drawerOpen: shoppingRestricted ? false : drawerOpen,
        setDrawerOpen: (val) => {
          if (shoppingRestricted) return;
          setDrawerOpen(Boolean(val));
        },
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
        syncingCart,
        cartError,
        setCartError,
        itemCount: summary.count,
        subtotalInr: summary.subtotal,
        mrpSavingsInr: summary.mrpSavings,
        hasAvailabilityIssue: summary.hasAvailabilityIssue,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
