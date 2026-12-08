import { INVESTMENTS } from "../data/investments";
import type { Investment } from "../types/investment";
import type { MarketEvent } from "../types/event";
import {
  INVESTMENT_PROFILE_RULES,
  isInvestmentProfile,
} from "./investment-categories";
import type { SimulationState } from "./simulationEngine";
import {
  executeTradingDecision,
  type TradeOrder,
} from "./tradingEngine";

export type RpgTradeAction = "BUY" | "SELL" | "HOLD";

export type RpgBasketOrder = TradeOrder;

function usesUnits(investment: Investment) {
  return ["Ações", "FIIs", "ETFs", "BDRs", "Criptomoedas"].includes(
    investment.subcategory,
  );
}

export function executeRpgBasket({
  simulation,
  investments,
  action,
  orders,
  profile,
  justification,
  requiresJustification,
  event,
}: {
  simulation: SimulationState;
  investments: readonly Investment[];
  action: RpgTradeAction;
  orders: readonly RpgBasketOrder[];
  profile: string;
  justification: string;
  requiresJustification: boolean;
  event: MarketEvent | null;
}) {
  if (requiresJustification && justification.trim().length < 20) {
    return {
      state: simulation,
      error: "Escreva uma justificativa com pelo menos 20 caracteres.",
    };
  }
  if (action !== "HOLD" && orders.length === 0) {
    return {
      state: simulation,
      error: "Adicione ao carrinho ao menos um ativo.",
    };
  }

  const groupedOrders = new Map<string, RpgBasketOrder>();
  for (const order of orders) {
    const investment = investments.find((item) => item.id === order.investmentId);
    if (!investment) {
      return { state: simulation, error: "Ativo fora do catálogo desta região." };
    }
    const amountOrder = order.amountCents !== undefined;
    if (usesUnits(investment) === amountOrder) {
      return {
        state: simulation,
        error: usesUnits(investment)
          ? "Este ativo exige quantidade de unidades."
          : "Este ativo exige uma ordem por valor.",
      };
    }
    const amount = amountOrder ? order.amountCents : order.quantity;
    if (
      amount === undefined ||
      (amountOrder && !Number.isSafeInteger(amount)) ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      (!amountOrder &&
        !Number.isSafeInteger(amount) &&
        investment.subcategory !== "Criptomoedas")
    ) {
      return { state: simulation, error: "Revise as quantidades do carrinho." };
    }
    const existing = groupedOrders.get(order.investmentId);
    if (!existing) {
      groupedOrders.set(order.investmentId, { ...order });
    } else if (existing.amountCents !== undefined && order.amountCents !== undefined) {
      existing.amountCents += order.amountCents;
    } else if (existing.quantity !== undefined && order.quantity !== undefined) {
      existing.quantity += order.quantity;
    } else {
      return { state: simulation, error: "Use o mesmo tipo de ordem para cada ativo." };
    }
  }

  for (const order of groupedOrders.values()) {
    const investment = investments.find((item) => item.id === order.investmentId)!;
    if (order.amountCents !== undefined) {
      if (!Number.isSafeInteger(order.amountCents) || order.amountCents <= 0) {
        return { state: simulation, error: "Revise os valores do carrinho." };
      }
    } else if (
      order.quantity === undefined ||
      !Number.isFinite(order.quantity) ||
      order.quantity <= 0 ||
      (investment.subcategory !== "Criptomoedas" &&
        !Number.isSafeInteger(order.quantity)) ||
      (investment.subcategory === "Criptomoedas" &&
        Math.abs(order.quantity * 10_000 - Math.round(order.quantity * 10_000)) >
          0.000001)
    ) {
      return { state: simulation, error: "Revise as quantidades do carrinho." };
    }
  }

  const latest = simulation.history.at(-1);
  if (!latest) return { state: simulation, error: "Carteira não inicializada." };
  for (const order of groupedOrders.values()) {
    const asset = latest.assets.find(
      (item) => item.investmentId === order.investmentId,
    );
    if (!asset || asset.simulatedPriceCents <= 0) {
      return { state: simulation, error: "Cotação oficial indisponível." };
    }
    if (action === "SELL") {
      const investment = investments.find(
        (item) => item.id === order.investmentId,
      )!;
      const sellable = ["Ações", "FIIs", "ETFs", "BDRs", "Criptomoedas"].includes(
        investment.subcategory,
      )
        ? asset.units
        : asset.valueCents;
      const requested = order.amountCents ?? order.quantity ?? 0;
      if (requested > sellable + 0.000001) {
        return {
          state: simulation,
          error: "A quantidade solicitada supera a posição disponível.",
        };
      }
    }
  }

  const maximum = isInvestmentProfile(profile)
    ? INVESTMENT_PROFILE_RULES[profile].maxAssetConcentrationPercent
    : 20;
  const result = executeTradingDecision(
    simulation,
    [...INVESTMENTS],
    action,
    action === "BUY" ? [...groupedOrders.values()] : [],
    action === "SELL" ? [...groupedOrders.values()] : [],
    requiresJustification
      ? justification
      : "Decisão registrada sem justificativa textual exigida neste exercício.",
    event,
    maximum,
  );
  if (result.error) return result;

  const decisions = result.state.investorDecisions ?? [];
  const lastDecision = decisions.at(-1);
  const existingIds = new Set(
    (simulation.investorDecisions ?? []).map((decision) => decision.id),
  );
  const uniqueDecisionId = lastDecision?.id;
  if (lastDecision && uniqueDecisionId && existingIds.has(uniqueDecisionId)) {
    let suffix = 2;
    let candidate = `${uniqueDecisionId}-${suffix}`;
    while (existingIds.has(candidate)) {
      suffix += 1;
      candidate = `${uniqueDecisionId}-${suffix}`;
    }
    decisions[decisions.length - 1] = { ...lastDecision, id: candidate };
  }

  return {
    state: {
      ...result.state,
      investorDecisions: decisions,
      lastEvent: event,
      confirmedEvent: event,
    },
    error: null,
  };
}
