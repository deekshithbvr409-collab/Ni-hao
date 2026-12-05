import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock, Package, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/features/authentication/AuthContext";
import { formatInr } from "@/lib/utilities/format";
import { getPrimaryProductImageUrl } from "@/lib/utilities/productImages";

export function SnackFallbackArtwork({ product, className = "" }) {
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-between border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4 text-center ${className}`}
    >
      <div className="flex w-full items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
        <span>{product?.country_code || "GLB"}</span>
        <span>{product?.packaging_type || "Packaged"}</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Package className="h-8 w-8 text-[var(--text-muted)]" strokeWidth={1.4} />
        <p className="line-clamp-2 text-xs font-bold uppercase tracking-[0.06em] text-[var(--text-primary)]">
          {product?.name}
        </p>
      </div>
      <span className="text-[9px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
        {product?.sku || "Shelf-Stable Snack"}
      </span>
    </div>
  );
}

export function SnackProductCard({ product }) {
  const { addItem } = useCart();
  const { user, shoppingRestricted } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [adding, setAdding] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const imageUrl = !imgFailed ? getPrimaryProductImageUrl(product) : null;
  const primaryImage =
    product.product_images?.find((i) => i.is_primary) || product.product_images?.[0];
  const defaultVariant =
    product.product_variants?.find((v) => v.is_default) || product.product_variants?.[0];

  const stock = Number(
    defaultVariant?.inventory_levels?.available_stock ??
      defaultVariant?.inventory_levels?.current_stock ??
      product.available_stock ??
      0,
  );
  const sellingPrice = Number(defaultVariant?.selling_price_inr ?? product.selling_price_inr ?? 0);
  const mrpPrice = Number(defaultVariant?.mrp_inr ?? product.mrp_inr ?? 0);
  const hasDiscount = mrpPrice > sellingPrice && sellingPrice > 0;
  const discountPct = hasDiscount ? Math.round(((mrpPrice - sellingPrice) / mrpPrice) * 100) : 0;

  const handleAdd = async () => {
    if (shoppingRestricted) return;
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }
    setAdding(true);
    try {
      await addItem(product, defaultVariant, 1);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group flex flex-col justify-between bg-[var(--bg-surface)]">
      <div>
        <Link
          to={`/product/${product.slug}`}
          className="relative block aspect-square w-full overflow-hidden bg-[var(--bg-subtle)]"
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={primaryImage?.alt_text || product.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <SnackFallbackArtwork product={product} />
          )}

          <div className="absolute left-2 top-2 flex flex-wrap gap-1">
            {hasDiscount && discountPct >= 5 && <Badge variant="success">{discountPct}% Off</Badge>}
            {product.is_bestseller && <Badge variant="dark">Best Seller</Badge>}
            {product.is_new_arrival && <Badge variant="neutral">New</Badge>}
            {product.is_rare_find && <Badge variant="neutral">Rare</Badge>}
            {stock <= 0 && <Badge variant="error">Out of Stock</Badge>}
          </div>
        </Link>

        <div className="pt-3">
          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            <span className="truncate">{product.country_of_origin || "International"}</span>
            <span className="shrink-0">{product.net_weight || product.pack_size || ""}</span>
          </div>

          <Link to={`/product/${product.slug}`} className="mt-1 block">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--text-primary)] group-hover:underline">
              {product.name}
            </h3>
          </Link>

          <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
            {product.short_description || product.brands?.name || product.category?.name || "Packaged Snack"}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-line)] pt-2.5">
        <div>
          <span className="text-sm font-bold text-[var(--text-primary)]">
            {sellingPrice > 0 ? formatInr(sellingPrice) : "Price Pending"}
          </span>
          {hasDiscount && (
            <span className="ml-2 text-xs text-[var(--text-muted)] line-through">
              {formatInr(mrpPrice)}
            </span>
          )}
        </div>

        <Button
          size="sm"
          loading={adding}
          variant={shoppingRestricted ? "secondary" : stock > 0 && sellingPrice > 0 ? "primary" : "secondary"}
          disabled={shoppingRestricted || !defaultVariant || stock <= 0 || sellingPrice <= 0}
          onClick={handleAdd}
          aria-label={shoppingRestricted ? "Shopping restricted for staff/admin" : `Add ${product.name} to bag`}
          title={shoppingRestricted ? "Admin & Staff accounts cannot shop or place orders" : undefined}
          className="h-8 px-2.5 text-[10px]"
        >
          {shoppingRestricted ? (
            <>
              <Lock className="h-3 w-3" />
              Restricted
            </>
          ) : (
            <>
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
              {stock > 0 && sellingPrice > 0 ? "Add" : stock <= 0 ? "Sold Out" : "Draft"}
            </>
          )}
        </Button>
      </div>
    </article>
  );
}
