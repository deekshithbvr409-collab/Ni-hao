import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SEED_COUNTRIES } from "@/data/globalSnacksSeed";
import { fetchActiveCountries } from "@/services/storefrontService";

export function CountriesPage() {
  const [countries, setCountries] = useState(SEED_COUNTRIES);

  useEffect(() => {
    fetchActiveCountries()
      .then((rows) => {
        if (rows.length > 0) setCountries(rows);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12">
      <div className="mb-10 border-b border-[var(--border-line)] pb-6">
        <p className="editorial-label text-[var(--text-muted)]">Explore by Country</p>
        <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
          Snack Origins Around the World
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
          Browse commercially packaged, sealed, and shelf-stable snacks by their verified country
          of origin.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {countries.map((country) => (
          <Link
            key={country.code}
            to={`/country/${country.slug}`}
            className="group flex flex-col justify-between border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--text-primary)]"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                <span>{country.code}</span>
                <span>{country.region}</span>
              </div>
              <h2 className="mt-3 text-lg font-bold group-hover:underline">{country.name}</h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                {country.description}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em]">
              Shop {country.name} <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
