import type { InvestorDecision, TradeRecord } from "../types/decision";
import type { Investment } from "../types/investment";
import type { MarketEvent } from "../types/event";
import type { SimulationState, SimulatedAsset } from "./simulationEngine";
import { INVESTMENT_MACRO_CATEGORIES } from "./investment-categories";

export interface TradeOrder {
  investmentId: string;
  quantity?: number;
  amountCents?: number;
}

export interface TradingResult {
  state: SimulationState;
  error: string | null;
}

function round(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.round(value));
}

function isUnitAsset(investment: Investment): boolean {
  return ["Ações", "FIIs", "ETFs", "BDRs", "Criptomoedas"].includes(
    investment.subcategory,
  );
}

export function executeTradingDecision(
  state: SimulationState,
  investments: Investment[],
  type: "BUY" | "SELL" | "HOLD" | "REBALANCE",
  buys: TradeOrder[],
  sells: TradeOrder[],
  justification: string,
  event: MarketEvent | null,
  profileMaximumPercent: number,
): TradingResult {
  if (justification.trim().length < 20) {
    return { state, error: "Escreva uma justificativa com pelo menos 20 caracteres." };
  }

  const latest = state.history[state.history.length - 1];
  let cashCents = latest.cashCents;
  let remainingAvailableIncomeCents = latest.availableIncomeCents ?? 0;
  let availableForPurchaseCents =
    cashCents + remainingAvailableIncomeCents;
  const assets: SimulatedAsset[] = latest.assets.map((asset) => ({ ...asset }));
  const trades: TradeRecord[] = [];

  if (type === "HOLD") {
    // HOLD does not change positions or cash.
  } else {
    for (const order of sells) {
      const investment = investments.find((item) => item.id === order.investmentId);
      const asset = assets.find((item) => item.investmentId === order.investmentId);
      if (!investment || !asset) {
        return { state, error: "Ativo não encontrado." };
      }
      const priceCents = Math.max(asset.simulatedPriceCents, 1);
      let sellValueCents = 0;
      let quantity = 0;

      if (isUnitAsset(investment)) {
        quantity = investment.subcategory === "Criptomoedas"
          ? Math.max(0, order.quantity ?? 0)
          : Math.floor(Math.max(0, order.quantity ?? 0));
        if (quantity > asset.units + 0.000001) {
          return { state, error: "Não é possível vender mais unidades que a posição atual." };
        }
        sellValueCents = round(quantity * priceCents);
        asset.units = Math.max(0, asset.units - quantity);
      } else {
        sellValueCents = round(order.amountCents ?? 0);
        if (sellValueCents > asset.valueCents) {
          return { state, error: "Não é possível vender mais do que a posição atual." };
        }
      }

      if (sellValueCents <= 0) continue;
      asset.valueCents = round(
        isUnitAsset(investment)
          ? asset.valueCents - sellValueCents
          : asset.valueCents - sellValueCents,
      );
      asset.withdrawalsCents =
        (asset.withdrawalsCents ?? 0) + sellValueCents;
      cashCents += sellValueCents;
      availableForPurchaseCents = cashCents;
      trades.push({
        type: "SELL",
        investmentId: investment.id,
        code: investment.code,
        name: investment.name,
        quantity,
        priceCents,
        valueCents: sellValueCents,
        averageCostCents: asset.averageCostCents,
        cashAfterCents: cashCents,
      });
    }

    for (const order of buys) {
      const investment = investments.find((item) => item.id === order.investmentId);
      const asset = assets.find((item) => item.investmentId === order.investmentId);
      if (!investment || !asset) {
        return { state, error: "Ativo não encontrado." };
      }
      const priceCents = Math.max(asset.simulatedPriceCents, 1);
      let buyValueCents = 0;
      let quantity = 0;

      if (isUnitAsset(investment)) {
        quantity = investment.subcategory === "Criptomoedas"
          ? Math.max(0, order.quantity ?? 0)
          : Math.floor(Math.max(0, order.quantity ?? 0));
        buyValueCents = round(quantity * priceCents);
      } else {
        buyValueCents = round(order.amountCents ?? 0);
      }
      if (buyValueCents <= 0) continue;
      if (buyValueCents > availableForPurchaseCents) {
        return { state, error: "A compra ultrapassa o caixa disponível." };
      }

      const maximumCents = Math.floor(
        (state.initialCapitalCents * profileMaximumPercent) / 100,
      );
      if (asset.valueCents + buyValueCents > maximumCents) {
        return { state, error: "Limite de concentração atingido neste investimento." };
      }

      const previousCost =
        isUnitAsset(investment) && asset.units > 0
          ? asset.averageCostCents * asset.units
          : 0;
      const nextUnits =
        isUnitAsset(investment)
          ? asset.units + quantity
          : asset.units;
      asset.valueCents = round(asset.valueCents + buyValueCents);
      asset.additionalContributionsCents =
        (asset.additionalContributionsCents ?? 0) + buyValueCents;
      asset.costBasisCents =
        (asset.costBasisCents ?? 0) + buyValueCents;
      if (isUnitAsset(investment) && nextUnits > 0) {
        asset.averageCostCents = round(
          (previousCost + buyValueCents) / nextUnits,
        );
        asset.units = nextUnits;
      }
      availableForPurchaseCents -= buyValueCents;
      const usedIncomeCents = Math.min(
        remainingAvailableIncomeCents,
        buyValueCents,
      );
      remainingAvailableIncomeCents -= usedIncomeCents;
      cashCents -= buyValueCents - usedIncomeCents;
      trades.push({
        type: "BUY",
        investmentId: investment.id,
        code: investment.code,
        name: investment.name,
        quantity,
        priceCents,
        valueCents: buyValueCents,
        averageCostCents: asset.averageCostCents,
        cashAfterCents: cashCents,
      });
    }
  }

  if (type === "BUY" && !trades.some((trade) => trade.type === "BUY")) {
    return { state, error: "Informe uma quantidade ou valor maior que zero para comprar." };
  }
  if (type === "SELL" && !trades.some((trade) => trade.type === "SELL")) {
    return { state, error: "Informe uma quantidade ou valor maior que zero para vender." };
  }
  if (
    type === "REBALANCE" &&
    (!trades.some((trade) => trade.type === "BUY") ||
      !trades.some((trade) => trade.type === "SELL"))
  ) {
    return {
      state,
      error: "Para rebalancear, informe uma venda e uma compra válidas.",
    };
  }

  const investedValueCents = assets.reduce(
    (total, asset) => total + asset.valueCents,
    0,
  );
  const categories = INVESTMENT_MACRO_CATEGORIES.map((category) => {
    const valueCents = assets
      .filter((asset) =>
        investments.some(
          (investment) =>
            investment.id === asset.investmentId &&
            investment.macroCategory === category.id,
        ),
      )
      .reduce((total, asset) => total + asset.valueCents, 0);
    return {
      id: category.id,
      name: category.name,
      valueCents,
      changePercent: latest.categories.find((item) => item.id === category.id)
        ? ((valueCents -
            (latest.categories.find((item) => item.id === category.id)?.valueCents ?? 0)) /
            Math.max(
              1,
              latest.categories.find((item) => item.id === category.id)?.valueCents ?? 0,
            )) *
          100
        : 0,
    };
  });
  const portfolioValueCents =
    investedValueCents +
    round(cashCents) +
    round(remainingAvailableIncomeCents);
  const latestSnapshot = latest;
  const snapshot = {
    ...latestSnapshot,
    cashCents: round(cashCents),
    availableIncomeCents: round(remainingAvailableIncomeCents),
    investedValueCents,
    portfolioValueCents,
    assets,
    categories,
  };
  const lockedPeriod = latest.periodIndex;
  const decision: InvestorDecision = {
    id: `${state.seed}-${latest.periodIndex}-${type}-${trades.length}`,
    periodIndex: latest.periodIndex,
    periodLabel: latest.periodLabel,
    eventId: event?.id,
    eventTitle: event?.title,
    event: event ?? undefined,
    type,
    justification: justification.trim(),
    portfolioValueCents,
    cashCents: round(cashCents),
    trades,
  };

  return {
    state: {
      ...state,
      history: [...state.history.slice(0, -1), snapshot],
      investorDecisions: [...(state.investorDecisions ?? []), decision],
      transactionLockedPeriodIndex: lockedPeriod,
      pendingEvent: null,
    },
    error: null,
  };
}
