import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Star, Trash2 } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput, TextInput } from "@/components/forms/FormField";
import {
  STORAGE_BUCKETS,
  deleteImageFromBucket,
  uploadImageToBucket,
} from "@/lib/supabase/storage";
import { formatInr } from "@/lib/utilities/format";
import { validateVariantInput } from "@/lib/validation/validators";
import {
  addProductImageRecord,
  createVariant,
  deleteProductImageRecord,
  getProductById,
  setPrimaryProductImage,
  updateImageOrder,
  updateVariant,
} from "@/services/productService";

const emptyVariant = {
  sku: "",
  variant_name: "",
  pack_size: "",
  net_weight: "",
  flavour: "",
  multipack_quantity: "",
  packaging_format: "",
  mrp_inr: 0,
  selling_price_inr: 0,
  status: "active",
};

export function ProductDetailModal({ productId, open, onClose, onUpdated }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("overview"); // overview | variants | images

  const [variantForm, setVariantForm] = useState(emptyVariant);
  const [editingVariantId, setEditingVariantId] = useState(null);
  const [variantErrors, setVariantErrors] = useState({});
  const [savingVariant, setSavingVariant] = useState(false);

  const [altText, setAltText] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const load = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      setProduct(await getProductById(productId));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (open && productId) {
      setTab("overview");
      load();
    }
  }, [open, productId, load]);

  const handleSaveVariant = async (e) => {
    e.preventDefault();
    const errs = validateVariantInput(variantForm);
    setVariantErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSavingVariant(true);
    setError(null);
    try {
      if (editingVariantId) {
        await updateVariant(editingVariantId, variantForm);
      } else {
        await createVariant(product.id, variantForm);
      }
      setVariantForm(emptyVariant);
      setEditingVariantId(null);
      await load();
      onUpdated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingVariant(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !product) return;
    setUploadingImage(true);
    setError(null);
    try {
      const uploaded = await uploadImageToBucket(
        STORAGE_BUCKETS.PRODUCTS,
        `products/${product.id}`,
        file,
      );
      const nextOrder = (product.product_images?.length || 0) + 1;
      await addProductImageRecord({
        product_id: product.id,
        storage_path: uploaded.storagePath,
        public_url: uploaded.publicUrl,
        alt_text: altText.trim() || product.name,
        display_order: nextOrder,
        is_primary: (product.product_images?.length || 0) === 0,
        mime_type: uploaded.mimeType,
        file_size_bytes: uploaded.fileSizeBytes,
      });
      setAltText("");
      await load();
      onUpdated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteImage = async (img) => {
    setError(null);
    try {
      await deleteImageFromBucket(STORAGE_BUCKETS.PRODUCTS, img.storage_path);
      await deleteProductImageRecord(img.id);
      await load();
      onUpdated?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetPrimary = async (imgId) => {
    setError(null);
    try {
      await setPrimaryProductImage(product.id, imgId);
      await load();
      onUpdated?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMoveImage = async (index, direction) => {
    const imgs = [...(product?.product_images || [])];
    const target = index + direction;
    if (target < 0 || target >= imgs.length) return;
    const current = imgs[index];
    const swapWith = imgs[target];
    await Promise.all([
      updateImageOrder(current.id, swapWith.display_order),
      updateImageOrder(swapWith.id, current.display_order),
    ]);
    await load();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? product.name : "Product Details"}
      subtitle={product ? `SKU: ${product.sku} · Slug: /${product.slug}` : undefined}
      maxWidth="max-w-4xl"
    >
      {loading ? (
        <StatePanel kind="loading" title="Loading product details..." />
      ) : error && !product ? (
        <StatePanel kind="error" title="Error loading product" description={error} />
      ) : product ? (
        <div className="space-y-5">
          {error && (
            <div role="alert" className="border border-[var(--color-error)] p-3 text-xs text-[var(--color-error)]">
              {error}
            </div>
          )}

          {/* Sub-tabs */}
          <div className="flex flex-wrap gap-2 border-b border-[var(--border-line)] pb-3">
            {[
              { id: "overview", label: "Food Info & Overview" },
              { id: "variants", label: `Variants (${product.product_variants?.length || 0})` },
              { id: "images", label: `Images (${product.product_images?.length || 0})` },
            ].map((t) => (
              <Button
                key={t.id}
                size="sm"
                variant={tab === t.id ? "primary" : "secondary"}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </Button>
            ))}
          </div>

          {tab === "overview" && (
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-2 border border-[var(--border-line)] p-4">
                <p className="editorial-label text-[var(--text-muted)]">Commercial & Taxonomy</p>
                <p><strong>Status:</strong> <Badge variant={statusToBadgeVariant(product.status)}>{product.status}</Badge></p>
                <p><strong>Compliance Verified:</strong> <Badge variant={product.compliance_verified ? "success" : "muted"}>{product.compliance_verified ? "Verified" : "Pending Verification"}</Badge></p>
                <p><strong>Category:</strong> {product.category?.name || "—"} {product.subcategory ? `/ ${product.subcategory.name}` : ""}</p>
                <p><strong>Brand:</strong> {product.brands?.name || "—"}</p>
                <p><strong>Supplier:</strong> {product.suppliers?.name || "—"}</p>
                <p><strong>Tax Rule:</strong> {product.tax_rates ? `${product.tax_rates.name} (${product.tax_rates.total_rate_percent}%)` : "None assigned"}</p>
                <p><strong>Barcode / EAN / UPC:</strong> {product.barcode || "—"}</p>
                <p><strong>MRP / Selling:</strong> {formatInr(product.mrp_inr)} / {formatInr(product.selling_price_inr)}</p>
                <p><strong>Collections:</strong> {(product.collection_products || []).map((cp) => cp.collections?.name).filter(Boolean).join(", ") || "—"}</p>
              </div>
              <div className="space-y-2 border border-[var(--border-line)] p-4">
                <p className="editorial-label text-[var(--text-muted)]">Food & Shelf-Life Labelling</p>
                <p><strong>Diet Classification:</strong> {product.diet_type}</p>
                <p><strong>Country of Origin:</strong> {product.country_of_origin || "—"} {product.country_code ? `(${product.country_code})` : ""}</p>
                <p><strong>Net Weight / Pack / Type:</strong> {product.net_weight || "—"} / {product.pack_size || "—"} / {product.packaging_type || "—"}</p>
                <p><strong>Flavour / Spice:</strong> {product.flavour || "—"} / {product.spice_level || "—"}</p>
                <p><strong>Ingredients:</strong> {product.ingredients || "Pending verification"}</p>
                <p><strong>Allergens:</strong> {product.allergen_info || "Pending verification"}</p>
                <p><strong>Storage:</strong> {product.storage_instructions || "—"}</p>
                <p><strong>Shelf Life / Best-Before:</strong> {product.shelf_life_info || "—"} | {product.best_before_info || "—"}</p>
                <p><strong>Expiry / Mfg:</strong> {product.expiry_info || "—"} | {product.manufacturing_info || "—"}</p>
                <p><strong>Import Info:</strong> {product.import_info || "—"}</p>
              </div>
            </div>
          )}

          {tab === "variants" && (
            <div className="space-y-6">
              <div className="space-y-2">
                {(product.product_variants || []).map((v) => (
                  <div
                    key={v.id}
                    className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-line)] p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold">
                        {v.variant_name} <span className="text-[var(--text-muted)]">({v.sku})</span>
                      </p>
                      <p className="text-[var(--text-muted)]">
                        {formatInr(v.selling_price_inr)} (MRP {formatInr(v.mrp_inr)}) · Stock:{" "}
                        {v.inventory_levels?.current_stock ?? 0}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={statusToBadgeVariant(v.status)}>{v.status}</Badge>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditingVariantId(v.id);
                          setVariantForm({
                            sku: v.sku,
                            variant_name: v.variant_name,
                            pack_size: v.pack_size || "",
                            net_weight: v.net_weight || "",
                            flavour: v.flavour || "",
                            multipack_quantity: v.multipack_quantity || "",
                            packaging_format: v.packaging_format || "",
                            mrp_inr: v.mrp_inr,
                            selling_price_inr: v.selling_price_inr,
                            status: v.status,
                          });
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSaveVariant} className="space-y-3 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4">
                <p className="editorial-label">
                  {editingVariantId ? "Edit Variant" : "Add New Variant"}
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <TextInput
                    label="Variant Name *"
                    placeholder="e.g. Pack of 5 / Hot Chicken"
                    value={variantForm.variant_name}
                    error={variantErrors.variant_name}
                    onChange={(e) => setVariantForm((p) => ({ ...p, variant_name: e.target.value }))}
                  />
                  <TextInput
                    label="Variant SKU *"
                    value={variantForm.sku}
                    error={variantErrors.sku}
                    onChange={(e) => setVariantForm((p) => ({ ...p, sku: e.target.value }))}
                  />
                  <TextInput
                    label="Flavour"
                    value={variantForm.flavour}
                    onChange={(e) => setVariantForm((p) => ({ ...p, flavour: e.target.value }))}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-4">
                  <TextInput
                    label="Pack Size"
                    value={variantForm.pack_size}
                    onChange={(e) => setVariantForm((p) => ({ ...p, pack_size: e.target.value }))}
                  />
                  <TextInput
                    label="Net Weight"
                    value={variantForm.net_weight}
                    onChange={(e) => setVariantForm((p) => ({ ...p, net_weight: e.target.value }))}
                  />
                  <TextInput
                    label="Multipack Qty"
                    type="number"
                    value={variantForm.multipack_quantity}
                    error={variantErrors.multipack_quantity}
                    onChange={(e) =>
                      setVariantForm((p) => ({ ...p, multipack_quantity: e.target.value }))
                    }
                  />
                  <TextInput
                    label="Packaging Format"
                    placeholder="Cup / Pouch / Box"
                    value={variantForm.packaging_format}
                    onChange={(e) =>
                      setVariantForm((p) => ({ ...p, packaging_format: e.target.value }))
                    }
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <TextInput
                    label="MRP (INR)"
                    type="number"
                    step="0.01"
                    value={variantForm.mrp_inr}
                    error={variantErrors.mrp_inr}
                    onChange={(e) => setVariantForm((p) => ({ ...p, mrp_inr: e.target.value }))}
                  />
                  <TextInput
                    label="Selling Price (INR)"
                    type="number"
                    step="0.01"
                    value={variantForm.selling_price_inr}
                    error={variantErrors.selling_price_inr}
                    onChange={(e) =>
                      setVariantForm((p) => ({ ...p, selling_price_inr: e.target.value }))
                    }
                  />
                  <SelectInput
                    label="Status"
                    value={variantForm.status}
                    onChange={(e) => setVariantForm((p) => ({ ...p, status: e.target.value }))}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="archived">Archived</option>
                  </SelectInput>
                </div>
                <div className="flex justify-end gap-2">
                  {editingVariantId && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setEditingVariantId(null);
                        setVariantForm(emptyVariant);
                      }}
                    >
                      Cancel Edit
                    </Button>
                  )}
                  <Button type="submit" size="sm" loading={savingVariant}>
                    <Plus className="h-3.5 w-3.5" />
                    {editingVariantId ? "Update Variant" : "Add Variant"}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {tab === "images" && (
            <div className="space-y-5">
              <div className="space-y-3 border border-[var(--border-line)] bg-[var(--bg-subtle)] p-4">
                <p className="editorial-label">Upload Product Image (Supabase Storage: product-images)</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextInput
                    label="Alt Text"
                    placeholder={product.name}
                    value={altText}
                    onChange={(e) => setAltText(e.target.value)}
                  />
                  <div className="flex flex-col justify-end">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="text-xs"
                    />
                  </div>
                </div>
                {uploadingImage && <p className="text-xs text-[var(--text-muted)]">Uploading...</p>}
              </div>

              {(product.product_images || []).length === 0 ? (
                <StatePanel
                  kind="empty"
                  title="No Product Images"
                  description="Upload JPEG, PNG, WebP, or AVIF images (up to 5 MB)."
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-3">
                  {product.product_images.map((img, idx) => (
                    <div
                      key={img.id}
                      className="flex flex-col justify-between border border-[var(--border-line)] bg-[var(--bg-surface)] p-3"
                    >
                      <img
                        src={img.public_url}
                        alt={img.alt_text || product.name}
                        className="aspect-square w-full border border-[var(--border-line)] object-cover"
                      />
                      <div className="mt-2 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="truncate text-[var(--text-muted)]">
                            #{idx + 1} {img.alt_text}
                          </span>
                          {img.is_primary && <Badge variant="dark">Primary</Badge>}
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleMoveImage(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move image up"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleMoveImage(idx, 1)}
                              disabled={idx === product.product_images.length - 1}
                              aria-label="Move image down"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </Button>
                          </div>
                          {!img.is_primary && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleSetPrimary(img.id)}
                              title="Set Primary"
                            >
                              <Star className="h-3 w-3" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteImage(img)}
                            aria-label="Delete image"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-[var(--color-error)]" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
}
