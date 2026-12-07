import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { COUNTRY_BY_CODE, type CountryCode } from "@/data/countries";
import { VISAS, type VisaId } from "@/data/visas";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/offres")({
  component: AdminOffres,
});

type OfferStatus = "draft" | "published" | "archived";
type OfferRow = {
  id: string;
  status: OfferStatus;
  demo: boolean;
  title_fr: string;
  country: CountryCode;
  city: string;
  employer_name_fr: string;
  source_type: "partner" | "aggregated";
  source_name: string | null;
  source_url: string | null;
  posted_at: string;
  visa: VisaId | null;
  sponsorship: boolean;
};

const TABS: { status: OfferStatus; label: string; empty: string }[] = [
  {
    status: "draft",
    label: "À valider",
    empty: "Aucune offre à valider. Les offres importées (Adzuna) arrivent ici chaque matin.",
  },
  { status: "published", label: "Publiées", empty: "Aucune offre publiée." },
  { status: "archived", label: "Archivées", empty: "Aucune offre archivée." },
];

function AdminOffres() {
  const [tab, setTab] = useState<OfferStatus>("draft");
  const [rows, setRows] = useState<OfferRow[] | null>(null);
  const [counts, setCounts] = useState<Record<OfferStatus, number>>({
    draft: 0,
    published: 0,
    archived: 0,
  });
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("offers")
      .select(
        "id, status, demo, title_fr, country, city, employer_name_fr, source_type, source_name, source_url, posted_at, visa, sponsorship",
      )
      .eq("status", tab)
      .order("posted_at", { ascending: false })
      .limit(300);
    setRows((data as OfferRow[]) ?? []);
    const entries = await Promise.all(
      TABS.map(async ({ status }) => {
        const { count } = await supabase
          .from("offers")
          .select("id", { count: "exact", head: true })
          .eq("status", status);
        return [status, count ?? 0] as const;
      }),
    );
    setCounts(Object.fromEntries(entries) as Record<OfferStatus, number>);
  }, [tab]);

  useEffect(() => {
    setRows(null);
    load();
  }, [load]);

  const update = async (id: string, patch: Partial<OfferRow>) => {
    setError("");
    const { error } = await supabase.from("offers").update(patch).eq("id", id);
    if (error) setError(`Échec de la mise à jour : ${error.message}`);
    load();
  };

  const current = TABS.find((t) => t.status === tab)!;

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">Offres d'emploi</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Une offre ne peut être publiée qu'avec un visa renseigné. Vérifiez l'annonce d'origine
          avant de publier une offre importée.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-border">
        {TABS.map((t) => (
          <button
            key={t.status}
            type="button"
            onClick={() => setTab(t.status)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${
              tab === t.status
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label} <span className="text-muted-foreground">({counts[t.status]})</span>
          </button>
        ))}
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      )}

      {!rows ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{current.empty}</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((o) => {
            const country = COUNTRY_BY_CODE[o.country];
            return (
              <li
                key={o.id}
                className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {o.title_fr}
                      {o.demo && (
                        <span className="ml-2 rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-700">
                          exemple
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {o.employer_name_fr} · {country?.flag} {o.city} ·{" "}
                      {new Date(o.posted_at).toLocaleDateString("fr-CA")} ·{" "}
                      {o.source_type === "partner" ? "Partenaire" : "Importée"}
                    </p>
                    {o.source_url && (
                      <a
                        href={o.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        Annonce d'origine : {o.source_name} <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={o.visa ?? ""}
                      onChange={(e) => update(o.id, { visa: (e.target.value || null) as VisaId | null })}
                      aria-label="Visa"
                      disabled={o.status === "published"}
                      className="h-9 rounded-lg border border-input bg-background px-2 text-sm"
                    >
                      <option value="">Choisir le visa…</option>
                      {country?.visas.map((v) => (
                        <option key={v} value={v}>
                          {VISAS[v].name.fr}
                        </option>
                      ))}
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-sm">
                      <input
                        type="checkbox"
                        checked={o.sponsorship}
                        onChange={(e) => update(o.id, { sponsorship: e.target.checked })}
                      />
                      Parrainage visa
                    </label>
                    {o.status !== "published" && (
                      <button
                        type="button"
                        disabled={!o.visa}
                        title={o.visa ? undefined : "Choisissez d'abord un visa"}
                        onClick={() => update(o.id, { status: "published" })}
                        className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-40"
                      >
                        Publier
                      </button>
                    )}
                    {o.status !== "archived" && (
                      <button
                        type="button"
                        onClick={() => update(o.id, { status: "archived" })}
                        className="rounded-full border border-border px-4 py-1.5 text-sm"
                      >
                        Archiver
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
