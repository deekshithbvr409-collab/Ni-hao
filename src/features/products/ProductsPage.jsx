import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Archive, CheckCircle2, Download, Edit2, Eye, Image as ImageIcon, Plus, Power, RefreshCw, Sparkles, Trash2, Upload } from "lucide-react";
import { Badge, statusToBadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ConfirmDialog, Modal } from "@/components/common/Modal";
import { Pagination } from "@/components/common/Pagination";
import { CheckboxInput, SelectInput, TextArea, TextInput } from "@/components/forms/FormField";
import { DataTable } from "@/components/tables/DataTable";
import { exportRowsToCsv, formatInr, slugify } from "@/lib/utilities/format";
import { getPrimaryProductImageUrl } from "@/lib/utilities/productImages";
import {
  getNextAvailableSku,
  getPublishReadinessIssues,
  resolveCountrySkuCode,
} from "@/lib/utilities/skuGenerator";
import { validateProductInput } from "@/lib/validation/validators";
import { useAuth } from "@/features/authentication/AuthContext";
import { ProductDetailModal } from "@/features/products/ProductDetailModal";
import { listBrands } from "@/services/brandService";
import {
  activateAndPriceSeededProducts,
  importProductsFromCsv,
  syncGlobalSnacksCatalogue,
  syncProductImagesToStorage,
} from "@/services/catalogueSeedService";
import { listCategories } from "@/services/categoryService";
import { listCollections } from "@/services/collectionService";
import { listCountries } from "@/services/countryService";
import {
  bulkUpdateProducts,
  createProduct,
  deleteProduct,
  listAllProductsForExport,
  listProducts,
  updateProduct,
  updateProductStatus,
} from "@/services/productService";
import { listSuppliers } from "@/services/supplierService";
import { listTaxRates } from "@/services/taxService";

const emptyProduct = {
  name: "",
  slug: "",
  sku: "",
  barcode: "",
  brand_id: "",
  category_id: "",
  subcategory_id: "",
  supplier_id: "",
  tax_rate_id: "",
  short_description: "",
  description: "",
  ingredients: "",
  allergen_info: "",
  nutrition_text: "",
  country_of_origin: "",
  country_code: "",
  net_weight: "",
  pack_size: "",
  packaging_type: "",
  flavour: "",
  spice_level: "",
  preparation_instructions: "",
  storage_instructions: "",
  diet_type: "not_applicable",
  manufacturing_info: "",
  expiry_info: "",
  best_before_info: "",
  shelf_life_info: "",
  import_info: "",
  compliance_verified: false,
  mrp_inr: 0,
  selling_price_inr: 0,
  status: "draft",
  is_featured: false,
  is_bestseller: false,
  is_new_arrival: false,
  is_trending: false,
  is_rare_find: false,
  is_mystery_box: false,
  collection_ids: [],
};

export function ProductsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [search, setSearch] = useState(() => searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [stockFilter, setStockFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortBy, setSortBy] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [taxRates, setTaxRates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [collections, setCollections] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [syncingCatalogue, setSyncingCatalogue] = useState(false);
  const [syncConfirmOpen, setSyncConfirmOpen] = useState(false);
  const [activatingAll, setActivatingAll] = useState(false);
  const [activateConfirmOpen, setActivateConfirmOpen] = useState(false);
  const [syncingImages, setSyncingImages] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [importingCsv, setImportingCsv] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [detailProductId, setDetailProductId] = useState(null);
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadLookups = useCallback(async () => {
    try {
      const [cats, brs, sups, taxes, ctys, cols] = await Promise.all([
        listCategories(),
        listBrands(),
        listSuppliers(),
        listTaxRates(),
        listCountries().catch(() => []),
        listCollections().catch(() => []),
      ]);
      setCategories(cats);
      setBrands(brs);
      setSuppliers(sups);
      setTaxRates(taxes);
      setCountries(ctys);
      setCollections(cols);
    } catch {
      // Errors surfaced when main query runs
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listProducts({
        search,
        status: statusFilter,
        categoryId: categoryFilter,
        country: countryFilter,
        brandId: brandFilter,
        sortBy,
        sortDir,
        page,
        pageSize,
      });
      setItems(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter, countryFilter, brandFilter, sortBy, sortDir, page]);

  useEffect(() => {
    loadLookups();
  }, [loadLookups]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyProduct);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      barcode: p.barcode || "",
      brand_id: p.brand_id || "",
      category_id: p.category_id || "",
      subcategory_id: p.subcategory_id || "",
      supplier_id: p.supplier_id || "",
      tax_rate_id: p.tax_rate_id || "",
      short_description: p.short_description || "",
      description: p.description || "",
      ingredients: p.ingredients || "",
      allergen_info: p.allergen_info || "",
      nutrition_text: p.nutrition_info?.summary || "",
      country_of_origin: p.country_of_origin || "",
      country_code: p.country_code || "",
      net_weight: p.net_weight || "",
      pack_size: p.pack_size || "",
      packaging_type: p.packaging_type || "",
      flavour: p.flavour || "",
      spice_level: p.spice_level || "",
      preparation_instructions: p.preparation_instructions || "",
      storage_instructions: p.storage_instructions || "",
      diet_type: p.diet_type || "not_applicable",
      manufacturing_info: p.manufacturing_info || "",
      expiry_info: p.expiry_info || "",
      best_before_info: p.best_before_info || "",
      shelf_life_info: p.shelf_life_info || "",
      import_info: p.import_info || "",
      compliance_verified: Boolean(p.compliance_verified),
      mrp_inr: p.mrp_inr,
      selling_price_inr: p.selling_price_inr,
      status: p.status,
      is_featured: Boolean(p.is_featured),
      is_bestseller: Boolean(p.is_bestseller),
      is_new_arrival: Boolean(p.is_new_arrival),
      is_trending: Boolean(p.is_trending),
      is_rare_find: Boolean(p.is_rare_find),
      is_mystery_box: Boolean(p.is_mystery_box),
      collection_ids: (p.collection_products || []).map((cp) => cp.collection_id),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleAutoGenerateSku = () => {
    const cat = categories.find((c) => c.id === form.category_id);
    const sub = categories.find((c) => c.id === form.subcategory_id);
    const existingSkus = items.map((i) => i.sku);
    const nextSku = getNextAvailableSku(
      cat?.slug || "",
      sub?.slug || "",
      form.country_code || form.country_of_origin,
      existingSkus,
    );
    setForm((p) => ({ ...p, sku: nextSku }));
  };

  const handleSyncGlobalCatalogue = async () => {
    setSyncingCatalogue(true);
    setError(null);
    try {
      const report = await syncGlobalSnacksCatalogue(user?.id);
      setSyncConfirmOpen(false);
      setFeedback(
        `Catalogue Synced: +${report.categoriesCreated} categories, +${report.subcategoriesCreated} subcategories, +${report.collectionsCreated} collections, +${report.brandsCreated} brands, +${report.productsAdded} products added (${report.productsSkipped} existing skipped).${
          report.migration002Pending
            ? " Note: Migration 002 (countries & collections) is not applied in Supabase SQL Editor yet, so products synced using Phase 1 columns."
            : ""
        }`,
      );
      await Promise.all([loadLookups(), loadProducts()]);
    } catch (err) {
      setError(err.message);
      setSyncConfirmOpen(false);
    } finally {
      setSyncingCatalogue(false);
    }
  };

  const handleActivateAndPriceAll = async () => {
    setActivatingAll(true);
    setError(null);
    try {
      const res = await activateAndPriceSeededProducts(user?.id);
      setActivateConfirmOpen(false);
      setFeedback(
        `Activated & priced ${res.updated} international snacks (and linked Under ₹99 items). Refresh /shop to view them live.`,
      );
      await loadProducts();
    } catch (err) {
      setError(err.message);
      setActivateConfirmOpen(false);
    } finally {
      setActivatingAll(false);
    }
  };

  const handleSyncImagesToStorage = async () => {
    setSyncingImages(true);
    setError(null);
    try {
      const res = await syncProductImagesToStorage();
      setFeedback(
        `Uploaded & linked ${res.uploaded} product images to Supabase Storage (${res.skipped} already linked).`,
      );
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSyncingImages(false);
    }
  };

  const handleExportCatalogue = async () => {
    setError(null);
    try {
      const all = await listAllProductsForExport();
      exportRowsToCsv(
        `ni-hao-snacks-catalogue-${new Date().toISOString().slice(0, 10)}.csv`,
        [
          "SKU",
          "Name",
          "Slug",
          "Category",
          "Subcategory",
          "Brand",
          "Country",
          "Country Code",
          "Net Weight",
          "Pack Size",
          "Packaging Type",
          "MRP INR",
          "Selling Price INR",
          "Diet Type",
          "Compliance Verified",
          "Status",
        ],
        all.map((r) => [
          r.sku,
          r.name,
          r.slug,
          r.category?.name || "",
          r.subcategory?.name || "",
          r.brands?.name || "",
          r.country_of_origin || "",
          r.country_code || "",
          r.net_weight || "",
          r.pack_size || "",
          r.packaging_type || "",
          r.mrp_inr,
          r.selling_price_inr,
          r.diet_type,
          r.compliance_verified ? "YES" : "NO",
          r.status,
        ]),
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleImportCsvSubmit = async (e) => {
    e.preventDefault();
    if (!csvText.trim()) return;
    setImportingCsv(true);
    setError(null);
    try {
      const res = await importProductsFromCsv(csvText, user?.id);
      setImportModalOpen(false);
      setCsvText("");
      setFeedback(
        `CSV Import complete: ${res.imported} imported, ${res.skipped} duplicates skipped.${res.rejected.length ? ` Rejected (${res.rejected.length}): ${res.rejected.slice(0, 3).join("; ")}` : ""}`,
      );
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setImportingCsv(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateProductInput(form);
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        nutrition_info: form.nutrition_text?.trim()
          ? { summary: form.nutrition_text.trim() }
          : null,
      };
      if (editing) {
        await updateProduct(editing.id, payload, user?.id);
        setFeedback(`Updated product "${form.name}".`);
      } else {
        await createProduct(payload, user?.id);
        setFeedback(`Created product "${form.name}" with default variant & stock record.`);
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setError(null);
    try {
      await deleteProduct(deleteTarget.id);
      setFeedback(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleStatus = async (p) => {
    const next = p.status === "active" ? "inactive" : "active";
    setError(null);
    try {
      await updateProductStatus(p.id, next, user?.id);
      setFeedback(`"${p.name}" is now ${next}.`);
      await loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBulkAction = async (statusValue) => {
    if (selectedIds.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      await bulkUpdateProducts(selectedIds, { status: statusValue }, user?.id);
      setFeedback(`Updated ${selectedIds.length} products to "${statusValue}".`);
      setSelectedIds([]);
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredItems = items.filter((r) => {
    if (!stockFilter) return true;
    const totalStock = (r.product_variants || []).reduce(
      (s, v) => s + Number(v.inventory_levels?.current_stock || 0),
      0,
    );
    const minThreshold = Math.min(
      ...(r.product_variants || []).map((v) => Number(v.inventory_levels?.low_stock_threshold ?? 10)),
      10,
    );
    if (stockFilter === "out") return totalStock <= 0;
    if (stockFilter === "low") return totalStock > 0 && totalStock <= minThreshold;
    if (stockFilter === "in") return totalStock > 0;
    return true;
  });

  const handleArchive = async () => {
    if (!archiveTarget) return;
    setSaving(true);
    setError(null);
    try {
      await updateProductStatus(archiveTarget.id, "archived", user?.id);
      setFeedback(`Archived "${archiveTarget.name}".`);
      setArchiveTarget(null);
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const mainCategories = categories.filter((c) => !c.parent_id);
  const subCategories = categories.filter(
    (c) => c.parent_id && (!form.category_id || c.parent_id === form.category_id),
  );

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <TextInput
            placeholder="Search name, SKU, slug..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-56"
          />
          <SelectInput
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="w-44"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </SelectInput>
          <SelectInput
            value={countryFilter}
            onChange={(e) => {
              setCountryFilter(e.target.value);
              setPage(1);
            }}
            className="w-40"
          >
            <option value="">All Countries</option>
            {countries.map((cty) => (
              <option key={cty.code} value={cty.name}>
                {cty.name}
              </option>
            ))}
          </SelectInput>
          <SelectInput
            value={brandFilter}
            onChange={(e) => {
              setBrandFilter(e.target.value);
              setPage(1);
            }}
            className="w-40"
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </SelectInput>
          <SelectInput
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-36"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
          </SelectInput>
          <SelectInput
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="w-36"
          >
            <option value="">All Stock</option>
            <option value="in">In Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </SelectInput>
          <SelectInput
            value={`${sortBy}:${sortDir}`}
            onChange={(e) => {
              const [field, dir] = e.target.value.split(":");
              setSortBy(field);
              setSortDir(dir);
            }}
            className="w-44"
          >
            <option value="created_at:desc">Newest First</option>
            <option value="name:asc">Name (A-Z)</option>
            <option value="selling_price_inr:asc">Price (Low-High)</option>
            <option value="selling_price_inr:desc">Price (High-Low)</option>
          </SelectInput>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={handleExportCatalogue}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setImportModalOpen(true)}>
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setSyncConfirmOpen(true)}>
            <RefreshCw className="h-3.5 w-3.5" />
            Sync Global Catalogue
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setActivateConfirmOpen(true)}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            Activate & Price All
          </Button>
          <Button
            size="sm"
            variant="secondary"
            loading={syncingImages}
            onClick={handleSyncImagesToStorage}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Sync Product Images
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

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

      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-line)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs">
        <p className="text-[var(--text-muted)]">
          Showing <strong>{items.length}</strong> of <strong>{total}</strong> products.{" "}
          Only products with status <strong className="text-[var(--text-primary)]">Active</strong>{" "}
          appear on the public storefront (<code>/shop</code>).
        </p>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={statusFilter === "draft" ? "primary" : "secondary"}
            onClick={() => {
              setStatusFilter("draft");
              setPage(1);
            }}
          >
            View Drafts
          </Button>
          <Button
            size="sm"
            variant={statusFilter === "active" ? "primary" : "secondary"}
            onClick={() => {
              setStatusFilter("active");
              setPage(1);
            }}
          >
            View Published
          </Button>
          {statusFilter && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setStatusFilter("");
                setPage(1);
              }}
            >
              All
            </Button>
          )}
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--text-primary)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs">
          <span className="font-bold uppercase tracking-[0.1em]">
            {selectedIds.length} Selected
          </span>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => handleBulkAction("active")} loading={saving}>
              Bulk Publish (Active)
            </Button>
            <Button size="sm" variant="secondary" onClick={() => handleBulkAction("draft")} loading={saving}>
              Bulk Unpublish (Draft)
            </Button>
            <Button size="sm" variant="secondary" onClick={() => handleBulkAction("inactive")} loading={saving}>
              Bulk Deactivate
            </Button>
            <Button size="sm" variant="secondary" onClick={() => handleBulkAction("archived")} loading={saving}>
              Bulk Archive
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>
              Clear
            </Button>
          </div>
        </div>
      )}

      <DataTable
        loading={loading}
        rows={filteredItems}
        selectable
        selectedIds={selectedIds}
        onToggleSelect={(id) =>
          setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
          )
        }
        onToggleAll={(checked) =>
          setSelectedIds(checked ? filteredItems.map((r) => r.id) : [])
        }
        emptyTitle="No products found"
        emptyDescription="Add your first food product (ensure at least one category is created first)."
        columns={[
          {
            key: "name",
            header: "Product",
            render: (r) => {
              const primaryImgUrl = getPrimaryProductImageUrl(r);
              return (
                <div className="flex items-center gap-3">
                  {primaryImgUrl ? (
                    <img
                      src={primaryImgUrl}
                      alt={r.name}
                      className="h-10 w-10 border border-[var(--border-line)] object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center border border-[var(--border-line)] bg-[var(--bg-subtle)] text-[10px] text-[var(--text-muted)]">
                      IMG
                    </div>
                  )}
                  <div>
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">SKU: {r.sku}</p>
                  </div>
                </div>
              );
            },
          },
          {
            key: "category",
            header: "Category",
            render: (r) =>
              `${r.category?.name || "—"}${r.subcategory ? ` / ${r.subcategory.name}` : ""}`,
          },
          {
            key: "selling_price_inr",
            header: "Price (INR)",
            render: (r) => {
              const mrp = Number(r.mrp_inr || 0);
              const selling = Number(r.selling_price_inr || 0);
              const pct = mrp > selling && selling > 0 ? Math.round(((mrp - selling) / mrp) * 100) : 0;
              return (
                <div>
                  <p className="font-semibold">
                    {formatInr(selling)}{" "}
                    {pct > 0 && (
                      <span className="ml-1 text-[10px] font-bold text-[var(--color-success)]">
                        (-{pct}%)
                      </span>
                    )}
                  </p>
                  {mrp > selling && (
                    <p className="text-xs text-[var(--text-muted)] line-through">
                      {formatInr(mrp)}
                    </p>
                  )}
                </div>
              );
            },
          },
          {
            key: "variants",
            header: "Variants / Stock",
            render: (r) => {
              const totalStock = (r.product_variants || []).reduce(
                (s, v) => s + Number(v.inventory_levels?.current_stock || 0),
                0,
              );
              return (
                <span className="text-xs">
                  {r.product_variants?.length || 0} var · <strong>{totalStock}</strong> units
                </span>
              );
            },
          },
          {
            key: "status",
            header: "Status",
            render: (r) => <Badge variant={statusToBadgeVariant(r.status)}>{r.status}</Badge>,
          },
          {
            key: "actions",
            header: "Actions",
            render: (r) => (
              <div className="flex justify-end gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setDetailProductId(r.id)}
                  title="Variants, Images & Food Details"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Manage
                </Button>
                <Button size="sm" variant="secondary" onClick={() => openEdit(r)}>
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleQuickToggleStatus(r)}
                  title={r.status === "active" ? "Deactivate / Unpublish" : "Activate / Publish"}
                >
                  <Power className="h-3.5 w-3.5" />
                </Button>
                {r.status !== "archived" && (
                  <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(r)} title="Archive">
                    <Archive className="h-3.5 w-3.5" />
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(r)} title="Delete">
                  <Trash2 className="h-3.5 w-3.5 text-[var(--color-error)]" />
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Product — ${editing.name}` : "Add New Food Product"}
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput
              label="Product Name *"
              value={form.name}
              error={formErrors.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((p) => ({
                  ...p,
                  name,
                  slug: editing ? p.slug : slugify(name),
                }));
              }}
            />
            <TextInput
              label="Slug *"
              value={form.slug}
              error={formErrors.slug}
              onChange={(e) => setForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
            />
            <div>
              <TextInput
                label="Primary SKU *"
                value={form.sku}
                error={formErrors.sku}
                onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value.toUpperCase() }))}
              />
              <button
                type="button"
                onClick={handleAutoGenerateSku}
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <Sparkles className="h-3 w-3" />
                Auto-generate SNK-CAT-CTY-NNN
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput
              label="Barcode / EAN / UPC (Optional)"
              placeholder="e.g. 8801073110502"
              value={form.barcode}
              onChange={(e) => setForm((p) => ({ ...p, barcode: e.target.value }))}
            />
            <div className="flex items-end pb-2 text-xs text-[var(--text-muted)]">
              Discount:{" "}
              <strong className="ml-1 text-[var(--text-primary)]">
                {Number(form.mrp_inr) > Number(form.selling_price_inr) && Number(form.selling_price_inr) > 0
                  ? `${Math.round(((Number(form.mrp_inr) - Number(form.selling_price_inr)) / Number(form.mrp_inr)) * 100)}% OFF`
                  : "0%"}
              </strong>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <SelectInput
              label="Main Category *"
              value={form.category_id}
              error={formErrors.category_id}
              onChange={(e) =>
                setForm((p) => ({ ...p, category_id: e.target.value, subcategory_id: "" }))
              }
            >
              <option value="">Select Category</option>
              {(mainCategories.length > 0 ? mainCategories : categories).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </SelectInput>

            <SelectInput
              label="Subcategory"
              value={form.subcategory_id}
              onChange={(e) => setForm((p) => ({ ...p, subcategory_id: e.target.value }))}
            >
              <option value="">None</option>
              {subCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </SelectInput>

            <SelectInput
              label="Brand"
              value={form.brand_id}
              onChange={(e) => setForm((p) => ({ ...p, brand_id: e.target.value }))}
            >
              <option value="">Select Brand</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </SelectInput>

            <SelectInput
              label="Supplier"
              value={form.supplier_id}
              onChange={(e) => setForm((p) => ({ ...p, supplier_id: e.target.value }))}
            >
              <option value="">None</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </SelectInput>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <TextInput
              label="MRP (INR) *"
              type="number"
              step="0.01"
              value={form.mrp_inr}
              error={formErrors.mrp_inr}
              onChange={(e) => setForm((p) => ({ ...p, mrp_inr: e.target.value }))}
            />
            <TextInput
              label="Selling Price (INR) *"
              type="number"
              step="0.01"
              value={form.selling_price_inr}
              error={formErrors.selling_price_inr}
              onChange={(e) => setForm((p) => ({ ...p, selling_price_inr: e.target.value }))}
            />
            <SelectInput
              label="GST / Tax Rule"
              value={form.tax_rate_id}
              onChange={(e) => setForm((p) => ({ ...p, tax_rate_id: e.target.value }))}
            >
              <option value="">Unassigned</option>
              {taxRates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.total_rate_percent}%)
                </option>
              ))}
            </SelectInput>
            <SelectInput
              label="Status"
              value={form.status}
              error={formErrors.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="draft">Draft (Unverified / Pending)</option>
              <option value="active">Active (Published)</option>
              <option value="inactive">Inactive</option>
              <option value="archived">Archived</option>
            </SelectInput>
          </div>
          {getPublishReadinessIssues(form).length > 0 && (
            <div className="border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-muted)]">
              <strong className="text-[var(--text-primary)]">Publish Readiness Gate:</strong>{" "}
              {getPublishReadinessIssues(form).join(" ")}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Short Description"
              value={form.short_description}
              onChange={(e) => setForm((p) => ({ ...p, short_description: e.target.value }))}
            />
            <SelectInput
              label="Dietary Classification (Verified Only)"
              value={form.diet_type}
              onChange={(e) => setForm((p) => ({ ...p, diet_type: e.target.value }))}
            >
              <option value="not_applicable">Not Specified / Unverified</option>
              <option value="veg">Vegetarian</option>
              <option value="non_veg">Non-Vegetarian</option>
              <option value="egg">Contains Egg</option>
              <option value="vegan">Vegan</option>
            </SelectInput>
          </div>

          <TextArea
            label="Full Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />

          <div className="border-t border-[var(--border-line)] pt-4">
            <p className="editorial-label mb-3 text-[var(--text-muted)]">
              Food Labelling & Compliance Information
            </p>
            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <TextInput
                  label="Country of Origin"
                  list="nihao-country-list"
                  value={form.country_of_origin}
                  onChange={(e) => {
                    const name = e.target.value;
                    const matched = countries.find((c) => c.name.toLowerCase() === name.toLowerCase());
                    setForm((p) => ({
                      ...p,
                      country_of_origin: name,
                      country_code: matched?.code || resolveCountrySkuCode(name),
                    }));
                  }}
                />
                <datalist id="nihao-country-list">
                  {countries.map((c) => (
                    <option key={c.code} value={c.name} />
                  ))}
                </datalist>
              </div>
              <TextInput
                label="Net Weight"
                placeholder="e.g. 140g"
                value={form.net_weight}
                onChange={(e) => setForm((p) => ({ ...p, net_weight: e.target.value }))}
              />
              <TextInput
                label="Pack Size"
                placeholder="e.g. Single Pack"
                value={form.pack_size}
                onChange={(e) => setForm((p) => ({ ...p, pack_size: e.target.value }))}
              />
              <TextInput
                label="Packaging Type"
                placeholder="Foil Pouch / Box / Jar / Tin"
                value={form.packaging_type}
                onChange={(e) => setForm((p) => ({ ...p, packaging_type: e.target.value }))}
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <TextInput
                label="Flavour"
                placeholder="e.g. Spicy Kimchi"
                value={form.flavour}
                onChange={(e) => setForm((p) => ({ ...p, flavour: e.target.value }))}
              />
              <TextInput
                label="Spice Level (if applicable)"
                placeholder="Mild / Medium / Spicy / 2X Spicy"
                value={form.spice_level}
                onChange={(e) => setForm((p) => ({ ...p, spice_level: e.target.value }))}
              />
              <TextInput
                label="Import Information"
                placeholder="Importer / Country origin notes"
                value={form.import_info}
                onChange={(e) => setForm((p) => ({ ...p, import_info: e.target.value }))}
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <TextArea
                label="Ingredients (Verified Manufacturer Data)"
                rows={2}
                value={form.ingredients}
                onChange={(e) => setForm((p) => ({ ...p, ingredients: e.target.value }))}
              />
              <TextArea
                label="Allergen Information (Verified Manufacturer Data)"
                rows={2}
                value={form.allergen_info}
                onChange={(e) => setForm((p) => ({ ...p, allergen_info: e.target.value }))}
              />
              <TextArea
                label="Nutrition Information (per serving / 100g)"
                rows={2}
                value={form.nutrition_text}
                onChange={(e) => setForm((p) => ({ ...p, nutrition_text: e.target.value }))}
              />
              <TextArea
                label="Storage Instructions"
                rows={2}
                value={form.storage_instructions}
                onChange={(e) => setForm((p) => ({ ...p, storage_instructions: e.target.value }))}
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-4">
              <TextInput
                label="Manufacturing Info"
                value={form.manufacturing_info}
                onChange={(e) => setForm((p) => ({ ...p, manufacturing_info: e.target.value }))}
              />
              <TextInput
                label="Expiry Info"
                value={form.expiry_info}
                onChange={(e) => setForm((p) => ({ ...p, expiry_info: e.target.value }))}
              />
              <TextInput
                label="Best-Before Info"
                placeholder="e.g. Best before 12 months from mfg"
                value={form.best_before_info}
                onChange={(e) => setForm((p) => ({ ...p, best_before_info: e.target.value }))}
              />
              <TextInput
                label="Shelf-Life Info"
                placeholder="e.g. 9 Months Ambient"
                value={form.shelf_life_info}
                onChange={(e) => setForm((p) => ({ ...p, shelf_life_info: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid gap-3 border-t border-[var(--border-line)] pt-4 sm:grid-cols-3">
            <CheckboxInput
              label="Compliance & Food-Safety Verified"
              description="Required before publishing Active."
              checked={form.compliance_verified}
              onChange={(e) => setForm((p) => ({ ...p, compliance_verified: e.target.checked }))}
            />
            <CheckboxInput
              label="Feature on Homepage"
              checked={form.is_featured}
              onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))}
            />
            <CheckboxInput
              label="Best Seller"
              checked={form.is_bestseller}
              onChange={(e) => setForm((p) => ({ ...p, is_bestseller: e.target.checked }))}
            />
            <CheckboxInput
              label="New Arrival"
              checked={form.is_new_arrival}
              onChange={(e) => setForm((p) => ({ ...p, is_new_arrival: e.target.checked }))}
            />
            <CheckboxInput
              label="Trending Snack"
              checked={form.is_trending}
              onChange={(e) => setForm((p) => ({ ...p, is_trending: e.target.checked }))}
            />
            <CheckboxInput
              label="Rare International Find"
              checked={form.is_rare_find}
              onChange={(e) => setForm((p) => ({ ...p, is_rare_find: e.target.checked }))}
            />
          </div>

          {collections.length > 0 && (
            <div className="max-h-36 overflow-y-auto border border-[var(--border-line)] p-3">
              <p className="editorial-label mb-2">Assign Special Collections</p>
              <div className="grid gap-1.5 sm:grid-cols-3">
                {collections.map((col) => (
                  <label key={col.id} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={form.collection_ids.includes(col.id)}
                      onChange={() =>
                        setForm((p) => ({
                          ...p,
                          collection_ids: p.collection_ids.includes(col.id)
                            ? p.collection_ids.filter((id) => id !== col.id)
                            : [...p.collection_ids, col.id],
                        }))
                      }
                    />
                    <span className="truncate">{col.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-[var(--border-line)] pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save Product" : "Create Product"}
            </Button>
          </div>
        </form>
      </Modal>

      <ProductDetailModal
        productId={detailProductId}
        open={Boolean(detailProductId)}
        onClose={() => setDetailProductId(null)}
        onUpdated={loadProducts}
      />

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
        loading={saving}
        title="Archive Product"
        message={`Archive "${archiveTarget?.name}"? Historical orders referencing this product remain preserved.`}
        confirmLabel="Archive"
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Product"
        message={`Permanently delete "${deleteTarget?.name}"? Products referenced by orders cannot be deleted and should be archived instead.`}
        confirmLabel="Delete Product"
      />

      <ConfirmDialog
        open={syncConfirmOpen}
        onClose={() => setSyncConfirmOpen(false)}
        onConfirm={handleSyncGlobalCatalogue}
        loading={syncingCatalogue}
        title="Sync Global Snacks Catalogue"
        message="Idempotently inserts missing main categories (15), subcategories (162), countries (15), collections (18), brands (29), and priced active products (113) without creating duplicates or overwriting existing items."
        confirmLabel="Run Catalogue Sync"
      />

      <ConfirmDialog
        open={activateConfirmOpen}
        onClose={() => setActivateConfirmOpen(false)}
        onConfirm={handleActivateAndPriceAll}
        loading={activatingAll}
        title="Activate & Price All 113 Products"
        message="Sets status = 'active' and assigns product-specific INR MRP and selling prices across all 113 seeded products and their default variants so they appear on /shop, /country/*, and /collection/*."
        confirmLabel="Activate & Price All"
      />

      <Modal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Import Product Catalogue (CSV)"
        subtitle="Headers: name, category_slug, subcategory_slug, brand_slug, country_of_origin, net_weight, pack_size, packaging_type, mrp_inr, selling_price_inr, ingredients, allergen_info, storage_instructions, diet_type, status"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleImportCsvSubmit} className="space-y-4">
          <div>
            <label className="editorial-label mb-2 block">Upload CSV File</label>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                file.text().then((txt) => setCsvText(txt));
              }}
              className="text-xs"
            />
          </div>
          <TextArea
            label="Or Paste CSV Content"
            rows={8}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="name,category_slug,subcategory_slug,brand_slug,country_of_origin,net_weight,mrp_inr,selling_price_inr"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setImportModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={importingCsv}>
              Import Products
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
