"use client";

import { useEffect, useMemo, useState } from "react";
import { getDemonstrativeQuoteCents } from "../lib/animatedMarket";
import {
  executeRpgBasket,
  type RpgBasketOrder,
  type RpgTradeAction,
} from "../lib/rpgBroker";
import { formatCurrencyFromCents } from "../lib/portfolio-allocation";
import type { SimulationState } from "../lib/simulationEngine";
import type { Investment } from "../types/investment";
import type { MarketEvent } from "../types/event";

type CartLine = RpgBasketOrder;

function isUnitAsset(investment: Investment) {
  return ["Ações", "FIIs", "ETFs", "BDRs", "Criptomoedas"].includes(
    investment.subcategory,
  );
}

function QuoteChart({ prices }: { prices: number[] }) {
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const points = prices
    .map(
      (price, index) =>
        `${(index / Math.max(1, prices.length - 1)) * 300},${100 - ((price - min) / range) * 80}`,
    )
    .join(" ");

  return (
    <svg
      viewBox="0 0 300 110"
      role="img"
      aria-label="Gráfico demonstrativo da cotação; não altera o preço oficial"
      className="h-28 w-full"
    >
      <polyline
        points={points}
        fill="none"
        stroke="#8b5cf6"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function RpgHomeBroker({
  investments,
  simulation,
  profile,
  justification = "",
  requiresJustification = false,
  event = null,
  allowedActions = ["BUY"],
  triggerLabel = "Abrir Home Broker",
  initialInvestmentId,
  onExecuted,
  onRejected,
}: {
  investments: readonly Investment[];
  simulation: SimulationState | null;
  profile: string;
  justification?: string;
  requiresJustification?: boolean;
  event?: MarketEvent | null;
  allowedActions?: readonly RpgTradeAction[];
  triggerLabel?: string;
  initialInvestmentId?: string;
  onExecuted: (state: SimulationState, action: RpgTradeAction) => void;
  onRejected?: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState<RpgTradeAction>(allowedActions[0] ?? "BUY");
  const [selectedId, setSelectedId] = useState(
    initialInvestmentId ?? investments[0]?.id ?? "",
  );
  const [entryMode, setEntryMode] = useState<"quantity" | "amount">(() => {
    const initialAsset = investments.find(
      (item) => item.id === (initialInvestmentId ?? investments[0]?.id),
    );
    return initialAsset && isUnitAsset(initialAsset) ? "quantity" : "amount";
  });
  const [entryValue, setEntryValue] = useState("1");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [tick, setTick] = useState(0);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const asset = investments.find((item) => item.id === selectedId) ?? investments[0];
  const snapshot = simulation?.history.at(-1);
  const quote = snapshot?.assets.find((item) => item.investmentId === asset?.id);
  const officialPriceCents =
    quote?.simulatedPriceCents ?? Math.round((asset?.price ?? 0) * 100);
  const availableCents = snapshot
    ? snapshot.cashCents + (snapshot.availableIncomeCents ?? 0)
    : 0;
  const canChooseQuantity = asset ? isUnitAsset(asset) : false;
  const chartPrices = useMemo(
    () =>
      Array.from({ length: 10 }, (_, index) =>
        getDemonstrativeQuoteCents(
          officialPriceCents,
          simulation?.seed ?? "rpg-broker",
          asset?.id ?? "",
          Math.max(0, tick - 9 + index),
        ),
      ),
    [asset?.id, officialPriceCents, simulation?.seed, tick],
  );
  const visualChangePercent = officialPriceCents > 0
    ? (((chartPrices.at(-1) ?? officialPriceCents) - officialPriceCents) /
        officialPriceCents) *
      100
    : 0;
  const cartTotalCents = useMemo(
    () =>
      cart.reduce((total, line) => {
        if (line.amountCents !== undefined) return total + line.amountCents;
        const price =
          snapshot?.assets.find((item) => item.investmentId === line.investmentId)
            ?.simulatedPriceCents ?? 0;
        return total + Math.round((line.quantity ?? 0) * price);
      }, 0),
    [cart, snapshot],
  );
  const remainingCents =
    action === "BUY"
      ? availableCents - cartTotalCents
      : action === "SELL"
        ? availableCents + cartTotalCents
        : availableCents;

  useEffect(() => {
    if (!open) return;
    const intervalId = window.setInterval(() => setTick((value) => value + 1), 2200);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function addToCart() {
    setError("");
    if (!asset || !snapshot) {
      setError("Carteira ou ativo indisponível.");
      return;
    }
    const raw = Number(entryValue);
    const order: CartLine | null = !Number.isFinite(raw) || raw <= 0
      ? null
      : entryMode === "amount" && !canChooseQuantity
        ? { investmentId: asset.id, amountCents: Math.round(raw * 100) }
        : {
            investmentId: asset.id,
            quantity:
              entryMode === "amount"
                ? asset.subcategory === "Criptomoedas"
                  ? Math.floor((raw * 100) / officialPriceCents * 10_000) / 10_000
                  : Math.floor((raw * 100) / officialPriceCents)
                : raw,
          };
    if (!order || order.quantity === 0) {
      setError("Informe uma quantidade ou valor maior que zero.");
      return;
    }
    const orderValue =
      order.amountCents ??
      Math.round(
        order.quantity! *
          (snapshot.assets.find((item) => item.investmentId === asset.id)
            ?.simulatedPriceCents ?? 0),
      );
    if (orderValue <= 0) {
      setError("O valor não alcança uma unidade negociável pelo preço oficial.");
      return;
    }
    if (action === "BUY" && orderValue > availableCents) {
      setError("O valor do item ultrapassa seu saldo disponível.");
      return;
    }
    setCart((current) => [...current, order]);
  }

  function updateOrder(index: number, value: string) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric) || numeric < 0) return;
    setCart((current) =>
      current.map((line, lineIndex) => {
        if (lineIndex !== index) return line;
        return line.amountCents !== undefined
          ? { ...line, amountCents: Math.round(numeric * 100) }
          : { ...line, quantity: numeric };
      }),
    );
  }

  function confirm() {
    if (!simulation || submitting) return;
    setError("");
    setSubmitting(true);
    const result = executeRpgBasket({
      simulation,
      investments,
      action,
      orders: cart,
      profile,
      justification,
      requiresJustification,
      event,
    });
    if (result.error) {
      setError(result.error);
      onRejected?.(result.error);
      setSubmitting(false);
      return;
    }
    onExecuted(result.state, action);
    setCart([]);
    setOpen(false);
    setSubmitting(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-violet-300/30 bg-violet-300/[0.08] px-5 text-sm font-semibold text-violet-100 transition hover:bg-violet-300/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
      >
        {triggerLabel}
      </button>
      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(mouseEvent) => {
            if (mouseEvent.target === mouseEvent.currentTarget) setOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="rpg-broker-title"
            className="max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0c1929] p-5 text-slate-100 shadow-2xl sm:max-w-2xl sm:rounded-3xl sm:p-6"
          >
            <header className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold tracking-[0.18em] text-violet-300">
                  HOME BROKER · RPG
                </p>
                <h2 id="rpg-broker-title" className="mt-1 text-xl font-bold text-white">
                  Carrinho de negociação
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar Home Broker"
                className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 text-lg text-slate-300 hover:bg-white/[0.06]"
              >
                ×
              </button>
            </header>

            <div className="mt-5 grid grid-cols-3 gap-2">
              {allowedActions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setAction(option);
                    setCart([]);
                    setError("");
                  }}
                  aria-pressed={action === option}
                  className={`min-h-11 rounded-xl border text-xs font-bold ${
                    action === option
                      ? "border-violet-300/40 bg-violet-300/[0.12] text-violet-100"
                      : "border-white/10 text-slate-300"
                  }`}
                >
                  {option === "BUY" ? "Comprar" : option === "SELL" ? "Vender" : "Manter"}
                </button>
              ))}
            </div>

            {action !== "HOLD" && investments.length > 0 && asset && (
              <>
                <label className="mt-4 block">
                  <span className="text-xs font-semibold text-slate-300">Ativo desta região</span>
                  <select
                    value={asset.id}
                    onChange={(changeEvent) => {
                      const nextAsset = investments.find(
                        (item) => item.id === changeEvent.target.value,
                      );
                      setSelectedId(changeEvent.target.value);
                      setEntryMode(
                        nextAsset && isUnitAsset(nextAsset)
                          ? "quantity"
                          : "amount",
                      );
                    }}
                    className="mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-[#081321] px-3 text-sm text-white"
                  >
                    {investments.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.code} · {item.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="mt-4 rounded-2xl border border-white/10 bg-black/10 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{asset.code} · {asset.name}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        Preço oficial: {formatCurrencyFromCents(officialPriceCents)}
                      </p>
                      <p className={`mt-1 text-[10px] font-semibold ${visualChangePercent >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                        Variação demonstrativa: {visualChangePercent >= 0 ? "+" : ""}{visualChangePercent.toFixed(2).replace(".", ",")}%
                      </p>
                    </div>
                    <p className="text-xs font-semibold text-slate-300">
                      Saldo: {formatCurrencyFromCents(availableCents)}
                    </p>
                  </div>
                  <QuoteChart prices={chartPrices} />
                  <p className="text-[10px] leading-4 text-slate-400">
                    Gráfico demonstrativo. A ordem sempre usa a cotação oficial da carteira.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {(["quantity", "amount"] as const)
                      .filter((mode) => mode === "amount" || canChooseQuantity)
                      .map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          aria-pressed={entryMode === mode}
                          onClick={() => setEntryMode(mode)}
                          className={`min-h-10 rounded-lg border text-xs font-semibold ${
                            entryMode === mode
                              ? "border-violet-300/40 bg-violet-300/[0.1] text-violet-100"
                              : "border-white/10 text-slate-400"
                          }`}
                        >
                          {mode === "quantity" ? "Por quantidade" : "Por valor (R$)"}
                        </button>
                      ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="number"
                      min="0"
                      step={entryMode === "amount" ? "0.01" : asset.subcategory === "Criptomoedas" ? "0.0001" : "1"}
                      inputMode="decimal"
                      value={entryValue}
                      onChange={(changeEvent) => setEntryValue(changeEvent.target.value)}
                      aria-label={entryMode === "amount" ? "Valor da ordem em reais" : "Quantidade da ordem"}
                      className="min-h-11 min-w-0 flex-1 rounded-xl border border-white/10 bg-[#081321] px-3 text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={addToCart}
                      className="min-h-11 shrink-0 rounded-xl bg-violet-300 px-4 text-sm font-bold text-[#07111f]"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>

                <section className="mt-4 rounded-2xl border border-white/10 bg-black/10 p-4">
                  <h3 className="text-sm font-bold text-white">Itens do carrinho</h3>
                  {cart.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-400">Adicione um ou mais ativos para montar a ordem.</p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {cart.map((line, index) => {
                        const lineAsset = investments.find((item) => item.id === line.investmentId);
                        const lineQuote = snapshot?.assets.find((item) => item.investmentId === line.investmentId);
                        const total =
                          line.amountCents ??
                          Math.round((line.quantity ?? 0) * (lineQuote?.simulatedPriceCents ?? 0));
                        const unitOrder = line.amountCents === undefined;
                        const currentValue = unitOrder ? line.quantity ?? 0 : (line.amountCents ?? 0) / 100;
                        return (
                          <li key={`${line.investmentId}-${index}`} className="grid grid-cols-[minmax(0,1fr)_92px_auto] items-center gap-2 rounded-xl border border-white/10 p-2">
                            <span className="min-w-0">
                              <span className="block truncate text-xs font-semibold text-white">{lineAsset?.code}</span>
                              <span className="block text-[10px] text-slate-400">{formatCurrencyFromCents(total)}</span>
                            </span>
                            <input
                              aria-label={`Quantidade ou valor de ${lineAsset?.code}`}
                              type="number"
                              min="0"
                              step={unitOrder ? lineAsset?.subcategory === "Criptomoedas" ? "0.0001" : "1" : "0.01"}
                              value={currentValue}
                              onChange={(changeEvent) => updateOrder(index, changeEvent.target.value)}
                              className="min-h-10 w-full rounded-lg border border-white/10 bg-[#081321] px-2 text-xs text-white"
                            />
                            <button
                              type="button"
                              onClick={() => setCart((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                              className="min-h-10 rounded-lg border border-white/10 px-2 text-xs text-slate-300 hover:border-rose-300/30"
                            >
                              Remover
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-xs">
                    <p className="text-slate-400">
                      {action === "BUY" ? "Total da compra" : "Total da venda"}
                      <strong className="mt-1 block text-sm text-white">{formatCurrencyFromCents(cartTotalCents)}</strong>
                    </p>
                    <p className="text-slate-400">
                      {action === "BUY" ? "Saldo após a ordem" : action === "SELL" ? "Saldo estimado após venda" : "Saldo atual"}
                      <strong className={`mt-1 block text-sm ${remainingCents < 0 ? "text-rose-300" : "text-white"}`}>
                        {formatCurrencyFromCents(remainingCents)}
                      </strong>
                    </p>
                  </div>
                </section>
              </>
            )}

            {action === "HOLD" && (
              <p className="mt-4 rounded-xl border border-sky-300/20 bg-sky-300/[0.05] p-4 text-sm leading-5 text-slate-300">
                Registrar “Manter” preserva as posições. A rodada avança apenas depois da confirmação.
              </p>
            )}
            {requiresJustification && (
              <p className="mt-3 text-xs leading-5 text-slate-400">
                Justificativa educacional: {justification.trim() || "Preencha a justificativa na missão antes de confirmar."}
              </p>
            )}
            {error && <p role="alert" className="mt-3 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] p-3 text-sm text-rose-200">{error}</p>}
            <footer className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={confirm}
                disabled={
                  submitting ||
                  !simulation ||
                  action === "BUY" && remainingCents < 0 ||
                  action !== "HOLD" && cart.length === 0
                }
                className="min-h-11 flex-1 rounded-xl bg-emerald-400 px-4 text-sm font-bold text-[#07111f] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Confirmando..." : action === "HOLD" ? "Confirmar e avançar" : "Confirmar ordem"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setCart([]);
                  setError("");
                }}
                className="min-h-11 rounded-xl border border-white/15 px-4 text-sm font-semibold text-slate-300"
              >
                Cancelar
              </button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
