import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { CheckboxInput, SelectInput, TextInput } from "@/components/forms/FormField";
import { SnackProductCard } from "@/components/storefront/SnackProductCard";
import { SEED_COUNTRIES } from "@/data/globalSnacksSeed";
import {
  fetchActiveBrands,
  fetchActiveCategories,
  fetchActiveCountries,
  fetchStorefrontProducts,
} from "@/services/storefrontService";

export function ShopCatalogPage() {
  const { slug: categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [countries, setCountries] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get("q") || "",
    country: searchParams.get("country") || "",
    categoryId: "",
    subcategoryId: "",
    brandId: "",
    minPrice: "",
    maxPrice: "",
    weight: "",
    flavour: "",
    spiceLevel: "",
    dietType: "",
    allergenFree: "",
    inStockOnly: false,
    sort: "popular",
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchParams.get("q") || prev.search,
      country: searchParams.get("country") || prev.country,
    }));
  }, [searchParams]);

  useEffect(() => {
    Promise.all([
      fetchActiveCategories().catch(() => []),
      fetchActiveBrands().catch(() => []),
      fetchActiveCountries().catch(() => []),
    ]).then(([cats, brs, ctys]) => {
      setCategories(cats);
      setBrands(brs);
      setCountries(ctys.length > 0 ? ctys : SEED_COUNTRIES);

      if (categorySlug) {
        const matched = cats.find((c) => c.slug === categorySlug);
        if (matched) {
          setFilters((prev) => ({
            ...prev,
            categoryId: matched.parent_id ? matched.parent_id : matched.id,
            subcategoryId: matched.parent_id ? matched.id : "",
          }));
        }
      }
    });
  }, [categorySlug]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchStorefrontProducts(filters);
      setProducts(items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const mainCategories = useMemo(
    () => categories.filter((c) => !c.parent_id),
    [categories],
  );
  const subcategories = useMemo(
    () =>
      categories.filter(
        (c) => c.parent_id && (!filters.categoryId || c.parent_id === filters.categoryId),
      ),
    [categories, filters.categoryId],
  );

  const activeCategoryName = useMemo(() => {
    if (!categorySlug) return "All Packaged Snacks";
    return categories.find((c) => c.slug === categorySlug)?.name || categorySlug.replace(/-/g, " ");
  }, [categories, categorySlug]);

  const clearFilters = () => {
    setFilters({
      search: "",
      country: "",
      categoryId: "",
      subcategoryId: "",
      brandId: "",
      minPrice: "",
      maxPrice: "",
      weight: "",
      flavour: "",
      spiceLevel: "",
      dietType: "",
      allergenFree: "",
      inStockOnly: false,
      sort: "popular",
    });
    setSearchParams({});
  };

  const filterForm = (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[var(--border-line)] pb-2">
        <p className="editorial-label">Filter Catalogue</p>
        <button
          type="button"
          onClick={clearFilters}
          className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          Reset
        </button>
      </div>

      <TextInput
        label="Keyword"
        placeholder="Name, SKU, flavour..."
        value={filters.search}
        onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
      />

      <SelectInput
        label="Country of Origin"
        value={filters.country}
        onChange={(e) => setFilters((p) => ({ ...p, country: e.target.value }))}
      >
        <option value="">All Countries</option>
        {countries.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </SelectInput>

      <SelectInput
        label="Main Category"
        value={filters.categoryId}
        onChange={(e) =>
          setFilters((p) => ({ ...p, categoryId: e.target.value, subcategoryId: "" }))
        }
      >
        <option value="">All Categories</option>
        {mainCategories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </SelectInput>

      <SelectInput
        label="Subcategory"
        value={filters.subcategoryId}
        onChange={(e) => setFilters((p) => ({ ...p, subcategoryId: e.target.value }))}
      >
        <option value="">All Subcategories</option>
        {subcategories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </SelectInput>

      <SelectInput
        label="Brand"
        value={filters.brandId}
        onChange={(e) => setFilters((p) => ({ ...p, brandId: e.target.value }))}
      >
        <option value="">All Brands</option>
        {brands.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </SelectInput>

      <div className="grid grid-cols-2 gap-2">
        <TextInput
          label="Min ₹"
          type="number"
          value={filters.minPrice}
          onChange={(e) => setFilters((p) => ({ ...p, minPrice: e.target.value }))}
        />
        <TextInput
          label="Max ₹"
          type="number"
          value={filters.maxPrice}
          onChange={(e) => setFilters((p) => ({ ...p, maxPrice: e.target.value }))}
        />
      </div>

      <TextInput
        label="Weight / Pack"
        placeholder="e.g. 140g, 50g"
        value={filters.weight}
        onChange={(e) => setFilters((p) => ({ ...p, weight: e.target.value }))}
      />

      <TextInput
        label="Flavour"
        placeholder="e.g. Carbonara, Matcha"
        value={filters.flavour}
        onChange={(e) => setFilters((p) => ({ ...p, flavour: e.target.value }))}
      />

      <SelectInput
        label="Spice Level"
        value={filters.spiceLevel}
        onChange={(e) => setFilters((p) => ({ ...p, spiceLevel: e.target.value }))}
      >
        <option value="">Any Spice Level</option>
        <option value="Mild">Mild</option>
        <option value="Medium">Medium</option>
        <option value="Spicy">Spicy</option>
        <option value="2X Spicy">2X Spicy</option>
      </SelectInput>

      <SelectInput
        label="Dietary Classification (Verified)"
        value={filters.dietType}
        onChange={(e) => setFilters((p) => ({ ...p, dietType: e.target.value }))}
      >
        <option value="">All Verified Diets</option>
        <option value="veg">Vegetarian</option>
        <option value="vegan">Vegan</option>
        <option value="egg">Contains Egg</option>
        <option value="non_veg">Non-Vegetarian</option>
      </SelectInput>

      <SelectInput
        label="Exclude Allergen (Verified)"
        value={filters.allergenFree}
        onChange={(e) => setFilters((p) => ({ ...p, allergenFree: e.target.value }))}
      >
        <option value="">No Allergen Exclusion</option>
        <option value="peanut">Peanut-Free (Verified)</option>
        <option value="soy">Soy-Free (Verified)</option>
        <option value="wheat">Wheat / Gluten-Free (Verified)</option>
        <option value="milk">Dairy-Free (Verified)</option>
        <option value="tree nut">Tree-Nut-Free (Verified)</option>
      </SelectInput>

      <CheckboxInput
        label="In Stock Only"
        checked={filters.inStockOnly}
        onChange={(e) => setFilters((p) => ({ ...p, inStockOnly: e.target.checked }))}
      />
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-line)] pb-6">
        <div>
          <p className="editorial-label text-[var(--text-muted)]">Packaged & Shelf-Stable Marketplace</p>
          <h1 className="mt-1 text-3xl font-extrabold uppercase tracking-tight">
            {activeCategoryName}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {products.length} verified active snacks matching your filters
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </Button>

          <SelectInput
            aria-label="Sort products"
            value={filters.sort}
            onChange={(e) => setFilters((p) => ({ ...p, sort: e.target.value }))}
            className="w-52"
          >
            <option value="popular">Popular Products</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">New Arrivals</option>
            <option value="bestsellers">Best Sellers</option>
            <option value="alpha">Alphabetical (A-Z)</option>
          </SelectInput>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
            {filterForm}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <StatePanel kind="loading" title="Loading packaged snacks..." />
          ) : error ? (
            <StatePanel kind="error" title="Could not load catalogue" description={error} />
          ) : products.length === 0 ? (
            <StatePanel
              kind="empty"
              title="No published (active) snacks yet"
              description="Seeded international snacks start as Draft until verified MRP/selling prices, ingredients, allergens, and shelf-life details are confirmed in the Admin Console."
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Button variant="secondary" onClick={clearFilters}>
                    Reset All Filters
                  </Button>
                  <Link to="/products">
                    <Button>Open Admin Products</Button>
                  </Link>
                </div>
              }
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
              {products.map((p) => (
                <SnackProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-80 max-w-[90vw] overflow-y-auto bg-[var(--bg-surface)] p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="editorial-label">Filters</p>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterForm}
            <Button className="mt-6 w-full" onClick={() => setMobileFiltersOpen(false)}>
              Apply Filters
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
