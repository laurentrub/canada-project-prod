// Génère supabase/seed.sql à partir des offres d'exemple de src/data/offers.ts.
// Usage : bun scripts/generate-seed.ts
import { writeFileSync } from "node:fs";
import { OFFERS } from "../src/data/offers";

const q = (v: string | null | undefined) => (v == null ? "null" : `'${v.replace(/'/g, "''")}'`);
const arr = (items: string[]) => `array[${items.map(q).join(", ")}]::text[]`;
const bool = (b: boolean) => (b ? "true" : "false");

const rows = OFFERS.map((o) =>
  [
    q(o.id),
    q("published"),
    bool(Boolean(o.demo)),
    q(o.employer.name.fr),
    q(o.employer.name.en),
    bool(o.employer.verified),
    q(o.title.fr),
    q(o.title.en),
    q(o.country),
    q(o.city),
    q(o.sector),
    q(o.contract),
    o.salary ? String(o.salary.min) : "null",
    o.salary ? String(o.salary.max) : "null",
    q(o.salary?.currency),
    q(o.salary?.period),
    q(o.visa),
    bool(o.sponsorship),
    bool(o.relocation),
    bool(o.housing),
    String(o.experienceYears),
    `${q(JSON.stringify(o.languages))}::jsonb`,
    q(o.summary.fr),
    q(o.summary.en),
    arr(o.requirements.fr),
    arr(o.requirements.en),
    q(o.postedAt),
    q(o.source.type),
    q(o.source.type === "aggregated" ? o.source.name : null),
    q(o.source.type === "aggregated" ? o.source.url : null),
  ].join(", "),
);

const sql = `-- Généré par scripts/generate-seed.ts — ne pas modifier à la main.
-- Offres d'EXEMPLE (demo = true) : à archiver dès que les vraies offres sont en ligne.
insert into public.offers (
  id, status, demo, employer_name_fr, employer_name_en, employer_verified, title_fr, title_en,
  country, city, sector, contract, salary_min, salary_max, salary_currency, salary_period,
  visa, sponsorship, relocation, housing, experience_years, languages,
  summary_fr, summary_en, requirements_fr, requirements_en, posted_at,
  source_type, source_name, source_url
) values
${rows.map((r) => `  (${r})`).join(",\n")}
on conflict (id) do nothing;
`;

writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log(`supabase/seed.sql : ${OFFERS.length} offres`);
