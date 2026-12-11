import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Pencil,
  Plus,
  Save,
  Smartphone,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useCurrentRole } from "@/hooks/use-current-role";
import {
  COUNTRY_GROUPS,
  countryFlag,
  countryName,
  worldCountries,
} from "@/data/world-countries";

export const Route = createFileRoute("/admin/paiement")({
  component: AdminPaiement,
});

type Kind = "bank_transfer" | "mobile_money" | "payment_link";

type Method = {
  id?: string;
  active: boolean;
  is_default: boolean;
  kind: Kind;
  label: string;
  countries: string[];
  holder: string;
  bank_name: string;
  account_number: string;
  swift: string;
  network: string;
  phone: string;
  payment_url: string;
  local_currency: string;
  local_rate: number | null;
  instructions: string;
  sort: number;
};

const KINDS: Record<Kind, { label: string; icon: typeof Banknote }> = {
  bank_transfer: { label: "Virement bancaire", icon: Banknote },
  mobile_money: { label: "Mobile Money", icon: Smartphone },
  payment_link: { label: "Lien de paiement (carte, PayPal…)", icon: CreditCard },
};

const PRICE_CURRENCIES = ["EUR", "USD", "CAD", "CHF", "GBP"];
const LOCAL_CURRENCIES = ["XOF", "XAF", "MAD", "DZD", "TND", "NGN", "GHS", "KES", "PHP", "KWD", "AED", "SAR", "QAR", "INR"];

const EMPTY: Method = {
  active: true,
  is_default: false,
  kind: "bank_transfer",
  label: "",
  countries: [],
  holder: "",
  bank_name: "",
  account_number: "",
  swift: "",
  network: "",
  phone: "",
  payment_url: "",
  local_currency: "",
  local_rate: null,
  instructions: "",
  sort: 0,
};

const input =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40";

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "XOF" || currency === "XAF" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

function fromRow(row: Record<string, unknown>): Method {
  const m = { ...EMPTY };
  for (const key of Object.keys(EMPTY) as (keyof Method)[]) {
    const value = row[key];
    if (value !== null && value !== undefined) (m as Record<string, unknown>)[key] = value;
  }
  m.id = row.id as string;
  m.local_rate = row.local_rate === null ? null : Number(row.local_rate);
  return m;
}

function AdminPaiement() {
  const { isAdmin } = useCurrentRole();
  const [price, setPrice] = useState<{ amount: number; currency: string } | null>(null);
  const [priceSaved, setPriceSaved] = useState(false);
  const [methods, setMethods] = useState<Method[] | null>(null);
  const [editing, setEditing] = useState<Method | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [{ data: settings }, { data: rows, error: loadError }] = await Promise.all([
      supabase.from("payment_settings").select("amount, currency").eq("id", 1).maybeSingle(),
      supabase.from("payment_methods").select("*").order("is_default").order("sort").order("created_at"),
    ]);
    if (loadError) setError(`Chargement impossible : ${loadError.message}`);
    setPrice(settings ? { amount: Number(settings.amount), currency: settings.currency } : { amount: 150, currency: "EUR" });
    setMethods((rows ?? []).map(fromRow));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const savePrice = async () => {
    if (!price) return;
    setError("");
    if (!(price.amount > 0)) return setError("Le tarif doit être supérieur à 0.");
    const { error: saveError } = await supabase
      .from("payment_settings")
      .update({ amount: price.amount, currency: price.currency, updated_at: new Date().toISOString() })
      .eq("id", 1);
    if (saveError) return setError(`Échec de l'enregistrement du tarif : ${saveError.message}`);
    setPriceSaved(true);
    setTimeout(() => setPriceSaved(false), 2500);
  };

  const toggleActive = async (m: Method) => {
    setError("");
    const { error: e } = await supabase.from("payment_methods").update({ active: !m.active }).eq("id", m.id!);
    if (e) setError(e.message);
    load();
  };

  const remove = async (m: Method) => {
    if (!window.confirm(`Supprimer le moyen de paiement « ${m.label} » ?`)) return;
    setError("");
    const { error: e } = await supabase.from("payment_methods").delete().eq("id", m.id!);
    if (e) setError(e.message);
    load();
  };

  // Pays couverts par plusieurs moyens actifs : seul le premier serait utilisé.
  const conflicts = useMemo(() => {
    const seen = new Map<string, string>();
    const out: string[] = [];
    for (const m of methods ?? []) {
      if (!m.active) continue;
      for (const c of m.countries) {
        if (seen.has(c)) out.push(`${countryFlag(c)} ${countryName(c)} (${seen.get(c)} / ${m.label})`);
        else seen.set(c, m.label);
      }
    }
    return out;
  }, [methods]);

  const hasDefault = (methods ?? []).some((m) => m.is_default && m.active);

  if (!price || !methods) {
    return (
      <div className="p-6 md:p-8">
        <p className="text-sm text-muted-foreground">Chargement…</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl p-6 md:p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">Paiement des consultations</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Le candidat indique son pays de résidence en réservant. L'email « infos de paiement » (page
          Consultations) utilise le moyen de paiement prévu pour ce pays, sinon le moyen par défaut.
        </p>
        {!isAdmin && (
          <p className="mt-2 text-sm text-muted-foreground">Lecture seule : seuls les administrateurs peuvent modifier.</p>
        )}
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      )}

      {/* Tarif */}
      <section className="mb-8 rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
        <h2 className="font-semibold">Tarif de la consultation</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Affiché sur la page de réservation et dans les emails, avec l'équivalent en monnaie locale si le moyen de
          paiement du pays en prévoit un.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="w-36">
            <label className="mb-1.5 block text-sm font-medium">Montant</label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={price.amount}
              disabled={!isAdmin}
              onChange={(e) => setPrice({ ...price, amount: parseFloat(e.target.value) || 0 })}
              className={input}
            />
          </div>
          <div className="w-28">
            <label className="mb-1.5 block text-sm font-medium">Devise</label>
            <select
              value={price.currency}
              disabled={!isAdmin}
              onChange={(e) => setPrice({ ...price, currency: e.target.value })}
              className={input}
            >
              {[...new Set([...PRICE_CURRENCIES, price.currency])].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={savePrice}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
            >
              {priceSaved ? <CheckCircle2 className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {priceSaved ? "Enregistré" : "Enregistrer"}
            </button>
          )}
        </div>
      </section>

      {/* Moyens de paiement */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Moyens de paiement</h2>
          {isAdmin && !editing && (
            <button
              type="button"
              onClick={() => setEditing({ ...EMPTY, is_default: !hasDefault })}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-muted"
            >
              <Plus className="h-4 w-4" /> Ajouter un moyen de paiement
            </button>
          )}
        </div>

        {!hasDefault && (
          <p className="mb-3 rounded-lg bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
            Aucun moyen de paiement par défaut : les candidats des pays non couverts ne pourront pas recevoir
            d'instructions. Ajoutez-en un (par exemple un lien de paiement par carte).
          </p>
        )}
        {conflicts.length > 0 && (
          <p className="mb-3 rounded-lg bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
            Pays couverts par plusieurs moyens actifs (le premier de la liste sera utilisé) : {conflicts.join(", ")}
          </p>
        )}

        {editing && (
          <MethodEditor
            initial={editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              load();
            }}
            priceCurrency={price.currency}
            priceAmount={price.amount}
          />
        )}

        {methods.length === 0 && !editing ? (
          <p className="text-sm text-muted-foreground">Aucun moyen de paiement pour l'instant.</p>
        ) : (
          <ul className="space-y-3">
            {methods.map((m) => {
              const Icon = KINDS[m.kind].icon;
              return (
                <li
                  key={m.id}
                  className={`rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)] ${
                    m.active ? "" : "opacity-60"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold">
                          {m.label}
                          {m.is_default && (
                            <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                              <Star className="h-3 w-3" /> Par défaut
                            </span>
                          )}
                          {!m.active && (
                            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">Désactivé</span>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {KINDS[m.kind].label}
                          {m.local_currency && m.local_rate
                            ? ` · ≈ ${money(Math.round(price.amount * m.local_rate), m.local_currency)}`
                            : ""}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {m.countries.length
                            ? m.countries.map((c) => `${countryFlag(c)} ${countryName(c)}`).join(" · ")
                            : m.is_default
                              ? "Tous les pays sans moyen de paiement dédié"
                              : "Aucun pays : ce moyen ne sera jamais utilisé"}
                        </p>
                      </div>
                    </div>
                    {isAdmin && (
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 text-sm">
                          <input type="checkbox" checked={m.active} onChange={() => toggleActive(m)} />
                          Actif
                        </label>
                        <button
                          type="button"
                          onClick={() => setEditing(m)}
                          className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-sm"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Modifier
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(m)}
                          aria-label={`Supprimer ${m.label}`}
                          className="rounded-full border border-border p-2 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function MethodEditor({
  initial,
  onCancel,
  onSaved,
  priceAmount,
  priceCurrency,
}: {
  initial: Method;
  onCancel: () => void;
  onSaved: () => void;
  priceAmount: number;
  priceCurrency: string;
}) {
  const [m, setM] = useState<Method>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const countries = useMemo(() => worldCountries("fr"), []);
  const set = <K extends keyof Method>(key: K, value: Method[K]) => setM((prev) => ({ ...prev, [key]: value }));

  const addCountries = (codes: string[]) =>
    set("countries", [...new Set([...m.countries, ...codes])].sort());

  const validate = () => {
    if (!m.label.trim()) return "Donnez un nom à ce moyen de paiement (il apparaît dans l'email).";
    if (!m.is_default && m.countries.length === 0)
      return "Choisissez au moins un pays, ou cochez « Moyen par défaut ».";
    if (m.kind === "bank_transfer" && (!m.holder.trim() || !m.account_number.trim()))
      return "Pour un virement : titulaire et IBAN / numéro de compte obligatoires.";
    if (m.kind === "mobile_money" && (!m.network.trim() || !m.phone.trim()))
      return "Pour le Mobile Money : réseau et numéro obligatoires.";
    if (m.kind === "payment_link" && !/^https:\/\/\S+$/.test(m.payment_url.trim()))
      return "Le lien de paiement doit commencer par https://";
    if (m.local_currency && !(m.local_rate && m.local_rate > 0))
      return "Indiquez le taux de conversion vers la monnaie locale, ou retirez la monnaie locale.";
    return "";
  };

  const save = async () => {
    const problem = validate();
    if (problem) return setError(problem);
    setSaving(true);
    setError("");
    const { id, ...fields } = m;
    const payload = {
      ...fields,
      label: m.label.trim(),
      local_currency: m.local_currency || null,
      local_rate: m.local_currency ? m.local_rate : null,
      updated_at: new Date().toISOString(),
    };
    // Un seul moyen par défaut : on retire l'étiquette de l'ancien.
    if (m.is_default) {
      const reset = supabase.from("payment_methods").update({ is_default: false }).eq("is_default", true);
      const { error: e } = id ? await reset.neq("id", id) : await reset;
      if (e) {
        setSaving(false);
        return setError(e.message);
      }
    }
    const { error: e } = id
      ? await supabase.from("payment_methods").update(payload).eq("id", id)
      : await supabase.from("payment_methods").insert(payload);
    setSaving(false);
    if (e) return setError(`Échec de l'enregistrement : ${e.message}`);
    onSaved();
  };

  return (
    <div className="mb-6 rounded-xl border-2 border-primary/40 bg-card p-5 shadow-[var(--shadow-card)]">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold">{m.id ? "Modifier le moyen de paiement" : "Nouveau moyen de paiement"}</h3>
        <button type="button" onClick={onCancel} aria-label="Fermer" className="rounded-full p-1 hover:bg-muted">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Type</label>
            <div className="grid gap-2 sm:grid-cols-3">
              {(Object.keys(KINDS) as Kind[]).map((k) => {
                const Icon = KINDS[k].icon;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => set("kind", k)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium ${
                      m.kind === k ? "border-primary bg-primary/5" : "border-border"
                    }`}
                  >
                    <Icon className="h-4 w-4 flex-none" /> {KINDS[k].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Nom affiché au candidat</label>
            <input
              value={m.label}
              onChange={(e) => set("label", e.target.value)}
              placeholder="ex : Virement bancaire — Afrique de l'Ouest"
              className={input}
            />
          </div>

          {m.kind === "bank_transfer" && (
            <>
              <Field label="Titulaire du compte" value={m.holder} onChange={(v) => set("holder", v)} />
              <Field label="Banque" value={m.bank_name} onChange={(v) => set("bank_name", v)} optional />
              <Field
                label="IBAN / RIB / numéro de compte"
                value={m.account_number}
                onChange={(v) => set("account_number", v)}
              />
              <Field label="BIC / SWIFT" value={m.swift} onChange={(v) => set("swift", v)} optional />
            </>
          )}
          {m.kind === "mobile_money" && (
            <>
              <Field
                label="Réseau"
                value={m.network}
                onChange={(v) => set("network", v)}
                placeholder="ex : Wave, Orange Money, GCash"
              />
              <Field label="Numéro" value={m.phone} onChange={(v) => set("phone", v)} placeholder="+221 …" />
              <Field
                label="Bénéficiaire / partenaire"
                value={m.holder}
                onChange={(v) => set("holder", v)}
                optional
              />
            </>
          )}
          {m.kind === "payment_link" && (
            <Field
              label="Lien de paiement"
              value={m.payment_url}
              onChange={(v) => set("payment_url", v)}
              placeholder="https://buy.stripe.com/… ou https://paypal.me/…"
            />
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Instructions <span className="font-normal text-muted-foreground">(facultatif)</span>
            </label>
            <textarea
              rows={3}
              value={m.instructions}
              onChange={(e) => set("instructions", e.target.value)}
              placeholder="ex : Les frais bancaires sont à la charge de l'émetteur."
              className={`${input} resize-none`}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Pays concernés</label>
            <label className="mb-2 inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={m.is_default} onChange={(e) => set("is_default", e.target.checked)} />
              Moyen par défaut (tous les pays sans moyen dédié)
            </label>
            <select
              value=""
              onChange={(e) => e.target.value && addCountries([e.target.value])}
              className={input}
              aria-label="Ajouter un pays"
            >
              <option value="">Ajouter un pays…</option>
              {countries.map((c) => (
                <option key={c.code} value={c.code} disabled={m.countries.includes(c.code)}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {COUNTRY_GROUPS.map((g) => (
                <button
                  key={g.label}
                  type="button"
                  onClick={() => addCountries(g.codes)}
                  className="rounded-full border border-dashed border-border px-2.5 py-1 text-xs text-muted-foreground hover:border-primary hover:text-foreground"
                >
                  + {g.label}
                </button>
              ))}
            </div>
            {m.countries.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {m.countries.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs"
                  >
                    {countryFlag(c)} {countryName(c)}
                    <button
                      type="button"
                      onClick={() => set("countries", m.countries.filter((x) => x !== c))}
                      aria-label={`Retirer ${countryName(c)}`}
                      className="ml-0.5 rounded-full hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Équivalent en monnaie locale <span className="font-normal text-muted-foreground">(facultatif)</span>
            </label>
            <div className="flex gap-2">
              <select
                value={m.local_currency}
                onChange={(e) => set("local_currency", e.target.value)}
                className={`${input} w-32`}
              >
                <option value="">Aucune</option>
                {LOCAL_CURRENCIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {m.local_currency && (
                <input
                  type="number"
                  min={0}
                  step={0.0001}
                  value={m.local_rate ?? ""}
                  onChange={(e) => set("local_rate", e.target.value ? parseFloat(e.target.value) : null)}
                  placeholder={`1 ${priceCurrency} = ? ${m.local_currency}`}
                  className={input}
                />
              )}
            </div>
            {m.local_currency && (
              <p className="mt-1 text-xs text-muted-foreground">
                Taux : 1 {priceCurrency} = … {m.local_currency}. À mettre à jour selon le marché.
                {m.local_rate ? ` Le candidat verra ≈ ${money(Math.round(priceAmount * m.local_rate), m.local_currency)}.` : ""}
              </p>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={m.active} onChange={(e) => set("active", e.target.checked)} />
            Actif
          </label>
        </div>
      </div>

      {error && <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          <Save className="h-4 w-4" /> {saving ? "Enregistrement…" : "Enregistrer"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-full border border-border px-5 py-2 text-sm">
          Annuler
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  optional,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  optional?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">
        {label} {optional && <span className="font-normal text-muted-foreground">(facultatif)</span>}
      </label>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={input} />
    </div>
  );
}
