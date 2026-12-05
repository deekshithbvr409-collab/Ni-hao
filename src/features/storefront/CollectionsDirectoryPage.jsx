import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SEED_COLLECTIONS } from "@/data/globalSnacksSeed";
import { fetchActiveCollections } from "@/services/storefrontService";

export function CollectionsDirectoryPage() {
  const [collections, setCollections] = useState(SEED_COLLECTIONS);

  useEffect(() => {
    fetchActiveCollections()
      .then((rows) => {
        if (rows.length > 0) setCollections(rows);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12">
      <div className="mb-10 border-b border-[var(--border-line)] pb-6">
        <p className="editorial-label text-[var(--text-muted)]">18 Curated Collections</p>
        <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
          Special Snack Collections
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
          Curated collections across Korean ramen, Japanese treats, chocolates, spicy snacks,
          Under ₹99 picks, and Mystery Snack Boxes.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((col) => (
          <Link
            key={col.slug}
            to={`/collection/${col.slug}`}
            className="group flex flex-col justify-between border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--text-primary)]"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                <span>{col.collection_type || "Collection"}</span>
                {col.collection_products && (
                  <span>{col.collection_products.length} items</span>
                )}
              </div>
              <h2 className="mt-3 text-lg font-bold group-hover:underline">{col.name}</h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                {col.description}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em]">
              Explore Collection <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
