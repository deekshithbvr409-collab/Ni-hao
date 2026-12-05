import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput } from "@/components/forms/FormField";
import { SnackProductCard } from "@/components/storefront/SnackProductCard";
import { SEED_COLLECTIONS } from "@/data/globalSnacksSeed";
import { fetchActiveCollections, fetchStorefrontProducts } from "@/services/storefrontService";

export function CollectionDetailPage() {
  const { slug } = useParams();
  const [collection, setCollection] = useState(
    () => SEED_COLLECTIONS.find((c) => c.slug === slug) || null,
  );
  const [products, setProducts] = useState([]);
  const [sort, setSort] = useState("popular");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      fetchActiveCollections().catch(() => []),
      fetchStorefrontProducts({
        collectionSlug: slug === "under-99" ? "" : slug,
        maxPrice: slug === "under-99" ? 99 : "",
        sort,
      }),
    ])
      .then(([cols, items]) => {
        if (!mounted) return;
        const list = cols.length > 0 ? cols : SEED_COLLECTIONS;
        setCollection(list.find((c) => c.slug === slug) || null);
        setProducts(items);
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
  }, [slug, sort]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12">
      <Link
        to="/collections"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Collections
      </Link>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-line)] pb-6">
        <div>
          <p className="editorial-label text-[var(--text-muted)]">
            {collection?.collection_type || "Special Collection"}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            {collection?.name || slug.replace(/-/g, " ")}
          </h1>
          {collection?.description && (
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
              {collection.description}
            </p>
          )}
        </div>

        <SelectInput
          aria-label="Sort collection products"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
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

      {loading ? (
        <StatePanel kind="loading" title="Loading collection..." />
      ) : error ? (
        <StatePanel kind="error" title="Error loading collection" description={error} />
      ) : products.length === 0 ? (
        <StatePanel
          kind="empty"
          title="No published products in this collection yet"
          description="Verify and publish products assigned to this collection in Admin -> Products or Admin -> Collections."
          action={
            <Link to="/shop">
              <Button variant="secondary">Browse All Snacks</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <SnackProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
