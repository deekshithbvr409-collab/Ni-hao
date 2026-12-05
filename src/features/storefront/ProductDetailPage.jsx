import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarClock, Globe2, Lock, Package, ShieldCheck, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import {
  SnackFallbackArtwork,
  SnackProductCard,
} from "@/components/storefront/SnackProductCard";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/features/authentication/AuthContext";
import { formatDate, formatInr } from "@/lib/utilities/format";
import { getProductGalleryImages } from "@/lib/utilities/productImages";
import {
  fetchStorefrontProductBySlug,
  fetchStorefrontProducts,
} from "@/services/storefrontService";

export function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { user, shoppingRestricted } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [adding, setAdding] = useState(false);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchStorefrontProductBySlug(slug)
      .then((prod) => {
        if (!mounted) return;
        setProduct(prod);
        setSelectedImageIdx(0);
        setQty(1);
        const defVar =
          prod?.product_variants?.find((v) => v.is_default) || prod?.product_variants?.[0];
        setSelectedVariantId(defVar?.id || null);

        // Record recently viewed product slug for StoreHomePage shelf
        if (prod?.slug) {
          try {
            const raw = localStorage.getItem("ni_hao_recently_viewed_v1");
            const prev = raw ? JSON.parse(raw) : [];
            const next = [prod.slug, ...(Array.isArray(prev) ? prev : []).filter((s) => s !== prod.slug)].slice(0, 8);
            localStorage.setItem("ni_hao_recently_viewed_v1", JSON.stringify(next));
          } catch {
            // Ignore storage errors
          }
        }

        if (prod?.category_id) {
          fetchStorefrontProducts({ categoryId: prod.category_id })
            .then((rel) => {
              if (mounted) {
                setRelated(rel.filter((r) => r.id !== prod.id).slice(0, 4));
              }
            })
            .catch(() => {});
        }
      })
      .catch((err) => {
        if (mounted) setError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:px-12">
        <StatePanel kind="loading" title="Loading packaged snack details..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:px-12">
        <StatePanel
          kind="error"
          title="Product Not Found"
          description={error || "This snack is unavailable or pending compliance verification."}
          action={
            <Link to="/shop">
              <Button variant="secondary">Back to Catalogue</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const variants = product.product_variants || [];
  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0] || null;
  const stock = Number(
    activeVariant?.inventory_levels?.available_stock ??
      activeVariant?.inventory_levels?.current_stock ??
      0,
  );
  const sellingPrice = Number(activeVariant?.selling_price_inr ?? product.selling_price_inr ?? 0);
  const mrpPrice = Number(activeVariant?.mrp_inr ?? product.mrp_inr ?? 0);
  const images = getProductGalleryImages(product);
  const activeImg = images[selectedImageIdx] || null;
  const fefoBatch = activeVariant?.fefo_next_batch || null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
        <Link to="/shop" className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Shop
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/category/${product.category.slug}`} className="hover:text-[var(--text-primary)]">
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[var(--text-primary)]">{product.name}</span>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-3 lg:col-span-6">
          <div className="aspect-square w-full overflow-hidden border border-[var(--border-line)] bg-[var(--bg-subtle)]">
            {activeImg ? (
              <img
                src={activeImg.public_url}
                alt={activeImg.alt_text || product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <SnackFallbackArtwork product={product} />
            )}
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-square overflow-hidden border ${
                    idx === selectedImageIdx
                      ? "border-[var(--text-primary)]"
                      : "border-[var(--border-line)]"
                  }`}
                >
                  <img
                    src={img.public_url}
                    alt={img.alt_text || product.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Purchase */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-2 border-b border-[var(--border-line)] pb-5">
            <div className="flex flex-wrap items-center gap-2">
              {product.country_of_origin && (
                <Badge variant="dark">
                  <Globe2 className="mr-1 h-3 w-3" />
                  {product.country_of_origin}
                </Badge>
              )}
              {product.brands?.name && <Badge variant="neutral">{product.brands.name}</Badge>}
              {product.diet_type && product.diet_type !== "not_applicable" && (
                <Badge variant="success">{product.diet_type.replace("_", " ")}</Badge>
              )}
              {product.spice_level && <Badge variant="neutral">Spice: {product.spice_level}</Badge>}
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{product.name}</h1>
            <p className="text-xs text-[var(--text-muted)]">
              SKU: {activeVariant?.sku || product.sku} · Packaging:{" "}
              {product.packaging_type || activeVariant?.packaging_format || "Commercially Sealed"}
            </p>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-2xl font-extrabold">
                {sellingPrice > 0 ? formatInr(sellingPrice) : "Price Pending"}
              </span>
              {mrpPrice > sellingPrice && sellingPrice > 0 && (
                <span className="text-sm text-[var(--text-muted)] line-through">
                  MRP {formatInr(mrpPrice)}
                </span>
              )}
              {product.tax_rates && (
                <span className="text-xs text-[var(--text-muted)]">
                  (GST {product.tax_rates.total_rate_percent}%)
                </span>
              )}
            </div>
          </div>

          {product.short_description && (
            <p className="text-sm leading-relaxed text-[var(--text-primary)]">
              {product.short_description}
            </p>
          )}

          {/* Variants / Pack Weights */}
          {variants.length > 0 && (
            <div className="space-y-2">
              <p className="editorial-label text-[var(--text-muted)]">Select Pack / Weight</p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`border px-3 py-2 text-xs font-semibold transition-colors ${
                      v.id === activeVariant?.id
                        ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--text-inverse)]"
                        : "border-[var(--border-line)] bg-[var(--bg-surface)] hover:border-[var(--text-primary)]"
                    }`}
                  >
                    {v.variant_name} {v.net_weight ? `(${v.net_weight})` : ""} —{" "}
                    {formatInr(v.selling_price_inr)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock + FEFO Batch Shelf-Life Indicator */}
          <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Package className="h-3.5 w-3.5" />
                Availability: {stock > 0 ? `${stock} units ready to ship` : "Out of stock"}
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Shelf-Stable Packaged
              </span>
            </div>
            {fefoBatch && (
              <p className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                <CalendarClock className="h-3.5 w-3.5" />
                Current FEFO Dispatch Batch #{fefoBatch.batch_number} ·{" "}
                {fefoBatch.expiry_date
                  ? `Expires ${formatDate(fefoBatch.expiry_date)}`
                  : fefoBatch.best_before_date
                    ? `Best Before ${formatDate(fefoBatch.best_before_date)}`
                    : "Verified Shelf-Stable"}
              </p>
            )}
          </div>

          {/* Quantity & Add to Bag */}
          {shoppingRestricted ? (
            <div className="flex items-center gap-3 border border-[var(--color-error)]/40 bg-[var(--bg-subtle)] p-4 text-xs">
              <Lock className="h-4 w-4 shrink-0 text-[var(--color-error)]" />
              <span>
                <strong>Customer Shopping Restricted:</strong> Administrator and Staff accounts cannot add items to a cart or place storefront orders.
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-12 items-center border border-[var(--border-line)] bg-[var(--bg-surface)]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-4 text-sm font-bold"
                >
                  −
                </button>
                <span className="px-4 text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, stock), q + 1))}
                  className="px-4 text-sm font-bold"
                >
                  +
                </button>
              </div>
              <Button
                size="lg"
                className="flex-1"
                loading={adding}
                disabled={!activeVariant || stock <= 0 || sellingPrice <= 0}
                onClick={async () => {
                  if (!user) {
                    navigate("/login", { state: { from: location } });
                    return;
                  }
                  setAdding(true);
                  try {
                    await addItem(product, activeVariant, qty);
                  } finally {
                    setAdding(false);
                  }
                }}
              >
                <ShoppingBag className="h-4 w-4" />
                {stock > 0 && sellingPrice > 0
                  ? user
                    ? `Add to Bag — ${formatInr(sellingPrice * qty)}`
                    : `Sign In to Add — ${formatInr(sellingPrice * qty)}`
                  : "Currently Unavailable"}
              </Button>
            </div>
          )}

          {/* Verified Food Safety, Ingredients, Allergens & Storage */}
          <div className="space-y-3 border-t border-[var(--border-line)] pt-6 text-xs">
            <p className="editorial-label text-[var(--text-muted)]">
              Verified Product & Food-Safety Information
            </p>
            <dl className="grid gap-3 border border-[var(--border-line)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2">
              <div>
                <dt className="font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                  Ingredients
                </dt>
                <dd className="mt-1">{product.ingredients || "Verified label pending"}</dd>
              </div>
              <div>
                <dt className="font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                  Allergen Information
                </dt>
                <dd className="mt-1">{product.allergen_info || "Verified label pending"}</dd>
              </div>
              <div>
                <dt className="font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                  Storage Conditions
                </dt>
                <dd className="mt-1">{product.storage_instructions || "Store in cool, dry place"}</dd>
              </div>
              <div>
                <dt className="font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                  Shelf Life / Best Before
                </dt>
                <dd className="mt-1">
                  {product.shelf_life_info || product.best_before_info || product.expiry_info || "See batch"}
                </dd>
              </div>
              {product.nutrition_info?.summary && (
                <div className="sm:col-span-2">
                  <dt className="font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Nutrition Information
                  </dt>
                  <dd className="mt-1">{product.nutrition_info.summary}</dd>
                </div>
              )}
              {product.preparation_instructions && (
                <div className="sm:col-span-2">
                  <dt className="font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Preparation Instructions
                  </dt>
                  <dd className="mt-1">{product.preparation_instructions}</dd>
                </div>
              )}
              {product.import_info && (
                <div className="sm:col-span-2">
                  <dt className="font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Origin & Import Notes
                  </dt>
                  <dd className="mt-1">{product.import_info}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-[var(--border-line)] pt-12">
          <h2 className="mb-6 text-xl font-bold uppercase tracking-tight">Related Packaged Snacks</h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
            {related.map((p) => (
              <SnackProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
