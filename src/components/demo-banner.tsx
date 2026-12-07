import { Info } from "lucide-react";
import { useT } from "@/lib/i18n";

/** Avertissement affiché tant que des offres d'exemple sont en ligne. */
export function DemoBanner() {
  const t = useT();
  return (
    <div className="flex gap-3 rounded-xl border border-dashed border-border bg-muted/50 p-4 text-sm">
      <Info className="mt-0.5 h-4 w-4 flex-none text-muted-foreground" />
      <p className="text-muted-foreground">
        <span className="font-semibold text-foreground">{t.demo.title}.</span> {t.demo.text}
      </p>
    </div>
  );
}
