import type { MarketEvent, NewsCategory } from "../types/event";

function getNewsCategory(event: MarketEvent): NewsCategory {
  if (event.newsCategory) return event.newsCategory;
  if (event.category === "imobiliário") return "Imóveis";
  if (
    event.category === "corporativo" ||
    event.category === "setorial" ||
    event.category === "crédito"
  ) {
    return "Empresas";
  }
  if (event.category === "econômico") return "Economia";
  return "Mercado";
}

function getEconomicTone(event: MarketEvent) {
  if (event.economicTone) return event.economicTone;
  if (
    event.category === "imobiliário" &&
    event.id === "recuperacao-imobiliaria"
  ) {
    return "positive";
  }
  if (event.id === "expansao" || event.id === "euforia") return "positive";
  if (event.id === "falencia-corporativa") return "negative";
  return "neutral";
}

const toneStyles = {
  positive: {
    label: "Sinal econômico positivo",
    className: "border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-200",
    dot: "bg-emerald-300",
    symbol: "+",
  },
  negative: {
    label: "Sinal econômico negativo",
    className: "border-rose-300/20 bg-rose-300/[0.07] text-rose-200",
    dot: "bg-rose-300",
    symbol: "−",
  },
  neutral: {
    label: "Sinal econômico neutro",
    className: "border-sky-300/20 bg-sky-300/[0.07] text-sky-200",
    dot: "bg-sky-300",
    symbol: "•",
  },
} as const;

export default function EconomicNewsArticle({
  event,
  showEducationalNote = false,
}: {
  event: MarketEvent;
  showEducationalNote?: boolean;
}) {
  const tone = toneStyles[getEconomicTone(event)];

  return (
    <article className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0c1929]/90">
      <div className="h-1 bg-gradient-to-r from-emerald-300/70 via-sky-300/50 to-transparent" />
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/[0.09] bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
              {getNewsCategory(event)}
            </span>
            {event.isSurprise && (
              <span className="rounded-full border border-amber-300/20 bg-amber-300/[0.07] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-200">
                Giro surpresa
              </span>
            )}
          </div>
          <span className="text-[10px] text-slate-500">
            {event.periodLabel}
          </span>
        </div>

        <h2 className="mt-4 font-serif text-xl leading-snug font-semibold tracking-tight text-white sm:text-2xl">
          {event.title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          {event.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold ${tone.className}`}
          >
            <span className={`flex size-4 items-center justify-center rounded-full text-[10px] ${tone.dot} text-[#07111f]`}>
              {tone.symbol}
            </span>
            {tone.label}
          </span>
          <span className="text-[10px] text-slate-500">
            Sinal da notícia; não prevê o resultado da carteira.
          </span>
        </div>

        {showEducationalNote && (
          <div className="mt-4 rounded-xl border border-sky-300/10 bg-sky-300/[0.035] p-3">
            <p className="text-[10px] font-semibold tracking-wide text-sky-200">
              PONTO DE APRENDIZADO
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-300">
              {event.educationalNote ??
                "Notícias econômicas ajudam a contextualizar o cenário, mas não determinam sozinhas o desempenho de um investimento."}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
