import { Fragment, type ReactNode } from "react";
import { LEGAL, type LegalPageId } from "@/content/legal";
import { useLang } from "@/lib/i18n";

// Mise en forme minimale du contenu juridique : **gras** et [texte](url).
function rich(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const external = link[2].startsWith("http");
      return (
        <a
          key={i}
          href={link[2]}
          className="text-primary underline-offset-2 hover:underline"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {link[1]}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function LegalPage({ id }: { id: LegalPageId }) {
  const doc = LEGAL[id][useLang()];
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl font-bold">{doc.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{doc.updated}</p>
      {doc.sections.map((section, i) => (
        <section key={section.title} className={`${i === 0 ? "mt-10" : "mt-8"} space-y-3`}>
          <h2 className="text-lg font-semibold">{section.title}</h2>
          {section.blocks.map((block, j) =>
            Array.isArray(block) ? (
              <ul key={j} className="ml-4 list-disc space-y-1 text-muted-foreground">
                {block.map((item, k) => (
                  <li key={k}>{rich(item)}</li>
                ))}
              </ul>
            ) : (
              <p key={j} className="text-muted-foreground">
                {rich(block)}
              </p>
            ),
          )}
        </section>
      ))}
    </div>
  );
}
