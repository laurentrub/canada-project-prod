import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { COUNTRIES, COUNTRY_BY_CODE, type CountryCode } from "@/data/countries";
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

const PAGE_LIMIT = 1000;
// Les mises à jour groupées sont envoyées par paquets pour garder des URL courtes.
const CHUNK = 100;

const chunks = <T,>(list: T[]) =>
  Array.from({ length: Math.ceil(list.length / CHUNK) }, (_, i) =>
    list.slice(i * CHUNK, (i + 1) * CHUNK),
  );

type ImportReport = {
  imported?: Record<string, number>;
  rejected?: number;
  archived?: number;
  errors?: string[];
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function AdminOffres() {
  const [tab, setTab] = useState<OfferStatus>("draft");
  const [country, setCountry] = useState<CountryCode | "">("");
  const [rows, setRows] = useState<OfferRow[] | null>(null);
  const [counts, setCounts] = useState<Record<OfferStatus, number>>({
    draft: 0,
    published: 0,
    archived: 0,
  });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkVisa, setBulkVisa] = useState<VisaId | "">("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [importing, setImporting] = useState(false);
  const [report, setReport] = useState<ImportReport | null>(null);

  const load = useCallback(async () => {
    let query = supabase
      .from("offers")
      .select(
        "id, status, demo, title_fr, country, city, employer_name_fr, source_type, source_name, source_url, posted_at, visa, sponsorship",
      )
      .eq("status", tab)
      .order("posted_at", { ascending: false })
      .limit(PAGE_LIMIT);
    if (country) query = query.eq("country", country);
    const { data } = await query;
    setRows((data as OfferRow[]) ?? []);
    const entries = await Promise.all(
      TABS.map(async ({ status }) => {
        let q = supabase
          .from("offers")
          .select("id", { count: "exact", head: true })
          .eq("status", status);
        if (country) q = q.eq("country", country);
        const { count } = await q;
        return [status, count ?? 0] as const;
      }),
    );
    setCounts(Object.fromEntries(entries) as Record<OfferStatus, number>);
  }, [tab, country]);

  useEffect(() => {
    setRows(null);
    setSelected(new Set());
    load();
  }, [load]);

  const update = async (id: string, patch: Partial<OfferRow>) => {
    setError("");
    setNotice("");
    const { error } = await supabase.from("offers").update(patch).eq("id", id);
    if (error) setError(`Échec de la mise à jour : ${error.message}`);
    load();
  };

  const selectedRows = useMemo(
    () => (rows ?? []).filter((o) => selected.has(o.id)),
    [rows, selected],
  );
  const allSelected = !!rows && rows.length > 0 && selected.size === rows.length;

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set((rows ?? []).map((o) => o.id)));

  // Applique un même changement à plusieurs offres ; renvoie le nombre d'offres modifiées.
  const bulkUpdate = async (ids: string[], patch: Partial<OfferRow>) => {
    let done = 0;
    for (const part of chunks(ids)) {
      const { error, count } = await supabase
        .from("offers")
        .update(patch, { count: "exact" })
        .in("id", part);
      if (error) throw error;
      done += count ?? part.length;
    }
    return done;
  };

  const runBulk = async (action: () => Promise<string>) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      setNotice(await action());
      setSelected(new Set());
    } catch (e) {
      setError(`Échec de l'action groupée : ${(e as Error).message}`);
    }
    setBusy(false);
    load();
  };

  const bulkPublish = () =>
    runBulk(async () => {
      const ready = selectedRows.filter((o) => o.visa).map((o) => o.id);
      const skipped = selectedRows.length - ready.length;
      const n = await bulkUpdate(ready, { status: "published" });
      return `${n} offre(s) publiée(s).${skipped ? ` ${skipped} ignorée(s) faute de visa.` : ""}`;
    });

  const bulkArchive = () =>
    runBulk(async () => {
      const n = await bulkUpdate(
        selectedRows.map((o) => o.id),
        { status: "archived" },
      );
      return `${n} offre(s) archivée(s).`;
    });

  const bulkSetVisa = () =>
    runBulk(async () => {
      if (!bulkVisa) return "";
      // Un visa ne s'applique qu'aux offres d'un pays où il existe.
      const eligible = selectedRows
        .filter((o) => COUNTRY_BY_CODE[o.country]?.visas.includes(bulkVisa))
        .map((o) => o.id);
      const skipped = selectedRows.length - eligible.length;
      const n = await bulkUpdate(eligible, { visa: bulkVisa });
      return `Visa « ${VISAS[bulkVisa].name.fr} » appliqué à ${n} offre(s).${
        skipped ? ` ${skipped} ignorée(s) (visa non disponible dans leur pays).` : ""
      }`;
    });

  // Visas proposés pour la sélection : ceux des pays présents dans la sélection.
  const bulkVisaOptions = useMemo(() => {
    const ids = new Set<VisaId>();
    for (const o of selectedRows) COUNTRY_BY_CODE[o.country]?.visas.forEach((v) => ids.add(v));
    return [...ids];
  }, [selectedRows]);

  // Lance l'import Adzuna puis attend sa réponse (jusqu'à ~2 min).
  const runImport = async () => {
    setImporting(true);
    setReport(null);
    setError("");
    setNotice("");
    try {
      const { data: requestId, error: startError } = await supabase.rpc("trigger_adzuna_import");
      if (startError) throw startError;
      for (let i = 0; i < 45; i++) {
        await wait(3000);
        const { data, error: resultError } = await supabase.rpc("adzuna_import_result", {
          request_id: requestId,
        });
        if (resultError) throw resultError;
        const res = (data as { status_code: number | null; content: string | null; timed_out: boolean | null; error_msg: string | null }[])?.[0];
        if (!res) continue;
        if (res.timed_out || res.error_msg) throw new Error(res.error_msg || "délai dépassé");
        if (res.status_code !== 200) throw new Error(`réponse ${res.status_code}`);
        setReport(JSON.parse(res.content ?? "{}") as ImportReport);
        load();
        return;
      }
      throw new Error("toujours en cours : revenez dans quelques minutes");
    } catch (e) {
      setError(`Import : ${(e as Error).message}`);
    } finally {
      setImporting(false);
    }
  };

  const current = TABS.find((t) => t.status === tab)!;

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl font-bold">Offres d'emploi</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Une offre ne peut être publiée qu'avec un visa renseigné. Le visa des offres importées
            est pré-rempli (suggestion) : vérifiez l'annonce d'origine avant de publier. L'import
            Adzuna se lance automatiquement chaque jour à 05:00 UTC.
          </p>
        </div>
        <button
          type="button"
          onClick={runImport}
          disabled={importing}
          className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-60"
        >
          {importing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          {importing ? "Import en cours… (1 à 2 min)" : "Lancer l'import maintenant"}
        </button>
      </div>

      {report && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
          <p className="font-semibold">
            Import terminé :{" "}
            {Object.values(report.imported ?? {}).reduce((a, b) => a + b, 0)} nouvelle(s)
            offre(s) à valider
          </p>
          <p className="mt-1">
            {Object.entries(report.imported ?? {})
              .map(([code, n]) => `${COUNTRY_BY_CODE[code as CountryCode]?.flag ?? code} ${n}`)
              .join(" · ")}
          </p>
          <p className="mt-1 text-green-800">
            {report.rejected ?? 0} annonce(s) écartée(s) par le filtre visa ·{" "}
            {report.archived ?? 0} offre(s) ancienne(s) archivée(s)
          </p>
          {!!report.errors?.length && (
            <p className="mt-1 text-destructive">Erreurs : {report.errors.join(" ; ")}</p>
          )}
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-border">
        <div className="flex flex-wrap gap-2">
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
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value as CountryCode | "")}
          aria-label="Filtrer par pays"
          className="mb-2 h-9 rounded-lg border border-input bg-background px-2 text-sm"
        >
          <option value="">Tous les pays</option>
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.flag} {c.name.fr}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p>
      )}

      {rows && rows.length > 0 && (
        <div className="sticky top-0 z-10 mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background/95 p-3 backdrop-blur">
          <label className="inline-flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={allSelected} onChange={toggleAll} />
            {selected.size > 0 ? `${selected.size} sélectionnée(s)` : "Tout sélectionner"}
          </label>
          {selected.size > 0 && (
            <>
              <span className="mx-1 h-5 w-px bg-border" />
              <select
                value={bulkVisa}
                onChange={(e) => setBulkVisa(e.target.value as VisaId | "")}
                aria-label="Visa pour la sélection"
                className="h-9 rounded-lg border border-input bg-background px-2 text-sm"
              >
                <option value="">Changer le visa…</option>
                {bulkVisaOptions.map((v) => (
                  <option key={v} value={v}>
                    {VISAS[v].name.fr}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={busy || !bulkVisa}
                onClick={bulkSetVisa}
                className="rounded-full border border-border px-4 py-1.5 text-sm disabled:opacity-40"
              >
                Appliquer
              </button>
              {tab !== "published" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={bulkPublish}
                  className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-40"
                >
                  Publier la sélection
                </button>
              )}
              {tab !== "archived" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={bulkArchive}
                  className="rounded-full border border-border px-4 py-1.5 text-sm disabled:opacity-40"
                >
                  Archiver la sélection
                </button>
              )}
            </>
          )}
          {rows.length >= PAGE_LIMIT && (
            <span className="ml-auto text-xs text-muted-foreground">
              Affichage limité aux {PAGE_LIMIT} plus récentes : filtrez par pays.
            </span>
          )}
        </div>
      )}

      {!rows ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{current.empty}</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((o) => {
            const c = COUNTRY_BY_CODE[o.country];
            return (
              <li
                key={o.id}
                className={`rounded-xl border bg-card p-4 shadow-[var(--shadow-card)] ${
                  selected.has(o.id) ? "border-primary" : "border-border"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <input
                      type="checkbox"
                      checked={selected.has(o.id)}
                      onChange={() => toggle(o.id)}
                      aria-label={`Sélectionner ${o.title_fr}`}
                      className="mt-1.5"
                    />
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
                        {o.employer_name_fr} · {c?.flag} {o.city} ·{" "}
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
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={o.visa ?? ""}
                      onChange={(e) =>
                        update(o.id, { visa: (e.target.value || null) as VisaId | null })
                      }
                      aria-label="Visa"
                      disabled={o.status === "published"}
                      className="h-9 rounded-lg border border-input bg-background px-2 text-sm"
                    >
                      <option value="">Choisir le visa…</option>
                      {c?.visas.map((v) => (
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
