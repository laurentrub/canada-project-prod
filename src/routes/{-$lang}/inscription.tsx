import { createFileRoute, Link } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import {
  AuthCard,
  AuthField,
  authErrorMessage,
  FormError,
  SubmitButton,
} from "@/components/auth-card";
import { safeRedirect } from "@/lib/auth";
import { getT, langFromParam, useLang, useLangParams, useT } from "@/lib/i18n";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/{-$lang}/inscription")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string } => ({
    redirect: safeRedirect(typeof s.redirect === "string" ? s.redirect : undefined),
  }),
  head: ({ params }) => ({
    meta: [
      { title: getT(langFromParam(params.lang)).auth.signupTitle },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  const lang = useLang();
  const t = useT();
  const params = useLangParams();
  const { redirect } = Route.useSearch();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password.length < 8) {
      setError(t.auth.errors.weak);
      return;
    }
    setBusy(true);
    setError(null);
    const { data, error } = await getSupabase().auth.signUp({
      email: String(form.get("email")),
      password,
      options: {
        data: {
          // Distingue les candidats des comptes de l'équipe (trigger handle_new_candidate).
          account_type: "candidate",
          first_name: String(form.get("firstName")),
          last_name: String(form.get("lastName")),
          lang,
        },
        // Après confirmation de l'email, retour sur la page de connexion (puis vers l'offre visée).
        emailRedirectTo: `${window.location.origin}${lang === "en" ? "/en/login" : "/connexion"}${
          redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""
        }`,
      },
    });
    setBusy(false);
    if (error) {
      setError(authErrorMessage(error, t));
      return;
    }
    // Avec la confirmation d'email activée, Supabase renvoie un utilisateur sans identités si l'email existe déjà.
    if (data.user && data.user.identities?.length === 0) {
      setError(t.auth.errors.exists);
      return;
    }
    setDone(true);
  };

  if (done) {
    return (
      <AuthCard title={t.auth.checkEmailTitle}>
        <MailCheck className="h-10 w-10 text-primary" />
        <p className="mt-4 text-sm text-muted-foreground">{t.auth.checkEmailSignup}</p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t.auth.signupTitle}
      subtitle={t.auth.signupSubtitle}
      footer={
        <>
          {t.auth.hasAccount}{" "}
          <Link
            to="/{-$lang}/connexion"
            params={params}
            search={{ redirect }}
            className="font-semibold text-primary hover:underline"
          >
            {t.auth.login}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthField label={t.auth.firstName} name="firstName" required autoComplete="given-name" />
          <AuthField label={t.auth.lastName} name="lastName" required autoComplete="family-name" />
        </div>
        <AuthField label={t.auth.email} name="email" type="email" required autoComplete="email" />
        <AuthField
          label={t.auth.password}
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          hint={t.auth.passwordHint}
        />
        <label className="flex items-start gap-3 text-xs text-muted-foreground">
          <input type="checkbox" required className="mt-0.5 h-4 w-4 accent-[var(--primary)]" />
          {t.auth.consent}
        </label>
        <FormError message={error} />
        <SubmitButton disabled={busy}>{t.auth.signup}</SubmitButton>
      </form>
    </AuthCard>
  );
}
