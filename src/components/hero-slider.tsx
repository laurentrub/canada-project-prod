import { Link } from "@tanstack/react-router";
import { ArrowRight, Briefcase, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { COUNTRIES, type Country } from "@/data/countries";
import type { Offer } from "@/data/offers";
import { VISAS } from "@/data/visas";
import { useLang, useLangParams, useT } from "@/lib/i18n";

// Photos des diapositives : déposer src/assets/hero/<code pays>.jpg (ex. fr.jpg, de.jpg).
// Sans photo, la diapositive utilise un fond dégradé aux couleurs du pays.
const PHOTOS = import.meta.glob<string>("../assets/hero/*.jpg", {
  eager: true,
  import: "default",
});
const photoFor = (code: string) => PHOTOS[`../assets/hero/${code}.jpg`];

// Dégradés de secours, inspirés des couleurs de chaque pays (discrets, lisibles avec texte foncé).
const GRADIENTS: Record<string, string> = {
  ca: "from-red-100 via-rose-50 to-white",
  fr: "from-blue-100 via-slate-50 to-red-50",
  be: "from-yellow-100 via-amber-50 to-red-50",
  ch: "from-red-100 via-white to-red-50",
  de: "from-amber-100 via-yellow-50 to-stone-100",
  us: "from-sky-100 via-slate-50 to-red-50",
};

const INTERVAL_MS = 7000;

export function HeroSlider({ offers }: { offers: Offer[] }) {
  const t = useT();
  const count = 1 + COUNTRIES.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  // Défilement automatique, sauf si l'utilisateur a demandé la pause, survole le slider
  // ou préfère réduire les animations.
  useEffect(() => {
    if (paused || hovered) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => go(index + 1), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [index, paused, hovered, go]);

  return (
    <section
      className="relative isolate overflow-hidden"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="relative h-[540px] md:h-[560px]">
        <Slide active={index === 0} position={1} total={count}>
          <IntroSlide offers={offers} />
        </Slide>
        {COUNTRIES.map((c, i) => (
          <Slide key={c.code} active={index === i + 1} position={i + 2} total={count}>
            <CountrySlide country={c} offers={offers.filter((o) => o.country === c.code)} />
          </Slide>
        ))}
      </div>

      {/* Contrôles */}
      <div className="absolute inset-x-0 bottom-16 z-10 md:bottom-20">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-6">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label={t.home.hero.prev}
            className="grid h-9 w-9 place-items-center rounded-full border border-border bg-background/80 backdrop-blur hover:bg-background"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: count }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={t.home.hero.goTo(i + 1)}
                aria-current={index === i}
                className={`h-2 rounded-full transition-all ${
                  index === i ? "w-6 bg-primary" : "w-2 bg-foreground/25 hover:bg-foreground/50"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label={t.home.hero.next}
            className="grid h-9 w-9 place-items-center rounded-full border border-border bg-background/80 backdrop-blur hover:bg-background"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? t.home.hero.play : t.home.hero.pause}
            className="ml-1 grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:text-foreground"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}

function Slide({
  active,
  position,
  total,
  children,
}: {
  active: boolean;
  position: number;
  total: number;
  children: React.ReactNode;
}) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${position} / ${total}`}
      aria-hidden={!active}
      // inert : les liens des diapositives cachées ne reçoivent pas le focus clavier.
      {...(!active ? { inert: true } : {})}
      className={`absolute inset-0 transition-opacity duration-700 ease-out ${
        active ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {children}
    </div>
  );
}

function Background({ code }: { code: string }) {
  const photo = photoFor(code);
  if (photo) {
    return (
      <div className="absolute inset-0 -z-10">
        <img src={photo} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/30" />
      </div>
    );
  }
  return <div className={`absolute inset-0 -z-10 bg-gradient-to-br ${GRADIENTS[code] ?? ""}`} />;
}

function IntroSlide({ offers }: { offers: Offer[] }) {
  const t = useT();
  const stats = [
    { value: String(offers.length), label: t.home.stats.offers },
    { value: String(COUNTRIES.length), label: t.home.stats.countries },
    { value: "0", label: t.home.stats.fees },
  ];
  return (
    <div className="relative h-full">
      <Background code="ca" />
      <div className="mx-auto flex h-full max-w-6xl items-center px-6 pb-24">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <Briefcase className="h-3.5 w-3.5" /> {t.home.eyebrow}
          </span>
          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] text-foreground sm:text-5xl md:text-6xl">
            {t.home.titleStart} <span className="text-primary">{t.home.titleHighlight}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">{t.home.subtitle}</p>
          <div className="mt-8 grid max-w-md grid-cols-3 gap-6">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="font-display text-2xl font-bold text-foreground">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CountrySlide({ country, offers }: { country: Country; offers: Offer[] }) {
  const lang = useLang();
  const t = useT();
  const params = useLangParams();
  const hasPhoto = Boolean(photoFor(country.code));
  return (
    <div className="relative h-full">
      <Background code={country.code} />
      {!hasPhoto && (
        // Grand drapeau en filigrane quand il n'y a pas de photo.
        <span
          aria-hidden
          className="pointer-events-none absolute -right-6 top-1/2 hidden -translate-y-1/2 select-none text-[16rem] leading-none opacity-20 md:block lg:right-10"
        >
          {country.flag}
        </span>
      )}
      <div className="mx-auto flex h-full max-w-6xl items-center px-6 pb-24">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 text-sm font-semibold backdrop-blur">
            <span aria-hidden>{country.flag}</span> {country.name[lang]}
          </span>
          <p className="mt-5 font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl md:text-5xl">
            {country.tagline[lang]}
          </p>
          <p className="mt-4 text-sm font-semibold text-primary">
            {t.home.hero.offersIn(offers.length)}
          </p>
          {offers.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {offers.slice(0, 3).map((o) => (
                <li key={o.id}>
                  <Link
                    to="/{-$lang}/offres/$offerId"
                    params={{ ...params, offerId: o.id }}
                    className="inline-block rounded-full border border-border bg-background/80 px-3 py-1.5 text-sm backdrop-blur hover:border-primary/50 hover:text-primary"
                  >
                    {o.title[lang]} · {o.city}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            {t.home.hero.visas}{" "}
            {country.visas
              .slice(0, 3)
              .map((v) => VISAS[v].name[lang])
              .join(" · ")}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/{-$lang}/offres"
              params={params}
              search={{ pays: country.code }}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:scale-[1.02]"
            >
              {t.home.hero.countryCta(country.name[lang])} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/{-$lang}/pays/$countrySlug"
              params={{ ...params, countrySlug: country.slug }}
              className="inline-flex items-center rounded-full border border-border bg-background/80 px-5 py-2.5 text-sm font-semibold backdrop-blur hover:bg-background"
            >
              {t.home.hero.guide}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
