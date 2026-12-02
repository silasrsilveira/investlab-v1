"use client";

interface InvestmentFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
}

export default function InvestmentFilters({
  search,
  onSearchChange,
}: InvestmentFiltersProps) {
  return (
    <div className="relative w-full max-w-sm">
      <label className="sr-only" htmlFor="market-search">
        Buscar investimentos
      </label>
      <svg viewBox="0 0 20 20" fill="none" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500" aria-hidden="true">
        <circle cx="8.8" cy="8.8" r="5.8" stroke="currentColor" strokeWidth="1.5" />
        <path d="m13.2 13.2 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <input
        id="market-search"
        type="search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Buscar investimentos por nome ou código"
        className="w-full rounded-xl border border-white/10 bg-[#081321] py-2.5 pr-3 pl-9 text-sm text-slate-100 outline-none placeholder:text-slate-600 focus:border-emerald-300/50 focus:ring-2 focus:ring-emerald-300/10"
      />
    </div>
  );
}
