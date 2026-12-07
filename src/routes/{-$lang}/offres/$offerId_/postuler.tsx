import { createFileRoute, Link, notFound, redirect, useRouter } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, FileUp, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { FormError, SubmitButton } from "@/components/auth-card";
import { COUNTRY_BY_CODE } from "@/data/countries";
import { useAuth } from "@/lib/auth";
import { getT, langFromParam, useLang, useLangParams, useT } from "@/lib/i18n";
import { fetchOffer } from "@/lib/offers-repo";
import { getSupabase } from "@/lib/supabase";

const MAX_CV_BYTES = 5 * 1024 * 1024;
const CV_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const Route = createFileRoute("/{-$lang}/offres/$offerId_/postuler")({
  loader: async ({ params }) => {
    const offer = await fetchOffer(params.offerId);
    if (!offer) throw notFound();
    // Les offres importées se postulent sur le site d'origine.
    if (offer.source.type === "aggregated") {
      throw redirect({ to: "/{-$lang}/offres/$offerId", params });
    }
    return { offer };
  },
  head: ({ params, loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? getT(langFromParam(params.lang)).apply.metaTitle(
              loaderData.offer.title[langFromParam(params.lang)],
            )
          : "",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ApplyPage,
});

function ApplyPage() {
  const { offer } = Route.useLoaderData();
  const lang = useLang();
  const t = useT();
  const params = useLangParams();
  const router = useRouter();
  const { session, loading } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [already, setAlready] = useState(false);
  const country = COUNTRY_BY_CODE[offer.country];

  useEffect(() => {
    if (!loading && !session) {
      router.navigate({
        to: "/{-$lang}/connexion",
        params,
        search: { redirect: window.location.pathname },
        replace: true,
      });
    }
  }, [loading, session, router, params]);

  useEffect(() => {
    if (!session) return;
    getSupabase()
      .from("applications")
      .select("id")
      .eq("offer_id", offer.id)
      .maybeSingle()
      .then(({ data }) => setAlready(Boolean(data)));
  }, [session, offer.id]);

  if (loading || !session) {
    return <div className="mx-auto max-w-6xl px-6 py-24 text-center text-muted-foreground">…</div>;
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const file = form.get("cv");
    const cv = file instanceof File && file.size > 0 ? file : null;
    if (cv && cv.size > MAX_CV_BYTES) return setError(t.apply.cvTooBig);
    if (cv && !CV_TYPES.includes(cv.type)) return setError(t.apply.cvType);

    setBusy(true);
    const supabase = getSupabase();
    let cvPath: string | null = null;
    if (cv) {
      const safeName = cv.name
        .normalize("NFD")
        .replace(/[^\w.-]+/g, "_")
        .slice(-80);
      cvPath = `${session.user.id}/${Date.now()}-${safeName}`;
      const upload = await supabase.storage
        .from("cvs")
        .upload(cvPath, cv, { contentType: cv.type });
      if (upload.error) {
        setBusy(false);
        return setError(t.auth.errors.generic);
      }
    }
    const { error } = await supabase.from("applications").insert({
      offer_id: offer.id,
      user_id: session.user.id,
      message: String(form.get("message") ?? ""),
      cv_path: cvPath,
    });
    setBusy(false);
    if (error) {
      if (error.code === "23505") return setAlready(true);
      return setError(t.auth.errors.generic);
    }
    setDone(true);
  };

  return (
    <section className="mx-auto max-w-2xl px-6 py-12 md:py-16">
      <Link
        to="/{-$lang}/offres/$offerId"
        params={{ ...params, offerId: offer.id }}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> {offer.title[lang]}
      </Link>
      <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-primary">
        {t.apply.eyebrow}
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">{offer.title[lang]}</h1>
      <p className="mt-2 text-muted-foreground">
        {offer.employer.name[lang]} · {country.flag} {offer.city}, {country.name[lang]}
      </p>

      <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
        {done || already ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
            <h2 className="mt-4 font-display text-2xl font-bold">
              {done ? t.apply.doneTitle : t.apply.already}
            </h2>
            {done && <p className="mt-3 text-sm text-muted-foreground">{t.apply.doneText}</p>}
            <Link
              to="/{-$lang}/compte"
              params={params}
              className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
            >
              {t.apply.seeAccount}
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-5">
            <label className="block">
              <span className="text-sm font-medium">{t.apply.message}</span>
              <textarea
                name="message"
                rows={6}
                maxLength={5000}
                placeholder={t.apply.messagePlaceholder}
                className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">{t.apply.cv}</span>
              <span className="mt-1 flex items-center gap-3 rounded-lg border border-dashed border-input px-3 py-3">
                <FileUp className="h-5 w-5 flex-none text-primary" />
                <input
                  type="file"
                  name="cv"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-medium"
                />
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">{t.apply.cvHint}</span>
            </label>
            <FormError message={error} />
            <SubmitButton disabled={busy}>{busy ? t.apply.sending : t.apply.submit}</SubmitButton>
            <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" /> {t.apply.free}
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
