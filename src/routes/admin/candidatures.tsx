import { createFileRoute } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/candidatures")({
  component: AdminCandidatures,
});

const STATUS_LABELS = {
  submitted: "Reçue",
  reviewing: "En étude",
  forwarded: "Transmise à l'employeur",
  rejected: "Non retenue",
  hired: "Embauché(e)",
  withdrawn: "Retirée par le candidat",
} as const;
type AppStatus = keyof typeof STATUS_LABELS;

const STATUS_COLORS: Record<AppStatus, string> = {
  submitted: "bg-blue-100 text-blue-700",
  reviewing: "bg-yellow-100 text-yellow-700",
  forwarded: "bg-purple-100 text-purple-700",
  rejected: "bg-gray-100 text-gray-600",
  hired: "bg-green-100 text-green-700",
  withdrawn: "bg-gray-100 text-gray-500",
};

type AppRow = {
  id: string;
  user_id: string;
  offer_id: string;
  message: string;
  cv_path: string | null;
  status: AppStatus;
  created_at: string;
  offers: { title_fr: string; city: string; employer_name_fr: string } | null;
};
type Person = {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  lang: string;
  profile: Record<string, unknown>;
};

function AdminCandidatures() {
  const [rows, setRows] = useState<AppRow[] | null>(null);
  const [people, setPeople] = useState<Record<string, Person>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("applications")
      .select(
        "id, user_id, offer_id, message, cv_path, status, created_at, offers(title_fr, city, employer_name_fr)",
      )
      .order("created_at", { ascending: false })
      .limit(300);
    const apps = (data as unknown as AppRow[]) ?? [];
    setRows(apps);
    const ids = [...new Set(apps.map((a) => a.user_id))];
    if (ids.length) {
      const { data: profiles } = await supabase
        .from("candidate_profiles")
        .select("user_id, email, first_name, last_name, lang, profile")
        .in("user_id", ids);
      setPeople(Object.fromEntries(((profiles as Person[]) ?? []).map((p) => [p.user_id, p])));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCv = async (path: string) => {
    setError("");
    // Lien signé valable 5 minutes : le bucket des CV reste privé.
    const { data, error } = await supabase.storage.from("cvs").createSignedUrl(path, 300);
    if (error || !data) return setError("CV introuvable ou inaccessible.");
    window.open(data.signedUrl, "_blank", "noopener");
  };

  const setStatus = async (id: string, status: AppStatus) => {
    await supabase.from("applications").update({ status }).eq("id", id);
    setRows((prev) => prev?.map((r) => (r.id === id ? { ...r, status } : r)) ?? prev);
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">Candidatures</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {rows ? `${rows.length} candidature(s)` : ""} — le candidat voit le statut depuis son espace.
        </p>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      )}

      {!rows ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune candidature pour le moment.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((a) => {
            const p = people[a.user_id];
            const open = expanded === a.id;
            return (
              <div
                key={a.id}
                className="rounded-xl border border-border bg-card shadow-[var(--shadow-card)]"
              >
                <button
                  onClick={() => setExpanded(open ? null : a.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <div className="min-w-0">
                    <p className="font-medium">
                      {p ? `${p.first_name} ${p.last_name}` : "Candidat"}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        {p?.email} {p?.lang === "en" ? "· EN" : ""}
                      </span>
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {a.offers?.title_fr ?? a.offer_id} — {a.offers?.employer_name_fr} ({a.offers?.city}) ·{" "}
                      {new Date(a.created_at).toLocaleDateString("fr-CA")}
                    </p>
                  </div>
                  <div className="flex flex-none items-center gap-3">
                    <select
                      value={a.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setStatus(a.id, e.target.value as AppStatus)}
                      disabled={a.status === "withdrawn"}
                      className={`cursor-pointer rounded-full border-0 px-2 py-1 text-xs font-semibold ${STATUS_COLORS[a.status]}`}
                    >
                      {Object.entries(STATUS_LABELS).map(([val, label]) => (
                        <option key={val} value={val} disabled={val === "withdrawn"}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <span className="text-xs text-muted-foreground">{open ? "▲" : "▼"}</span>
                  </div>
                </button>

                {open && (
                  <div className="space-y-3 border-t border-border px-5 py-4 text-sm text-muted-foreground">
                    <p className="whitespace-pre-line">
                      <span className="font-medium text-foreground">Message :</span>{" "}
                      {a.message || "—"}
                    </p>
                    {p?.profile && Object.keys(p.profile).length > 0 && (
                      <p>
                        <span className="font-medium text-foreground">Profil :</span>{" "}
                        {[p.profile.occupation, p.profile.nationality, p.profile.experience]
                          .filter(Boolean)
                          .join(" · ") || "renseigné"}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {a.cv_path ? (
                        <button
                          type="button"
                          onClick={() => openCv(a.cv_path!)}
                          className="inline-flex items-center gap-1 rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-foreground"
                        >
                          <FileText className="h-3.5 w-3.5" /> Ouvrir le CV
                        </button>
                      ) : (
                        <span className="text-xs">Pas de CV joint</span>
                      )}
                      {p?.email && (
                        <a
                          href={`mailto:${p.email}`}
                          className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground"
                        >
                          Répondre par email
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
