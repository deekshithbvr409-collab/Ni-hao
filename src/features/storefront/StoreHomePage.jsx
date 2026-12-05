import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Globe2, PackageCheck, Search, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { Button } from "@/components/common/Button";
import { SnackProductCard } from "@/components/storefront/SnackProductCard";
import {
  SEED_COUNTRIES,
  SEED_MAIN_CATEGORIES,
} from "@/data/globalSnacksSeed";
import {
  fetchActiveBanners,
  fetchActiveCategories,
  fetchActiveCountries,
  fetchStorefrontProducts,
} from "@/services/storefrontService";

function ProductShelfSection({ id, eyebrow, title, viewAllTo, products, emptyNote }) {
  return (
    <section id={id} className="border-t border-[var(--border-line)] py-12 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            {eyebrow && (
              <p className="editorial-label mb-1.5 text-[var(--text-muted)]">{eyebrow}</p>
            )}
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
          </div>
          <Link
            to={viewAllTo}
            className="inline-flex items-center gap-1.5 border-b border-[var(--text-primary)] pb-0.5 text-xs font-semibold uppercase tracking-[0.14em] hover:opacity-75"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {products.slice(0, 4).map((p) => (
              <SnackProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              {emptyNote || "Verified packaged products are being published in this section."}
            </p>
            <div className="mt-3 flex justify-center gap-3">
              <Link
                to={viewAllTo}
                className="text-xs font-semibold uppercase tracking-[0.12em] underline"
              >
                Explore Category
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function StoreHomePage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [countries, setCountries] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroSearch, setHeroSearch] = useState("");
  const [recentSlugs, setRecentSlugs] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ni_hao_recently_viewed_v1");
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) setRecentSlugs(parsed);
    } catch {
      // Ignore storage read errors
    }

    let mounted = true;
    Promise.all([
      fetchStorefrontProducts({ sort: "popular" }).catch(() => []),
      fetchActiveCategories().catch(() => []),
      fetchActiveCountries().catch(() => []),
      fetchActiveBanners().catch(() => []),
    ])
      .then(([prods, cats, ctys, bans]) => {
        if (!mounted) return;
        setProducts(prods);
        setCategories(cats);
        setCountries(ctys);
        setBanners(bans);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const heroBanner = banners.find((b) => b.placement === "hero");
  const promoBanners = banners.filter((b) => b.placement !== "hero" && b.desktop_image_url);
  const displayCountries = countries.length > 0 ? countries : SEED_COUNTRIES;
  const mainCategories = categories.filter((c) => !c.parent_id);
  const displayCategories =
    mainCategories.length > 0
      ? mainCategories
      : SEED_MAIN_CATEGORIES.map((c) => ({ ...c, id: c.slug }));

  const heroSuggestions = useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    if (q.length < 2) return [];
    return products
      .filter(
        (p) =>
          (p.name || "").toLowerCase().includes(q) ||
          (p.flavour || "").toLowerCase().includes(q) ||
          (p.country_of_origin || "").toLowerCase().includes(q) ||
          (p.category?.name || "").toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [heroSearch, products]);

  // Partition active published products into the requested homepage sections
  const bySlugOrTag = (pred) => products.filter(pred);
  const featuredProducts = bySlugOrTag((p) => p.is_featured);
  const trendingProducts = bySlugOrTag((p) => p.is_trending);
  const specialOffers = bySlugOrTag((p) => {
    const defVar = p.product_variants?.find((v) => v.is_default) || p.product_variants?.[0];
    const sell = Number(defVar?.selling_price_inr ?? p.selling_price_inr ?? 0);
    const mrp = Number(defVar?.mrp_inr ?? p.mrp_inr ?? 0);
    return mrp > sell && sell > 0;
  });
  const recentlyViewed = useMemo(() => {
    if (!recentSlugs.length || !products.length) return [];
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    return recentSlugs.map((s) => bySlug.get(s)).filter(Boolean);
  }, [recentSlugs, products]);
  const recommendedProducts = useMemo(() => {
    if (recentlyViewed.length > 0) {
      const catId = recentlyViewed[0].category_id;
      const sameCat = products.filter(
        (p) => p.category_id === catId && !recentSlugs.includes(p.slug) && p.available_stock > 0,
      );
      if (sameCat.length > 0) return sameCat.slice(0, 4);
    }
    return products.filter((p) => p.available_stock > 0 && (p.is_featured || p.is_bestseller)).slice(0, 4);
  }, [products, recentlyViewed, recentSlugs]);
  const popularInternational = bySlugOrTag((p) => p.is_trending || p.is_featured);
  const koreanRamen = bySlugOrTag(
    (p) =>
      p.category?.slug === "instant-noodles-packaged-ramen" ||
      p.subcategory?.slug === "korean-ramen" ||
      p.country_code === "KOR",
  );
  const japaneseSnacks = bySlugOrTag((p) => p.country_code === "JPN");
  const chocolatesWorld = bySlugOrTag(
    (p) => p.category?.slug === "chocolates-cocoa-treats",
  );
  const spicySnacks = bySlugOrTag(
    (p) =>
      Boolean(p.spice_level) ||
      (p.collection_products || []).some((cp) => cp.collections?.slug === "spicy-snacks-collection"),
  );
  const crunchySavoury = bySlugOrTag((p) =>
    ["chips-crisps", "savoury-spicy-snacks", "popcorn-puffed-snacks", "traditional-regional-snacks"].includes(
      p.category?.slug,
    ),
  );
  const premiumImported = bySlugOrTag(
    (p) =>
      (p.collection_products || []).some((cp) => cp.collections?.slug === "premium-imported-snacks") ||
      (p.country_code && p.country_code !== "IND"),
  );
  const bestSellers = bySlugOrTag((p) => p.is_bestseller);
  const newArrivals = [...products].sort(
    (a, b) => Number(b.is_new_arrival) - Number(a.is_new_arrival) || new Date(b.created_at) - new Date(a.created_at),
  );

  return (
    <div>
      {/* 1. Explore the World of Snacks — Editorial Hero Campaign */}
      <section className="relative overflow-hidden bg-[var(--bg-subtle)]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-12 lg:px-12 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <p className="editorial-label text-[var(--text-muted)]">
              NI HAO · GLOBAL PACKAGED SNACK MARKETPLACE
            </p>
            <h1 className="text-4xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              Explore the World of Snacks
            </h1>
            <p className="max-w-xl text-base text-[var(--text-muted)] sm:text-lg">
              <strong>A WORLD OF SNACKS, ALL IN ONE PLACE.</strong> Commercially packaged,
              sealed, and shelf-stable ramen, chips, chocolates, biscuits, and regional delicacies
              from 15 countries across India.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/shop">
                <Button size="lg">Shop All Packaged Snacks</Button>
              </Link>
              <Link to="/countries">
                <Button size="lg" variant="secondary">
                  Explore by Country
                </Button>
              </Link>
            </div>

            {/* Homepage Discovery Search Bar with Live Suggestions */}
            <div className="relative max-w-xl pt-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = heroSearch.trim();
                  navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
                }}
                className="flex border border-[var(--border-line)] bg-[var(--bg-surface)]"
              >
                <div className="flex flex-1 items-center gap-2.5 px-3">
                  <Search className="h-4 w-4 text-[var(--text-muted)]" />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search snacks, ramen, chocolates, or country..."
                    aria-label="Search snacks"
                    className="h-11 w-full bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <Button type="submit" size="md">
                  Search
                </Button>
              </form>
              {heroSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 z-30 mt-1 border border-[var(--border-line)] bg-[var(--bg-surface)] shadow-md">
                  {heroSuggestions.map((p) => (
                    <Link
                      key={p.id}
                      to={`/product/${p.slug}`}
                      className="flex items-center justify-between border-b border-[var(--border-line)] px-4 py-2.5 text-xs last:border-b-0 hover:bg-[var(--bg-subtle)]"
                    >
                      <span className="truncate font-semibold">{p.name}</span>
                      <span className="shrink-0 text-[var(--text-muted)]">
                        {p.country_of_origin}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            {heroBanner?.desktop_image_url ? (
              <div className="aspect-[4/3] overflow-hidden border border-[var(--border-line)] bg-[var(--bg-surface)]">
                <img
                  src={heroBanner.desktop_image_url}
                  alt={heroBanner.title || "Explore the World of Snacks"}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
                {[
                  { code: "KOR", label: "Korean Ramen & Snacks", to: "/country/south-korea" },
                  { code: "JPN", label: "Japanese Matcha & Senbei", to: "/country/japan" },
                  { code: "USA / EUR", label: "Chocolates & Crisps", to: "/collection/chocolate-lovers-collection" },
                  { code: "IND / THA", label: "Namkeen & Seaweed", to: "/country/india" },
                ].map((tile) => (
                  <Link
                    key={tile.label}
                    to={tile.to}
                    className="flex aspect-square flex-col justify-between border border-[var(--border-line)] bg-[var(--bg-page)] p-4 transition-colors hover:border-[var(--text-primary)]"
                  >
                    <span className="editorial-label text-[var(--text-muted)]">{tile.code}</span>
                    <div>
                      <p className="text-sm font-bold leading-snug">{tile.label}</p>
                      <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em]">
                        Browse <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* High-Contrast Dark Category Strip */}
        <div className="bg-[var(--color-black)] text-white">
          <div className="mx-auto grid max-w-[1440px] divide-y divide-white/10 px-4 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-12">
            {[
              {
                title: "Korean Ramen & Dry Noodles",
                desc: "Samyang Buldak, Shin Ramyun, Jin Ramen, dry udon & soba packs.",
                to: "/category/instant-noodles-packaged-ramen",
              },
              {
                title: "Chips, Chocolates & Candies",
                desc: "Global crisps, Ritter Sport, Kinder, Matcha KitKat, Haribo & Biscoff.",
                to: "/category/chocolates-cocoa-treats",
              },
              {
                title: "Under ₹99 & Mystery Boxes",
                desc: "Pocket-friendly international picks and multi-country snack boxes.",
                to: "/collection/under-99",
              },
            ].map((band) => (
              <Link
                key={band.title}
                to={band.to}
                className="flex flex-col justify-between gap-2 py-6 md:px-6 first:md:pl-0 last:md:pr-0 hover:bg-white/[0.03]"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em]">{band.title}</p>
                  <p className="mt-1 text-xs text-white/70">{band.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90">
                  Discover <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Service-Benefit Strip */}
      <section className="border-b border-[var(--border-line)] bg-[var(--bg-surface)]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-6 px-4 py-7 sm:px-8 lg:grid-cols-4 lg:px-12">
          {[
            { icon: PackageCheck, title: "100% Packaged & Sealed", sub: "Commercially preserved shelf-stable snacks only" },
            { icon: ShieldCheck, title: "FEFO Shelf-Life Managed", sub: "Batch expiry & storage conditions tracked" },
            { icon: Globe2, title: "15 Snack Origins", sub: "Verified country of origin on every product" },
            { icon: Truck, title: "Pan-India Dispatch", sub: "Packed to protect crisps, chocolates & ramen" },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--text-primary)]" strokeWidth={1.6} />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em]">{b.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">{b.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Shop by Category Cards (15 Main Categories) */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="editorial-label mb-1.5 text-[var(--text-muted)]">15 Packaged Departments</p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Browse Snack Categories</h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 border-b border-[var(--text-primary)] pb-0.5 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              All Filters <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {displayCategories.slice(0, 15).map((cat) => (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                className="flex flex-col justify-between border border-[var(--border-line)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--text-primary)]"
              >
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Category
                </span>
                <p className="mt-2 text-sm font-bold leading-snug">{cat.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="mx-auto max-w-[1440px] px-4 py-12 text-center text-xs uppercase tracking-[0.14em] text-[var(--text-muted)] sm:px-8 lg:px-12">
          Loading curated snack shelves...
        </div>
      ) : (
        <>
          {/* Promotional Banners Strip */}
          {promoBanners.length > 0 && (
            <section className="border-t border-[var(--border-line)] bg-[var(--bg-subtle)] py-10">
              <div className="mx-auto grid max-w-[1440px] gap-4 px-4 sm:grid-cols-2 sm:px-8 lg:px-12">
                {promoBanners.slice(0, 2).map((ban) => (
                  <Link
                    key={ban.id}
                    to={ban.link_url || "/shop"}
                    className="group relative aspect-[16/7] overflow-hidden border border-[var(--border-line)] bg-[var(--bg-surface)]"
                  >
                    <img
                      src={ban.desktop_image_url}
                      alt={ban.title || "Promotional campaign"}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-black/70 px-4 py-3 text-white">
                      <p className="text-xs font-bold uppercase tracking-[0.12em]">{ban.title}</p>
                      {ban.subtitle && <p className="text-[11px] text-white/80">{ban.subtitle}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Featured Products */}
          <ProductShelfSection
            id="featured-products"
            eyebrow="Editor's Picks"
            title="Featured Products"
            viewAllTo="/shop"
            products={featuredProducts.length > 0 ? featuredProducts : popularInternational}
          />

          {/* Trending Products */}
          <ProductShelfSection
            id="trending-products"
            eyebrow="Rising Cravings"
            title="Trending International Snacks"
            viewAllTo="/collection/trending-international-snacks"
            products={trendingProducts.length > 0 ? trendingProducts : popularInternational}
          />

          {/* Special Offers (Discounted MRP -> Selling Price) */}
          {specialOffers.length > 0 && (
            <ProductShelfSection
              id="special-offers"
              eyebrow="Value Drops"
              title="Special Offers & Value Packs"
              viewAllTo="/collection/under-99"
              products={specialOffers}
            />
          )}

          {/* Recently Viewed (if visitor viewed product details) */}
          {recentlyViewed.length > 0 && (
            <ProductShelfSection
              id="recently-viewed"
              eyebrow="Your Browsing History"
              title="Recently Viewed Products"
              viewAllTo="/shop"
              products={recentlyViewed}
            />
          )}

          {/* Recommended Products */}
          {recommendedProducts.length > 0 && (
            <ProductShelfSection
              id="recommended-products"
              eyebrow="Tailored Selection"
              title="Recommended For You"
              viewAllTo="/shop"
              products={recommendedProducts}
            />
          )}

          {/* 3. Korean Ramen & Noodles */}
          <ProductShelfSection
            id="korean-ramen"
            eyebrow="Seoul Pantry"
            title="Korean Ramen & Noodles"
            viewAllTo="/collection/korean-ramen-collection"
            products={koreanRamen}
            emptyNote="Dry packaged instant ramen and noodles from South Korea appear here once verified."
          />

          {/* 4. Japanese Snack Collection */}
          <ProductShelfSection
            id="japanese-snacks"
            eyebrow="Tokyo & Uji Selections"
            title="Japanese Snack Collection"
            viewAllTo="/collection/japanese-snack-collection"
            products={japaneseSnacks}
            emptyNote="Packaged Japanese Pocky, KitKat, senbei, and dry noodles appear here once verified."
          />

          {/* 5. Chocolates Around the World */}
          <ProductShelfSection
            id="chocolates-world"
            eyebrow="Cocoa & Confectionery"
            title="Chocolates Around the World"
            viewAllTo="/collection/chocolate-lovers-collection"
            products={chocolatesWorld}
            emptyNote="Imported Belgian, German, British, American, and Japanese chocolates appear here once verified."
          />

          {/* 6. Spicy Snacks */}
          <ProductShelfSection
            id="spicy-snacks"
            eyebrow="Heat & Bold Spice"
            title="Spicy Snacks"
            viewAllTo="/collection/spicy-snacks-collection"
            products={spicySnacks}
            emptyNote="Buldak ramen, Takis Fuego, wasabi peas, and Indian spicy mixtures appear here once verified."
          />

          {/* 7. Crunchy & Savoury Snacks */}
          <ProductShelfSection
            id="crunchy-savoury"
            eyebrow="Crisps, Crackers & Namkeen"
            title="Crunchy & Savoury Snacks"
            viewAllTo="/collection/crunchy-snacks-collection"
            products={crunchySavoury}
            emptyNote="Chips, rice crackers, pretzels, murukku, and namkeen appear here once verified."
          />

          {/* 8. Discover by Country */}
          <section id="discover-by-country" className="border-t border-[var(--border-line)] bg-[var(--bg-subtle)] py-12 sm:py-16">
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="editorial-label mb-1.5 text-[var(--text-muted)]">15 Verified Origins</p>
                  <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Discover by Country</h2>
                </div>
                <Link
                  to="/countries"
                  className="inline-flex items-center gap-1.5 border-b border-[var(--text-primary)] pb-0.5 text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  All Countries <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {displayCountries.map((country) => (
                  <Link
                    key={country.code}
                    to={`/country/${country.slug}`}
                    className="group flex flex-col justify-between border border-[var(--border-line)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--text-primary)]"
                  >
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      <span>{country.code}</span>
                      <span>{country.region || "Origin"}</span>
                    </div>
                    <div className="mt-3">
                      <p className="text-sm font-bold group-hover:underline">{country.name}</p>
                      <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-muted)]">
                        {country.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* 9. Premium Imported Snacks */}
          <ProductShelfSection
            id="premium-imported"
            eyebrow="Curated Imports"
            title="Premium Imported Snacks"
            viewAllTo="/collection/premium-imported-snacks"
            products={premiumImported}
            emptyNote="Premium imported Belgian pralines, Japanese matcha treats, and Turkish specialties appear here once verified."
          />

          {/* 10. Best Sellers */}
          <ProductShelfSection
            id="best-sellers"
            eyebrow="Most Requested"
            title="Best Sellers"
            viewAllTo="/collection/best-sellers"
            products={bestSellers}
            emptyNote="Top-selling packaged snacks appear here once verified and published."
          />

          {/* 11. New Arrivals */}
          <ProductShelfSection
            id="new-arrivals"
            eyebrow="Freshly Catalogued"
            title="New Arrivals"
            viewAllTo="/collection/new-arrivals"
            products={newArrivals}
            emptyNote="Newly verified packaged international snacks appear here."
          />
        </>
      )}

      {/* Mystery Snack Boxes Editorial Strip */}
      <section className="border-t border-[var(--border-line)] bg-[var(--bg-surface)] py-12">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-6 px-4 sm:px-8 lg:px-12">
          <div className="max-w-xl space-y-2">
            <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              <Sparkles className="h-3.5 w-3.5" />
              Special Collections
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Explore All 18 Curated Snack Collections
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Shop Under ₹99 picks, Mystery Snack Boxes, Rare International Finds, Healthy Snack
              Collection, and regional assortments.
            </p>
          </div>
          <Link to="/collections">
            <Button size="lg">Browse 18 Collections</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
