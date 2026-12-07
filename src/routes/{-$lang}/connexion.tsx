import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import {
  AuthCard,
  AuthField,
  authErrorMessage,
  FormError,
  SubmitButton,
} from "@/components/auth-card";
import { safeRedirect } from "@/lib/auth";
import { getT, langFromParam, useLangParams, useT } from "@/lib/i18n";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/{-$lang}/connexion")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string } => ({
    redirect: safeRedirect(typeof s.redirect === "string" ? s.redirect : undefined),
  }),
  head: ({ params }) => ({
    meta: [
      { title: getT(langFromParam(params.lang)).auth.loginTitle },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const t = useT();
  const params = useLangParams();
  const router = useRouter();
  const { redirect } = Route.useSearch();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const { error } = await getSupabase().auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setBusy(false);
    if (error) {
      setError(authErrorMessage(error, t));
      return;
    }
    if (redirect) router.history.push(redirect);
    else router.navigate({ to: "/{-$lang}/compte", params });
  };

  return (
    <AuthCard
      title={t.auth.loginTitle}
      subtitle={t.auth.loginSubtitle}
      footer={
        <>
          {t.auth.noAccount}{" "}
          <Link
            to="/{-$lang}/inscription"
            params={params}
            search={{ redirect }}
            className="font-semibold text-primary hover:underline"
          >
            {t.auth.signup}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <AuthField label={t.auth.email} name="email" type="email" required autoComplete="email" />
        <AuthField
          label={t.auth.password}
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
        <div className="text-right text-sm">
          <Link
            to="/{-$lang}/mot-de-passe-oublie"
            params={params}
            className="text-muted-foreground hover:text-foreground hover:underline"
          >
            {t.auth.forgot}
          </Link>
        </div>
        <FormError message={error} />
        <SubmitButton disabled={busy}>{t.auth.login}</SubmitButton>
      </form>
    </AuthCard>
  );
}
