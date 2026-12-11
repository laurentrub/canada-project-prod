import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Clock, User, Video, CreditCard, CheckCircle2 } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { getT, langFromParam, useLang, useT } from "@/lib/i18n";
import { worldCountries } from "@/data/world-countries";

export const Route = createFileRoute("/{-$lang}/consultation")({
  validateSearch: (search: Record<string, unknown>): { evaluation?: string } => ({
    evaluation: typeof search.evaluation === "string" ? search.evaluation : undefined,
  }),
  head: ({ params }) => {
    const lang = langFromParam(params.lang);
    const t = getT(lang);
    const url = `${BRAND.url}${lang === "en" ? "/en/consultation" : "/consultation"}`;
    return {
      meta: [
        { title: t.consultation.metaTitle },
        { name: "description", content: t.consultation.metaDescription },
        { property: "og:title", content: t.consultation.metaTitle },
        { property: "og:description", content: t.consultation.metaDescription },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: BRAND.name },
        { property: "og:image", content: `${BRAND.url}/og-image.jpg` },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: Consultation,
});

const ALL_SLOTS = ["09:00", "10:30", "13:00", "14:30", "16:00"];

function localTimeLabel(date: Date, slot: string, timezone: string, locale: string) {
  const [h, m] = slot.split(":").map(Number);
  const utcGuess = new Date(`${date.toISOString().slice(0, 10)}T${slot}:00-05:00`);
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
    }).format(utcGuess);
  } catch {
    return `${h}:${String(m).padStart(2, "0")}`;
  }
}

function formatMoney(amount: number, currency: string, locale: string) {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "XOF" || currency === "XAF" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

// Pays deviné depuis la langue du navigateur (ex. fr-SN → SN), modifiable par le candidat.
function guessCountry() {
  try {
    const region = new Intl.Locale(navigator.language).maximize().region;
    return region && /^[A-Z]{2}$/.test(region) ? region : "";
  } catch {
    return "";
  }
}

function Consultation() {
  const { evaluation } = Route.useSearch();
  const lang = useLang();
  const t = useT();
  const c = t.consultation;
  const locale = lang === "en" ? "en-CA" : "fr-CA";
  const timezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return "America/Toronto";
    }
  }, []);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [slot, setSlot] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>(ALL_SLOTS);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [booking, setBooking] = useState(false);
  const [country, setCountry] = useState("");
  const countries = useMemo(() => worldCountries(lang), [lang]);
  const [payment, setPayment] = useState<{
    amount: number;
    currency: string;
    local: { currency: string; rate: number } | null;
  } | null>(null);

  useEffect(() => {
    setCountry((current) => current || guessCountry());
  }, []);

  useEffect(() => {
    fetch(`/api/public-preview${country ? `?country=${country}` : ""}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data && setPayment(data))
      .catch(() => {});
  }, [country]);

  useEffect(() => {
    if (!evaluation) return;
    fetch(`/api/public-preview?evaluation=${evaluation}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.first_name) setName(`${data.first_name} ${data.last_name ?? ""}`.trim());
        if (data?.email) setEmail(data.email);
      })
      .catch(() => {});
  }, [evaluation]);

  useEffect(() => {
    if (!date) return;
    setSlot(null);
    setLoadingSlots(true);
    const iso = date.toISOString().slice(0, 10);
    fetch(`/api/available-slots?date=${iso}`)
      .then((r) => (r.ok ? r.json() : { slots: ALL_SLOTS }))
      .then((data) => setAvailableSlots(data.slots ?? []))
      .catch(() => setAvailableSlots(ALL_SLOTS))
      .finally(() => setLoadingSlots(false));
  }, [date]);

  if (confirmed && date && slot) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
        <h1 className="mt-6 font-display text-4xl font-bold">{c.confirmedTitle}</h1>
        <p className="mt-4 text-muted-foreground">
          {c.confirmedText} <strong>{email}</strong>.
        </p>
        <p className="mt-2 text-muted-foreground">
          {c.confirmedWhen(
            date.toLocaleDateString(locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
            slot,
          )}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {c.confirmedLocal(localTimeLabel(date, slot, timezone, locale), timezone)}
        </p>
      </section>
    );
  }

  const price = payment ? formatMoney(payment.amount, payment.currency, locale) : "…";
  const priceLabel =
    payment?.local
      ? `${price} (≈ ${formatMoney(Math.round(payment.amount * payment.local.rate), payment.local.currency, locale)})`
      : price;

  return (
    <div>
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">{c.eyebrow}</p>
          <h1 className="mt-2 font-display text-5xl font-bold">{c.title}</h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1fr_1.1fr]">
        <div className="space-y-8">
          <div>
            <h2 className="font-display text-2xl font-bold">{c.heading}</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">{c.intro}</p>
            <p className="mt-3 text-sm font-medium text-foreground">{c.optional}</p>
          </div>

          <ul className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
            <Detail icon={<Clock className="h-4 w-4" />} label={c.duration} value={c.durationValue} />
            <Detail icon={<User className="h-4 w-4" />} label={c.host} value={c.hostValue} />
            <Detail icon={<Video className="h-4 w-4" />} label={c.place} value={c.placeValue} />
            <Detail icon={<CreditCard className="h-4 w-4" />} label={c.payment} value={priceLabel} />
          </ul>
          <p className="text-xs leading-relaxed text-muted-foreground">{c.paymentLocal}</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
          <h3 className="font-display text-lg font-bold">{c.chooseDate}</h3>
          <div className="mt-4 flex justify-center">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(d) => {
                setDate(d);
                setSlot(null);
              }}
              disabled={(d) => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return d < today || d.getDay() === 0 || d.getDay() === 6;
              }}
              className="pointer-events-auto"
            />
          </div>

          {date && (
            <div className="mt-6">
              <h4 className="text-sm font-semibold">{c.slots}</h4>
              <p className="mt-1 text-xs text-muted-foreground">{c.slotsHint(timezone)}</p>
              {loadingSlots ? (
                <p className="mt-3 text-sm text-muted-foreground">{c.loadingSlots}</p>
              ) : availableSlots.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">{c.noSlots}</p>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {availableSlots.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSlot(s)}
                      className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                        slot === s
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background hover:border-primary/60"
                      }`}
                    >
                      {localTimeLabel(date, s, timezone, locale)}
                      <span className="block text-xs opacity-70">({s} EST)</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {date && slot && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBookingError("");
                setBooking(true);
                const iso = date.toISOString().slice(0, 10);
                const res = await fetch("/api/consultation", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    date: iso,
                    slot,
                    full_name: name,
                    email,
                    evaluation_id: evaluation || null,
                    timezone,
                    country,
                    lang,
                  }),
                });
                if (res.status === 409) {
                  setBookingError(c.slotTaken);
                  setSlot(null);
                  fetch(`/api/available-slots?date=${iso}`)
                    .then((r) => (r.ok ? r.json() : { slots: ALL_SLOTS }))
                    .then((data) => setAvailableSlots(data.slots ?? []))
                    .catch(() => {});
                } else if (!res.ok) {
                  setBookingError(c.error);
                } else {
                  setConfirmed(true);
                }
                setBooking(false);
              }}
              className="mt-6 space-y-3 border-t border-border pt-6"
            >
              <div>
                <label className="text-sm font-medium">{c.fullName}</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium">{c.email}</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium" htmlFor="consultation-country">
                  {c.country}
                </label>
                <select
                  id="consultation-country"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">{c.countryPlaceholder}</option>
                  {countries.map((k) => (
                    <option key={k.code} value={k.code}>
                      {k.flag} {k.name}
                    </option>
                  ))}
                </select>
              </div>
              {bookingError && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {bookingError}
                </p>
              )}
              <button
                type="submit"
                disabled={booking}
                className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:scale-[1.01] disabled:opacity-50"
              >
                {booking ? c.sending : c.confirm(price)}
              </button>
              <p className="text-center text-xs text-muted-foreground">{c.paymentNote}</p>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </span>
      <div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </li>
  );
}
