import { createFileRoute } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { AuthCard, AuthField, SubmitButton } from "@/components/auth-card";
import { getT, langFromParam, useLang, useT } from "@/lib/i18n";

export const Route = createFileRoute("/{-$lang}/mot-de-passe-oublie")({
  head: ({ params }) => ({
    meta: [
      { title: getT(langFromParam(params.lang)).auth.forgotTitle },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPage,
});

// Commun aux candidats et à l'équipe : l'email est envoyé par /api/request-password-reset (Resend).
function ForgotPage() {
  const lang = useLang();
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    // Même message que le compte existe ou non (pas de fuite d'information).
    await fetch("/api/request-password-reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: String(new FormData(e.currentTarget).get("email")), lang }),
    }).catch(() => {});
    setBusy(false);
    setSent(true);
  };

  if (sent) {
    return (
      <AuthCard title={t.auth.checkEmailTitle}>
        <MailCheck className="h-10 w-10 text-primary" />
        <p className="mt-4 text-sm text-muted-foreground">{t.auth.checkEmailReset}</p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t.auth.forgotTitle} subtitle={t.auth.forgotSubtitle}>
      <form onSubmit={onSubmit} className="space-y-4">
        <AuthField label={t.auth.email} name="email" type="email" required autoComplete="email" />
        <SubmitButton disabled={busy}>{t.auth.sendLink}</SubmitButton>
      </form>
    </AuthCard>
  );
}
