import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AuthCard,
  AuthField,
  authErrorMessage,
  FormError,
  SubmitButton,
} from "@/components/auth-card";
import { getT, langFromParam, useLangParams, useT } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/{-$lang}/reinitialiser-mot-de-passe")({
  head: ({ params }) => ({
    meta: [
      { title: getT(langFromParam(params.lang)).auth.resetTitle },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPage,
});

// Le lien reçu par email ouvre une session de récupération (lue automatiquement par supabase-js).
function ResetPage() {
  const t = useT();
  const params = useLangParams();
  const router = useRouter();
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setState("ready");
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setState("ready");
    });
    // Sans session après quelques secondes, le lien est expiré ou déjà utilisé.
    const timer = setTimeout(() => setState((s) => (s === "checking" ? "invalid" : s)), 4000);
    return () => {
      listener.subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password.length < 8) return setError(t.auth.errors.weak);
    if (password !== String(form.get("confirm"))) return setError(t.auth.errors.mismatch);
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setBusy(false);
      return setError(authErrorMessage(error, t));
    }
    // L'équipe retourne à l'administration, les candidats à leur espace.
    const { data: isTeam } = await supabase.rpc("is_team_member");
    setBusy(false);
    if (isTeam) router.navigate({ to: "/admin" });
    else router.navigate({ to: "/{-$lang}/compte", params });
  };

  if (state === "checking") {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center text-sm text-muted-foreground">
        {t.auth.checkingLink}
      </div>
    );
  }

  if (state === "invalid") {
    return (
      <AuthCard title={t.auth.resetTitle}>
        <p className="text-sm text-muted-foreground">{t.auth.resetInvalid}</p>
        <Link
          to="/{-$lang}/mot-de-passe-oublie"
          params={params}
          className="mt-4 inline-block text-sm font-semibold text-primary hover:underline"
        >
          {t.auth.forgotTitle}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t.auth.resetTitle} subtitle={t.auth.resetSubtitle}>
      <form onSubmit={onSubmit} className="space-y-4">
        <AuthField
          label={t.auth.newPassword}
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          hint={t.auth.passwordHint}
        />
        <AuthField
          label={t.auth.confirmPassword}
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
        <FormError message={error} />
        <SubmitButton disabled={busy}>{t.auth.save}</SubmitButton>
      </form>
    </AuthCard>
  );
}
