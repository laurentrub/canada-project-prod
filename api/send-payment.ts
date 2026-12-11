import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const supabase = createClient(process.env.VITE_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const resend = new Resend(process.env.RESEND_API_KEY);

type Lang = "fr" | "en";

type PaymentMethod = {
  id: string;
  kind: "bank_transfer" | "mobile_money" | "payment_link";
  label: string;
  countries: string[];
  is_default: boolean;
  holder: string | null;
  bank_name: string | null;
  account_number: string | null;
  swift: string | null;
  network: string | null;
  phone: string | null;
  payment_url: string | null;
  local_currency: string | null;
  local_rate: number | null;
  instructions: string | null;
};

// Données saisies par des candidats ou des admins : toujours échappées avant d'entrer dans le HTML.
function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(iso: string, lang: Lang) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "en" ? "en-CA" : "fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function money(amount: number, currency: string, lang: Lang) {
  try {
    return new Intl.NumberFormat(lang === "en" ? "en-CA" : "fr-FR", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "XOF" || currency === "XAF" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

async function requireTeamMember(req: VercelRequest) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return false;
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return false;
  const { data: member } = await supabase
    .from("team_members")
    .select("role")
    .eq("user_id", data.user.id)
    .maybeSingle();
  return !!member;
}

const COPY = {
  fr: {
    subject: (date: string) => `Informations de paiement — Consultation du ${date} — Expat Boost`,
    title: "Informations de paiement",
    hello: (name: string) => `Bonjour ${name},`,
    intro: (date: string, slot: string) =>
      `Voici comment régler votre consultation du <strong>${date} à ${slot} (heure de l'Est)</strong>.`,
    amount: "Montant",
    approx: "soit environ",
    holder: "Titulaire du compte",
    bank: "Banque",
    account: "IBAN / n° de compte",
    swift: "BIC / SWIFT",
    reference: "Référence à indiquer",
    network: "Réseau",
    phone: "Numéro",
    recipient: "Bénéficiaire",
    payOnline: "Payer en ligne",
    linkNote: "Paiement sécurisé par carte bancaire.",
    proof:
      "Une fois le paiement effectué, répondez à cet email avec une preuve de paiement (capture d'écran ou avis de virement).",
    next: "Le lien de visioconférence vous sera envoyé dès réception du paiement.",
    footer: "Expat Boost — Offres d'emploi et mobilité internationale",
  },
  en: {
    subject: (date: string) => `Payment details — Consultation on ${date} — Expat Boost`,
    title: "Payment details",
    hello: (name: string) => `Hello ${name},`,
    intro: (date: string, slot: string) =>
      `Here is how to pay for your consultation on <strong>${date} at ${slot} (Eastern Time)</strong>.`,
    amount: "Amount",
    approx: "approximately",
    holder: "Account holder",
    bank: "Bank",
    account: "IBAN / account number",
    swift: "BIC / SWIFT",
    reference: "Payment reference",
    network: "Network",
    phone: "Number",
    recipient: "Recipient",
    payOnline: "Pay online",
    linkNote: "Secure card payment.",
    proof:
      "Once the payment is made, reply to this email with proof of payment (screenshot or transfer receipt).",
    next: "The video call link will be sent to you as soon as the payment is received.",
    footer: "Expat Boost — Jobs and international mobility",
  },
} as const;

const row = (label: string, value: string, big = false) =>
  `<tr><td style="padding:6px 12px 6px 0;color:#6b7280;white-space:nowrap;vertical-align:top">${label}</td><td style="padding:6px 0;font-weight:600${
    big ? ";font-size:18px;letter-spacing:0.03em" : ""
  }">${value}</td></tr>`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).end();
  if (!(await requireTeamMember(req))) {
    return res.status(403).json({ error: "Accès réservé à l'équipe" });
  }

  const { consultation_id } = req.body ?? {};
  if (!consultation_id) return res.status(400).json({ error: "consultation_id requis" });

  const { data: consultation } = await supabase
    .from("consultations")
    .select("id, date, slot, full_name, email, country, lang")
    .eq("id", consultation_id)
    .maybeSingle();
  if (!consultation) return res.status(404).json({ error: "Consultation introuvable" });

  const [{ data: settings }, { data: methods }] = await Promise.all([
    supabase.from("payment_settings").select("amount, currency").eq("id", 1).maybeSingle(),
    supabase.from("payment_methods").select("*").eq("active", true).order("sort"),
  ]);
  if (!settings) return res.status(500).json({ error: "Tarif de la consultation non configuré" });

  const country = (consultation.country as string | null)?.toUpperCase() ?? null;
  const list = (methods ?? []) as PaymentMethod[];
  const method =
    (country && list.find((m) => m.countries.includes(country))) || list.find((m) => m.is_default);
  if (!method) {
    return res.status(422).json({
      error: country
        ? `Aucun moyen de paiement actif pour ce pays (${country}) et aucun moyen par défaut.`
        : "Pays du candidat inconnu et aucun moyen de paiement par défaut.",
    });
  }

  const lang: Lang = consultation.lang === "en" ? "en" : "fr";
  const c = COPY[lang];
  const date = formatDate(consultation.date, lang);
  const amount = Number(settings.amount);
  const reference = `EB-${String(consultation.id).slice(0, 8).toUpperCase()}`;

  let amountHtml = `<strong style="color:#c0392b;font-size:20px">${esc(money(amount, settings.currency, lang))}</strong>`;
  if (method.local_currency && method.local_rate) {
    amountHtml += ` <span style="color:#6b7280">(${c.approx} ${esc(
      money(Math.round(amount * Number(method.local_rate)), method.local_currency, lang),
    )})</span>`;
  }

  let rows = row(c.amount, amountHtml);
  if (method.kind === "bank_transfer") {
    if (method.holder) rows += row(c.holder, esc(method.holder));
    if (method.bank_name) rows += row(c.bank, esc(method.bank_name));
    if (method.account_number) rows += row(c.account, esc(method.account_number), true);
    if (method.swift) rows += row(c.swift, esc(method.swift));
    rows += row(c.reference, esc(reference));
  } else if (method.kind === "mobile_money") {
    if (method.holder) rows += row(c.recipient, esc(method.holder));
    if (method.network) rows += row(c.network, esc(method.network));
    if (method.phone) rows += row(c.phone, esc(method.phone), true);
    rows += row(c.reference, esc(reference));
  }

  const button =
    method.kind === "payment_link" && method.payment_url && /^https:\/\//.test(method.payment_url)
      ? `<p style="margin:20px 0 4px"><a href="${esc(method.payment_url)}" style="display:inline-block;background:#c0392b;color:#fff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:999px">${c.payOnline}</a></p><p style="margin:0;font-size:13px;color:#6b7280">${c.linkNote}</p>`
      : "";

  const instructions = method.instructions
    ? `<p style="margin:16px 0 0;white-space:pre-line">${esc(method.instructions)}</p>`
    : "";

  const { error: emailError } = await resend.emails.send({
    from: "Expat Boost <hello@expatboost.com>",
    to: consultation.email,
    replyTo: "hello@expatboost.com",
    subject: c.subject(date),
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#111">
        <h1 style="font-size:22px;font-weight:bold">${c.title}</h1>
        <p>${c.hello(esc(consultation.full_name))}</p>
        <p>${c.intro(esc(date), esc(consultation.slot))}</p>
        <div style="background:#f3f4f6;border-radius:8px;padding:20px;margin:24px 0">
          <p style="margin:0 0 12px;font-weight:bold;font-size:15px">${esc(method.label)}</p>
          <table style="border-collapse:collapse;width:100%">${rows}</table>
          ${button}
          ${instructions}
        </div>
        <p>${c.proof}</p>
        <p>${c.next}</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0"/>
        <p style="font-size:13px;color:#6b7280">${c.footer}<br/><a href="https://expatboost.com">expatboost.com</a></p>
      </div>
    `,
  });

  if (emailError) {
    console.error("Resend error:", emailError);
    return res.status(500).json({ error: "Échec de l'envoi de l'email" });
  }

  await supabase
    .from("consultations")
    .update({ payment_email_sent_at: new Date().toISOString() })
    .eq("id", consultation_id);

  return res.status(200).json({ ok: true, method: method.label });
}
