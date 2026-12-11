import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
const resend = new Resend(process.env.RESEND_API_KEY);

type Lang = "fr" | "en";

function formatDate(iso: string, lang: Lang = "fr") {
  const [y, m, d] = iso.split("-");
  if (lang === "en") {
    const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    return `${months[parseInt(m) - 1]} ${parseInt(d)}, ${y}`;
  }
  const months = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
  return `${parseInt(d)} ${months[parseInt(m) - 1]} ${y}`;
}

// Les champs viennent d'un formulaire public : on les échappe avant de les insérer dans le HTML des emails.
function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const CONFIRM = {
  fr: {
    subject: (date: string) => `Votre consultation du ${date} — Expat Boost`,
    title: "Rendez-vous confirmé !",
    hello: (name: string) => `Bonjour ${name},`,
    saved: "Votre demande de consultation a bien été enregistrée.",
    details: "Détails du rendez-vous",
    date: "Date",
    timeEst: "Heure (Canada, heure de l'Est)",
    timeLocal: "Heure dans votre fuseau horaire",
    format: "Format",
    video: "Visioconférence",
    duration: "Durée",
    price: "Tarif",
    next: "Le lien de visioconférence et les instructions de paiement vous seront envoyés <strong>avant le rendez-vous</strong>.",
    reply: "Pour toute question ou modification, répondez directement à cet email.",
    footer: "Expat Boost — Offres d'emploi et mobilité internationale",
  },
  en: {
    subject: (date: string) => `Your consultation on ${date} — Expat Boost`,
    title: "Appointment confirmed!",
    hello: (name: string) => `Hello ${name},`,
    saved: "Your consultation request has been recorded.",
    details: "Appointment details",
    date: "Date",
    timeEst: "Time (Canada, Eastern Time)",
    timeLocal: "Time in your time zone",
    format: "Format",
    video: "Video call",
    duration: "Duration",
    price: "Fee",
    next: "The video call link and payment instructions will be sent to you <strong>before the appointment</strong>.",
    reply: "For any question or change, simply reply to this email.",
    footer: "Expat Boost — Jobs and international mobility",
  },
} as const;

function formatLocalTime(dateIso: string, slot: string, timezone: string | null, lang: Lang = "fr") {
  if (!timezone) return null;
  try {
    const utcGuess = new Date(`${dateIso}T${slot}:00-05:00`); // créneaux affichés en heure de l'Est (EST, UTC-5)
    return new Intl.DateTimeFormat(lang === "en" ? "en-CA" : "fr-CA", {
      timeZone: timezone,
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    }).format(utcGuess);
  } catch {
    return null;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const { date, slot, full_name, email, evaluation_id, timezone, country: rawCountry, lang: rawLang } =
    req.body ?? {};
  const country =
    typeof rawCountry === "string" && /^[A-Za-z]{2}$/.test(rawCountry) ? rawCountry.toUpperCase() : null;
  const lang: Lang = rawLang === "en" ? "en" : "fr";
  const c = CONFIRM[lang];
  if (!date || !slot || !full_name || !email) {
    return res.status(400).json({ error: "date, slot, full_name et email requis" });
  }

  const { data: taken, error: takenError } = await supabase
    .from("consultations")
    .select("id")
    .eq("date", date)
    .eq("slot", slot)
    .neq("status", "cancelled");

  if (takenError) {
    console.error("Availability check error:", takenError);
    return res.status(500).json({ error: "Échec de la vérification de disponibilité" });
  }
  if (taken && taken.length > 0) {
    return res.status(409).json({ error: "Ce créneau vient d'être réservé. Merci d'en choisir un autre." });
  }

  const { error: dbError } = await supabase.from("consultations").insert({
    date,
    slot,
    full_name,
    email,
    evaluation_id: evaluation_id || null,
    timezone: timezone || null,
    country,
    lang,
  });

  if (dbError) {
    console.error("Supabase error:", dbError);
    return res.status(500).json({ error: "Database error" });
  }

  const { data: settings } = await supabase
    .from("payment_settings")
    .select("amount, currency")
    .eq("id", 1)
    .single();
  const price = settings
    ? new Intl.NumberFormat(lang === "en" ? "en-CA" : "fr-FR", {
        style: "currency",
        currency: settings.currency,
        maximumFractionDigits: 2,
      }).format(Number(settings.amount))
    : "—";

  const dateFormatted = formatDate(date);
  const localTime = formatLocalTime(date, slot, timezone);
  const clientDate = formatDate(date, lang);
  const clientLocalTime = formatLocalTime(date, slot, timezone, lang);

  await Promise.allSettled([
    resend.emails.send({
      from: "Expat Boost <hello@expatboost.com>",
      to: "hello@expatboost.com",
      subject: `Nouvelle consultation — ${esc(full_name)} le ${dateFormatted} à ${esc(slot)} (EST)`,
      html: `
        <h2>Nouvelle demande de consultation</h2>
        <table style="border-collapse:collapse;width:100%">
          <tr><td style="padding:6px;font-weight:bold">Nom</td><td style="padding:6px">${esc(full_name)}</td></tr>
          <tr><td style="padding:6px;font-weight:bold">Email</td><td style="padding:6px"><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
          <tr><td style="padding:6px;font-weight:bold">Date</td><td style="padding:6px">${dateFormatted}</td></tr>
          <tr><td style="padding:6px;font-weight:bold">Créneau (EST)</td><td style="padding:6px">${esc(slot)}</td></tr>
          <tr><td style="padding:6px;font-weight:bold">Fuseau du client</td><td style="padding:6px">${esc(timezone) || "Non détecté"}${localTime ? ` — ${localTime}` : ""}</td></tr>
          ${evaluation_id ? `<tr><td style="padding:6px;font-weight:bold">Évaluation liée</td><td style="padding:6px">${esc(evaluation_id)}</td></tr>` : ""}
          <tr><td style="padding:6px;font-weight:bold">Pays de résidence</td><td style="padding:6px">${country ?? "Non indiqué"}</td></tr>
          <tr><td style="padding:6px;font-weight:bold">Langue</td><td style="padding:6px">${lang.toUpperCase()}</td></tr>
        </table>
        <p>Pensez à envoyer le lien de visioconférence au client avant le rendez-vous.</p>
      `,
    }),
    resend.emails.send({
      from: "Expat Boost <hello@expatboost.com>",
      to: email,
      subject: c.subject(clientDate),
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#111">
          <h1 style="font-size:24px;font-weight:bold">${c.title}</h1>
          <p>${c.hello(esc(full_name))}</p>
          <p>${c.saved}</p>
          <div style="background:#f3f4f6;border-radius:8px;padding:16px;margin:24px 0">
            <p style="margin:0 0 8px;font-weight:bold">${c.details}</p>
            <ul style="margin:0;padding-left:20px;color:#374151;line-height:1.8">
              <li>${c.date}${lang === "en" ? ":" : " :"} <strong>${clientDate}</strong></li>
              <li>${c.timeEst}${lang === "en" ? ":" : " :"} <strong>${esc(slot)} EST</strong></li>
              ${clientLocalTime ? `<li>${c.timeLocal}${lang === "en" ? ":" : " :"} <strong>${clientLocalTime}</strong></li>` : ""}
              <li>${c.format}${lang === "en" ? ":" : " :"} <strong>${c.video}</strong></li>
              <li>${c.duration}${lang === "en" ? ":" : " :"} <strong>60 minutes</strong></li>
              <li>${c.price}${lang === "en" ? ":" : " :"} <strong>${price}</strong></li>
            </ul>
          </div>
          <p>${c.next}</p>
          <p>${c.reply}</p>
          <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0" />
          <p style="font-size:13px;color:#6b7280">${c.footer}<br/><a href="https://expatboost.com">expatboost.com</a></p>
        </div>
      `,
    }),
  ]);

  return res.status(200).json({ ok: true });
}
