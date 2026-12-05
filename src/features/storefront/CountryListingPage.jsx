import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/common/Button";
import { StatePanel } from "@/components/common/StatePanel";
import { SelectInput } from "@/components/forms/FormField";
import { SnackProductCard } from "@/components/storefront/SnackProductCard";
import { SEED_COUNTRIES } from "@/data/globalSnacksSeed";
import { fetchActiveCountries, fetchStorefrontProducts } from "@/services/storefrontService";

export function CountryListingPage() {
  const { slug } = useParams();
  const [country, setCountry] = useState(
    () => SEED_COUNTRIES.find((c) => c.slug === slug) || null,
  );
  const [products, setProducts] = useState([]);
  const [sort, setSort] = useState("popular");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchActiveCountries()
      .then((rows) => {
        const list = rows.length > 0 ? rows : SEED_COUNTRIES;
        const matched = list.find((c) => c.slug === slug) || null;
        if (mounted) setCountry(matched);
        return fetchStorefrontProducts({
          country: matched?.code || slug,
          sort,
        });
      })
      .then((items) => {
        if (mounted) setProducts(items);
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
        to="/countries"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Countries
      </Link>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-line)] pb-6">
        <div>
          <p className="editorial-label text-[var(--text-muted)]">
            {country ? `${country.code} · ${country.region || "Country Origin"}` : "Country Origin"}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            {country ? `${country.name} Packaged Snacks` : slug}
          </h1>
          {country?.description && (
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">{country.description}</p>
          )}
        </div>

        <SelectInput
          aria-label="Sort country products"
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
        <StatePanel kind="loading" title={`Loading snacks from ${country?.name || slug}...`} />
      ) : error ? (
        <StatePanel kind="error" title="Unable to load country catalogue" description={error} />
      ) : products.length === 0 ? (
        <StatePanel
          kind="empty"
          title={`No published snacks from ${country?.name || slug} yet`}
          description="Verify and publish products for this country in Admin -> Products to make them purchasable here."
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
