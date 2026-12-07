import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
const resend = new Resend(process.env.RESEND_API_KEY);

// Les champs viennent d'un formulaire public : on les échappe avant de les insérer dans le HTML des emails.
function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const ACK = {
  fr: {
    subject: "Nous avons bien reçu votre message — Expat Boost",
    hello: (name: string) => `Merci, ${name} !`,
    body: "Nous avons bien reçu votre message. Un membre de l'équipe vous répondra exclusivement par email sous <strong>24 à 72 heures ouvrées</strong>.",
    spam: "Si vous ne recevez pas de réponse dans ce délai, pensez à vérifier votre dossier de <strong>courriers indésirables</strong>.",
    footer: "Expat Boost — Offres d'emploi et mobilité internationale",
  },
  en: {
    subject: "We received your message — Expat Boost",
    hello: (name: string) => `Thank you, ${name}!`,
    body: "We have received your message. A team member will reply by email only within <strong>24 to 72 business hours</strong>.",
    spam: "If you don't hear from us within that time, please check your <strong>spam folder</strong>.",
    footer: "Expat Boost — Jobs and international mobility",
  },
} as const;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const { first_name, last_name, email, country, nationality, program, message, lang: rawLang } =
    req.body ?? {};
  const lang = rawLang === "en" ? "en" : "fr";
  const ack = ACK[lang];
  if (!first_name || !last_name || !email) {
    return res.status(400).json({ error: "Champs requis manquants" });
  }

  const { error: dbError } = await supabase.from("contact_submissions").insert({
    first_name,
    last_name,
    email,
    country,
    nationality,
    program,
    message,
  });

  if (dbError) {
    console.error("Supabase error:", dbError);
    return res.status(500).json({ error: "Database error" });
  }

  await Promise.allSettled([
    resend.emails.send({
      from: "Expat Boost <hello@expatboost.com>",
      to: "hello@expatboost.com",
      subject: `Nouveau message de contact — ${esc(first_name)} ${esc(last_name)}`,
      html: `
        <h2>Nouveau message de contact</h2>
        <table style="border-collapse:collapse;width:100%">
          <tr><td style="padding:6px;font-weight:bold">Nom</td><td style="padding:6px">${esc(first_name)} ${esc(last_name)}</td></tr>
          <tr><td style="padding:6px;font-weight:bold">Email</td><td style="padding:6px"><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
          <tr><td style="padding:6px;font-weight:bold">Pays de résidence</td><td style="padding:6px">${esc(country) || "—"}</td></tr>
          <tr><td style="padding:6px;font-weight:bold">Nationalité</td><td style="padding:6px">${esc(nationality) || "—"}</td></tr>
          <tr><td style="padding:6px;font-weight:bold">Objet</td><td style="padding:6px">${esc(program)}</td></tr>
          <tr><td style="padding:6px;font-weight:bold">Message</td><td style="padding:6px">${esc(message) || "—"}</td></tr>
          <tr><td style="padding:6px;font-weight:bold">Langue</td><td style="padding:6px">${lang.toUpperCase()}</td></tr>
        </table>
      `,
    }),
    resend.emails.send({
      from: "Expat Boost <hello@expatboost.com>",
      to: email,
      subject: ack.subject,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#111">
          <h1 style="font-size:24px;font-weight:bold">${ack.hello(esc(first_name))}</h1>
          <p>${ack.body}</p>
          <p>${ack.spam}</p>
          <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0" />
          <p style="font-size:13px;color:#6b7280">${ack.footer}<br/><a href="https://expatboost.com">expatboost.com</a></p>
        </div>
      `,
    }),
  ]);

  return res.status(200).json({ ok: true });
}
