import {
  INVESTMENT_MACRO_CATEGORIES,
  INVESTMENT_PROFILE_RULES,
  type InvestmentProfile,
} from "./investment-categories";
import { REQUIRED_TOTAL } from "./market-mission";
import type { Investment } from "../types/investment";

export interface PortfolioAssetAllocation {
  investment: Investment;
  amountCents: number;
  minimumCents: number;
  maximumCents: number;
  percentage: number;
  missing: boolean;
  belowMinimum: boolean;
  aboveMaximum: boolean;
}

export interface PortfolioAllocationSummary {
  initialCapitalCents: number;
  investedCents: number;
  cashCents: number;
  investedPercentage: number;
  cashPercentage: number;
  complete: boolean;
  assets: PortfolioAssetAllocation[];
  categories: Array<{
    id: Investment["macroCategory"];
    name: string;
    amountCents: number;
    percentage: number;
  }>;
  hasMissingAllocations: boolean;
  hasMinimumErrors: boolean;
  hasConcentrationErrors: boolean;
  hasInsufficientCapital: boolean;
}

export function parseCurrencyToCents(value: string): number {
  const cleaned = value.trim().replace(/R\$\s*/i, "");
  if (!cleaned) return 0;
  const normalized = cleaned.includes(",")
    ? cleaned.replace(/\./g, "").replace(",", ".")
    : /^\d{1,3}(?:\.\d{3})+$/.test(cleaned)
      ? cleaned.replace(/\./g, "")
      : cleaned;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed > 0
    ? Math.round(parsed * 100)
    : 0;
}

export function getInitialCapitalCents(
  capitalChoice: string,
  customCapital: string,
): number {
  const value =
    capitalChoice === "outro" ? Number(customCapital) : Number(capitalChoice);
  return Number.isFinite(value) && value > 0 ? Math.round(value * 100) : 0;
}

export function getMinimumInvestmentCents(investment: Investment): number {
  const minimum = investment.details
    .flatMap((section) => section.fields)
    .find((field) => field.label === "Valor mínimo");
  return minimum ? parseCurrencyToCents(minimum.value) : 0;
}

export function calculatePortfolioAllocation(
  investments: Investment[],
  allocations: Record<string, string>,
  initialCapitalCents: number,
  profile: InvestmentProfile,
): PortfolioAllocationSummary {
  const maxPercent =
    INVESTMENT_PROFILE_RULES[profile].maxAssetConcentrationPercent;
  const maximumCents = Math.floor((initialCapitalCents * maxPercent) / 100);
  const assets = investments.map((investment) => {
    const amountCents = parseCurrencyToCents(
      allocations[investment.id] ?? "",
    );
    const minimumCents = getMinimumInvestmentCents(investment);
    return {
      investment,
      amountCents,
      minimumCents,
      maximumCents,
      percentage:
        initialCapitalCents > 0
          ? (amountCents / initialCapitalCents) * 100
          : 0,
      missing: amountCents === 0,
      belowMinimum: amountCents > 0 && amountCents < minimumCents,
      aboveMaximum: amountCents > maximumCents,
    };
  });
  const investedCents = assets.reduce(
    (total, asset) => total + asset.amountCents,
    0,
  );
  const cashCents = initialCapitalCents - investedCents;
  const categories = INVESTMENT_MACRO_CATEGORIES.map((category) => {
    const amountCents = assets
      .filter((asset) => asset.investment.macroCategory === category.id)
      .reduce((total, asset) => total + asset.amountCents, 0);
    return {
      id: category.id,
      name: category.name,
      amountCents,
      percentage:
        initialCapitalCents > 0
          ? (amountCents / initialCapitalCents) * 100
          : 0,
    };
  });
  const hasMissingAllocations = assets.some((asset) => asset.missing);
  const hasMinimumErrors = assets.some((asset) => asset.belowMinimum);
  const hasConcentrationErrors = assets.some((asset) => asset.aboveMaximum);
  const hasInsufficientCapital = cashCents < 0;

  return {
    initialCapitalCents,
    investedCents,
    cashCents: Math.max(cashCents, 0),
    investedPercentage:
      initialCapitalCents > 0
        ? (investedCents / initialCapitalCents) * 100
        : 0,
    cashPercentage:
      initialCapitalCents > 0
        ? (Math.max(cashCents, 0) / initialCapitalCents) * 100
        : 0,
    complete:
      investments.length === REQUIRED_TOTAL &&
      initialCapitalCents > 0 &&
      !hasMissingAllocations &&
      !hasMinimumErrors &&
      !hasConcentrationErrors &&
      !hasInsufficientCapital,
    assets,
    categories,
    hasMissingAllocations,
    hasMinimumErrors,
    hasConcentrationErrors,
    hasInsufficientCapital,
  };
}

export function getAllocationInputError(
  value: string,
  investment: Investment,
  investments: Investment[],
  allocations: Record<string, string>,
  initialCapitalCents: number,
  profile: InvestmentProfile,
): "concentration" | "insufficient-capital" | null {
  const amountCents = parseCurrencyToCents(value);
  if (amountCents === 0) return null;

  const maxPercent =
    INVESTMENT_PROFILE_RULES[profile].maxAssetConcentrationPercent;
  const maximumCents = Math.floor((initialCapitalCents * maxPercent) / 100);
  if (amountCents > maximumCents) return "concentration";

  const investedWithoutCurrentCents = investments.reduce(
    (total, item) =>
      total +
      (item.id === investment.id
        ? 0
        : parseCurrencyToCents(allocations[item.id] ?? "")),
    0,
  );
  if (investedWithoutCurrentCents + amountCents > initialCapitalCents) {
    return "insufficient-capital";
  }
  return null;
}

export function formatCurrencyFromCents(valueCents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 2,
  }).format(valueCents / 100);
}

export function formatPercentage(value: number): string {
  return `${value.toLocaleString("pt-BR", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0,
  })}%`;
}
