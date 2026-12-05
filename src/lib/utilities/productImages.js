import { SEED_PRODUCTS } from "@/data/globalSnacksSeed";

const SEEDED_SKU_SET = new Set(SEED_PRODUCTS.map((p) => p.sku));

/**
 * Resolves the primary display image URL for a product:
 * 1. Explicit primary/first image from `product_images` (Supabase Storage / DB)
 * 2. Local 800x800 product photograph (`/product-images/<SKU>.png`) for seeded products
 * 3. `null` (components render `SnackFallbackArtwork`)
 */
export function getPrimaryProductImageUrl(product) {
  if (!product) return null;
  const imgs = product.product_images || [];
  const primary = imgs.find((i) => i.is_primary) || imgs[0];
  if (primary?.public_url) return primary.public_url;
  if (product.sku && SEEDED_SKU_SET.has(product.sku)) {
    return `/product-images/${product.sku}.png`;
  }
  return null;
}

export function getProductGalleryImages(product) {
  if (!product) return [];
  const imgs = [...(product.product_images || [])].sort(
    (a, b) => (a.display_order || 0) - (b.display_order || 0),
  );
  if (imgs.length > 0) return imgs;
  if (product.sku && SEEDED_SKU_SET.has(product.sku)) {
    return [
      {
        id: `seed-${product.sku}`,
        public_url: `/product-images/${product.sku}.png`,
        alt_text: product.name,
        is_primary: true,
      },
    ];
  }
  return [];
}
