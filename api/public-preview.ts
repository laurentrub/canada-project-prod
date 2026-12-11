import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return res.status(405).end();

  const evaluationId = typeof req.query.evaluation === "string" ? req.query.evaluation : null;

  if (evaluationId) {
    const { data, error } = await supabase
      .from("evaluations")
      .select("first_name, last_name, email, score")
      .eq("id", evaluationId)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: "Évaluation introuvable" });
    }

    return res.status(200).json(data);
  }

  const { data, error } = await supabase
    .from("payment_settings")
    .select("amount, currency")
    .eq("id", 1)
    .single();

  if (error || !data) {
    return res.status(404).json({ error: "Paramètres de paiement introuvables" });
  }

  // Équivalent en monnaie locale pour le pays du candidat (aucune coordonnée de paiement n'est exposée).
  const country = typeof req.query.country === "string" ? req.query.country.toUpperCase() : null;
  let local: { currency: string; rate: number } | null = null;
  if (country && /^[A-Z]{2}$/.test(country)) {
    const { data: methods } = await supabase
      .from("payment_methods")
      .select("countries, is_default, local_currency, local_rate")
      .eq("active", true);
    const method =
      methods?.find((m) => (m.countries as string[]).includes(country)) ??
      methods?.find((m) => m.is_default);
    if (method?.local_currency && method.local_rate) {
      local = { currency: method.local_currency, rate: Number(method.local_rate) };
    }
  }

  return res.status(200).json({ amount: Number(data.amount), currency: data.currency, local });
}
