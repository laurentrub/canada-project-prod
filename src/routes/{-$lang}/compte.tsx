import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ArrowRight, Briefcase, LogOut, Shield, UserRound } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { PageHero } from "@/components/page-hero";
import { useAuth } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getT, langFromParam, useLang, useLangParams, useT } from "@/lib/i18n";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/{-$lang}/compte")({
  head: ({ params }) => ({
    meta: [
      { title: getT(langFromParam(params.lang)).account.metaTitle },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

type ApplicationStatus =
  | "submitted"
  | "reviewing"
  | "forwarded"
  | "rejected"
  | "hired"
  | "withdrawn";
type ApplicationRow = {
  id: string;
  offer_id: string;
  status: ApplicationStatus;
  created_at: string;
  offers: { title_fr: string; title_en: string; city: string } | null;
};
type ProfileRow = { first_name: string; profile: Record<string, unknown> };

function AccountPage() {
  const lang = useLang();
  const t = useT();
  const params = useLangParams();
  const router = useRouter();
  const { session, loading, isAdmin } = useAuth();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [applications, setApplications] = useState<ApplicationRow[] | null>(null);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    const [p, a] = await Promise.all([
      supabase.from("candidate_profiles").select("first_name, profile").maybeSingle(),
      supabase
        .from("applications")
        .select("id, offer_id, status, created_at, offers(title_fr, title_en, city)")
        .order("created_at", { ascending: false }),
    ]);
    setProfile((p.data as ProfileRow | null) ?? null);
    setApplications((a.data as unknown as ApplicationRow[] | null) ?? []);
  }, []);

  useEffect(() => {
    if (session) load();
  }, [session, load]);

  // Non connecté : direction la page de connexion, avec retour ici ensuite.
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

  if (loading || !session) {
    return <div className="mx-auto max-w-6xl px-6 py-24 text-center text-muted-foreground">…</div>;
  }

  const withdraw = async (id: string) => {
    if (!window.confirm(t.account.withdrawConfirm)) return;
    await getSupabase().rpc("withdraw_application", { application_id: id });
    load();
  };

  const logout = async () => {
    await getSupabase().auth.signOut();
    router.navigate({ to: "/{-$lang}", params });
  };

  const profileDone = profile && Object.keys(profile.profile ?? {}).length > 0;

  return (
    <div>
      <PageHero eyebrow={t.account.eyebrow} title={t.account.hello(profile?.first_name ?? "")}>
        <div className="mt-6 flex flex-wrap gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background"
            >
              <Shield className="h-4 w-4" /> {t.account.admin}
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold hover:bg-accent"
          >
            <LogOut className="h-4 w-4" /> {t.auth.logout}
          </button>
        </div>
      </PageHero>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
            <Briefcase className="h-6 w-6 text-primary" /> {t.account.applications}
          </h2>
          {applications === null ? (
            <p className="mt-6 text-muted-foreground">…</p>
          ) : applications.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border p-8 text-center">
              <p className="text-muted-foreground">{t.account.noApplications}</p>
              <Link
                to="/{-$lang}/offres"
                params={params}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                {t.account.browse} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="mt-6 space-y-3">
              {applications.map((a) => (
                <li
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]"
                >
                  <div>
                    <Link
                      to="/{-$lang}/offres/$offerId"
                      params={{ ...params, offerId: a.offer_id }}
                      className="font-semibold hover:text-primary"
                    >
                      {a.offers
                        ? lang === "en"
                          ? a.offers.title_en
                          : a.offers.title_fr
                        : a.offer_id}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {a.offers?.city} · {t.account.appliedOn}{" "}
                      {formatDate(a.created_at.slice(0, 10), lang)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                      {t.account.status[a.status]}
                    </span>
                    {(a.status === "submitted" || a.status === "reviewing") && (
                      <button
                        type="button"
                        onClick={() => withdraw(a.id)}
                        className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        {t.account.withdraw}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] lg:self-start">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold">
            <UserRound className="h-5 w-5 text-primary" /> {t.account.profile}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{session.user.email}</p>
          <p className="mt-4 text-sm">
            {profileDone ? t.account.profileDone : t.account.profileEmpty}
          </p>
          <Link
            to="/{-$lang}/evaluation"
            params={params}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            {profileDone ? t.account.updateProfile : t.account.completeProfile}{" "}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </section>
    </div>
  );
}
