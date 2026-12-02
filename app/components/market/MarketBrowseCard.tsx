"use client";

interface MarketBrowseCardProps {
  title: string;
  description?: string;
  subcategories?: readonly string[];
  count?: number;
  selectedCount?: number;
  locked: boolean;
  onExplore: () => void;
  variant?: "fixedIncome" | "variableIncome" | "fundsAndAlternatives" | "subcategory";
}

const variants = {
  fixedIncome: {
    icon: "▤",
    tone: "text-emerald-300",
    background: "bg-emerald-400/10",
    border: "hover:border-emerald-300/25",
  },
  variableIncome: {
    icon: "↗",
    tone: "text-sky-300",
    background: "bg-sky-400/10",
    border: "hover:border-sky-300/25",
  },
  fundsAndAlternatives: {
    icon: "◇",
    tone: "text-amber-300",
    background: "bg-amber-400/10",
    border: "hover:border-amber-300/25",
  },
  subcategory: {
    icon: "◈",
    tone: "text-sky-300",
    background: "bg-sky-400/10",
    border: "hover:border-sky-300/25",
  },
} as const;

function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-4 shrink-0" aria-hidden="true">
      <rect x="3.25" y="7" width="9.5" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export default function MarketBrowseCard({
  title,
  description,
  subcategories,
  count,
  selectedCount,
  locked,
  onExplore,
  variant = "subcategory",
}: MarketBrowseCardProps) {
  const style = variants[variant];

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border bg-[#0c1929]/85 p-5 transition sm:p-6 ${
        locked
          ? "border-white/[0.07] opacity-70"
          : `border-white/[0.08] hover:-translate-y-0.5 ${style.border} hover:bg-white/[0.035]`
      }`}
    >
      <div className="flex items-start gap-3">
        <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-xl ${style.background} ${style.tone}`} aria-hidden="true">
          {locked ? <LockIcon /> : style.icon}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold tracking-wide text-white sm:text-base">
            {title}
          </h2>
          {count !== undefined && (
            <p className="mt-1 text-[11px] text-slate-500">
              {count} {count === 1 ? "investimento" : "investimentos"} disponíveis
            </p>
          )}
        </div>
      </div>
      {description && (
        <p className="mt-4 text-sm leading-6 text-slate-400">{description}</p>
      )}
      {subcategories && (
        <p className="mt-4 border-t border-white/[0.06] pt-3 text-xs leading-5 text-slate-500">
          {subcategories.join(" • ")}
        </p>
      )}
      {selectedCount !== undefined && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          <span
            className={selectedCount > 0 ? "text-emerald-300" : "text-slate-600"}
            aria-hidden="true"
          >
            {selectedCount > 0 ? "✓" : "○"}
          </span>
          <span className="text-slate-400">
            {selectedCount} selecionado{selectedCount === 1 ? "" : "s"}
          </span>
        </div>
      )}
      {locked ? (
        <div className="mt-auto flex items-start gap-2 border-t border-white/[0.06] pt-4 text-xs leading-5 text-rose-100/80">
          <LockIcon />
          Indisponível para seu perfil neste desafio.
        </div>
      ) : (
        <button
          type="button"
          onClick={onExplore}
          className="mt-auto inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-200 transition hover:border-emerald-300/30 hover:bg-emerald-300/[0.06] hover:text-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
        >
          Explorar
          <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
            <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </article>
  );
}
