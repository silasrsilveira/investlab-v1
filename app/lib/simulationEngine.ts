import {
  INVESTMENT_MACRO_CATEGORIES,
  type InvestmentMacroCategoryId,
} from "./investment-categories";
import type { Investment } from "../types/investment";
import type { MarketEvent } from "../types/event";
import type { InvestorDecision } from "../types/decision";

export const SIMULATION_PERIODS = [
  { index: 0, label: "Dia 0", yearsFromStart: 0 },
  { index: 1, label: "3 meses", yearsFromStart: 0.25 },
  { index: 2, label: "6 meses", yearsFromStart: 0.5 },
  { index: 3, label: "1 ano", yearsFromStart: 1 },
  { index: 4, label: "3 anos", yearsFromStart: 3 },
  { index: 5, label: "5 anos", yearsFromStart: 5 },
  { index: 6, label: "10 anos", yearsFromStart: 10 },
] as const;

export interface EconomicScenario {
  interestRate: number;
  inflation: number;
  economicGrowth: number;
  marketSentiment: number;
  realEstateActivity: number;
}

export interface InvestmentCharacteristics {
  debtRatio: number;
  revenueGrowth: number;
  vacancy: number;
  dividendYield: number;
  fixedIncomeType: "post-fixed" | "pre-fixed" | "inflation-linked" | "other";
  volatility: number;
}

export interface SimulatedAsset {
  investmentId: string;
  valueCents: number;
  cumulativeIncomeCents: number;
  cumulativeDividendCents: number;
  units: number;
  averageCostCents: number;
  simulatedPriceCents: number;
  costBasisCents: number;
  additionalContributionsCents: number;
  reinvestedIncomeCents: number;
  withdrawalsCents: number;
  marketState: "ACTIVE" | "STRESSED" | "DISTRESSED" | "DEFAULTED" | "RECOVERING" | "BANKRUPT" | "LIQUIDATED";
}

export interface AssetPeriodResult {
  investmentId: string;
  previousValueCents: number;
  currentValueCents: number;
  valueChangeCents: number;
  incomeCents: number;
  dividendCents: number;
  scenarioImpactCents: number;
  contributionCents: number;
  returnPercent: number;
}

export interface SimulationCategoryValue {
  id: InvestmentMacroCategoryId;
  name: string;
  valueCents: number;
  changePercent: number;
}

export interface SimulationSnapshot {
  periodIndex: number;
  periodLabel: string;
  portfolioValueCents: number;
  investedValueCents: number;
  cashCents: number;
  availableIncomeCents: number;
  incomeReceivedCents: number;
  dividendReceivedCents: number;
  cumulativeIncomeCents: number;
  cumulativeDividendCents: number;
  variationCents: number;
  variationPercent: number;
  assets: SimulatedAsset[];
  categories: SimulationCategoryValue[];
  periodResults: AssetPeriodResult[];
  incomeOrigins: IncomeOrigin[];
}

export interface SimulationState {
  seed: string;
  reinvestDividend: boolean;
  currentPeriodIndex: number;
  initialCapitalCents: number;
  initialAllocationsCents: Record<string, number>;
  history: SimulationSnapshot[];
  decisions: ReinvestmentDecision[];
  investorDecisions: InvestorDecision[];
  pendingEvent: MarketEvent | null;
  confirmedEvent: MarketEvent | null;
  transactionLockedPeriodIndex: number | null;
  lastEvent: MarketEvent | null;
}

export interface IncomeOrigin {
  investmentId: string;
  investmentName: string;
  investmentCode: string;
  type: "Dividendos" | "Rendimentos" | "Juros" | "Aluguéis";
  amountCents: number;
  periodLabel: string;
}

export interface ReinvestmentDestination {
  investmentId: string;
  amountCents: number;
  units: number;
  priceCents: number;
}

export interface ReinvestmentDecision {
  periodIndex: number;
  periodLabel: string;
  type: "Manter em caixa" | "Reinvestir integralmente" | "Reinvestir parcialmente";
  availableCents: number;
  reinvestedCents: number;
  sentToCashCents: number;
  destinations: ReinvestmentDestination[];
}

export interface SimulationAdvanceResult {
  state: SimulationState;
  snapshot: SimulationSnapshot;
  scenario: EconomicScenario;
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: string): () => number {
  let state = hashString(seed) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function roundNonNegative(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.round(value));
}

function getDetailValue(investment: Investment, label: string): string {
  return (
    investment.details
      .flatMap((section) => section.fields)
      .find((field) => field.label === label)?.value ?? ""
  );
}

function parseFirstNumber(value: string): number {
  const match = value.match(/-?\d+(?:[.,]\d+)?/);
  if (!match) return 0;
  const result = Number(match[0].replace(",", "."));
  return Number.isFinite(result) ? result : 0;
}

export function deriveInvestmentCharacteristics(
  investment: Investment,
): InvestmentCharacteristics {
  const debtRatio = parseFirstNumber(
    getDetailValue(investment, "Dívida líquida / EBITDA"),
  );
  const revenueGrowth = parseFirstNumber(
    getDetailValue(investment, "Crescimento da receita"),
  );
  const vacancy = Math.max(
    parseFirstNumber(getDetailValue(investment, "Vacância física")),
    parseFirstNumber(getDetailValue(investment, "Vacância financeira")),
  );
  const dividendYield = parseFirstNumber(
    getDetailValue(investment, "Dividend Yield"),
  );
  const fixedIncomeDescription = [
    getDetailValue(investment, "Rentabilidade"),
    getDetailValue(investment, "Indexador"),
  ]
    .join(" ")
    .toLocaleLowerCase("pt-BR");

  let fixedIncomeType: InvestmentCharacteristics["fixedIncomeType"] = "other";
  if (fixedIncomeDescription.includes("ipca")) {
    fixedIncomeType = "inflation-linked";
  } else if (
    fixedIncomeDescription.includes("cdi") ||
    fixedIncomeDescription.includes("pós")
  ) {
    fixedIncomeType = "post-fixed";
  } else if (
    fixedIncomeDescription.includes("prefixado") ||
    fixedIncomeDescription.includes("pré")
  ) {
    fixedIncomeType = "pre-fixed";
  }

  const internal = investment.internalCharacteristics;
  const volatility = internal?.volatility
    ? internal.volatility * 100
    : Math.max(0, parseFirstNumber(getDetailValue(investment, "Volatilidade")));

  return {
    debtRatio,
    revenueGrowth,
    vacancy,
    dividendYield,
    fixedIncomeType,
    volatility,
  };
}

export function createSimulationSeed(
  participantName: string,
  initialCapitalCents: number,
  investments: Investment[],
  allocationsCents: Record<string, number>,
): string {
  const portfolioSignature = investments
    .map(
      (investment) =>
        `${investment.id}:${allocationsCents[investment.id] ?? 0}`,
    )
    .sort()
    .join("|");
  return `investlab-${hashString(
    `${participantName.trim().toLocaleLowerCase("pt-BR")}|${initialCapitalCents}|${portfolioSignature}`,
  ).toString(36)}`;
}

export function createEconomicScenario(
  seed: string,
  periodIndex: number,
): EconomicScenario {
  const random = seededRandom(`${seed}|scenario|${periodIndex}`);
  const shockRoll =
    (hashString(`${seed}|phase-shock|${periodIndex}`) % 1000) / 1000;
  const scenario: EconomicScenario = {
    interestRate: clamp(7 + random() * 5 + (random() - 0.5) * 2, 4, 15),
    inflation: clamp(2.5 + random() * 3.5 + (random() - 0.5), 1, 9),
    economicGrowth: clamp(-2 + random() * 5 + (random() - 0.5) * 2, -6, 7),
    marketSentiment: clamp((random() - 0.5) * 1.6, -1, 1),
    realEstateActivity: clamp((random() - 0.5) * 1.2, -1, 1),
  };
  if (shockRoll < 0.12) {
    scenario.economicGrowth = clamp(scenario.economicGrowth - 3.5, -6, 7);
    scenario.marketSentiment = clamp(scenario.marketSentiment - 0.65, -1, 1);
  } else if (shockRoll < 0.22) {
    scenario.economicGrowth = clamp(scenario.economicGrowth - 1.8, -6, 7);
    scenario.marketSentiment = clamp(scenario.marketSentiment - 0.35, -1, 1);
  }
  return scenario;
}

function getPriceReturnRate(
  investment: Investment,
  characteristics: InvestmentCharacteristics,
  scenario: EconomicScenario,
  randomComponent: number,
): number {
  const macro = investment.macroCategory;
  if (macro === "fixedIncome") {
    const type = characteristics.fixedIncomeType;
    if (type === "post-fixed") {
      return -(scenario.interestRate - 8) * 0.002;
    }
    if (type === "pre-fixed") {
      return -(scenario.interestRate - 8) * 0.012;
    }
    if (type === "inflation-linked") {
      return -(scenario.interestRate - 8) * 0.004;
    }
    return 0;
  }

  if (investment.subcategory === "Ações") {
    const debtSensitivity = Math.min(characteristics.debtRatio, 6) * 0.0015;
    return (
      scenario.economicGrowth * 0.012 +
      scenario.marketSentiment * 0.055 +
      characteristics.revenueGrowth * 0.002 -
      scenario.interestRate * debtSensitivity +
      randomComponent
    );
  }

  if (investment.subcategory === "FIIs") {
    return (
      scenario.realEstateActivity * 0.045 -
      characteristics.vacancy * 0.0015 -
      (scenario.interestRate - 7) * 0.004 +
      scenario.marketSentiment * 0.02 +
      randomComponent
    );
  }

  if (investment.subcategory === "ETFs" || investment.subcategory === "BDRs") {
    return (
      scenario.economicGrowth * 0.01 +
      scenario.marketSentiment * 0.045 -
      (scenario.interestRate - 7) * 0.003 +
      randomComponent
    );
  }

  if (investment.subcategory === "Criptomoedas") {
    return (
      scenario.marketSentiment * 0.12 +
      scenario.economicGrowth * 0.012 +
      randomComponent * 3.2
    );
  }

  if (investment.subcategory === "Imóveis") {
    return (
      scenario.realEstateActivity * 0.025 -
      (scenario.interestRate - 7) * 0.002 +
      randomComponent * 0.45
    );
  }

  if (investment.subcategory === "Previdência Privada") {
    return (
      scenario.economicGrowth * 0.003 +
      scenario.marketSentiment * 0.012 +
      randomComponent * 0.35
    );
  }

  return (
    scenario.economicGrowth * 0.005 +
    scenario.marketSentiment * 0.018 +
    randomComponent * 0.5
  );
}

function getIncomeRate(
  investment: Investment,
  characteristics: InvestmentCharacteristics,
  scenario: EconomicScenario,
): number {
  if (investment.subcategory === "Ações") {
    return clamp(characteristics.dividendYield / 100, 0, 0.12);
  }
  if (investment.subcategory === "FIIs") {
    return clamp(characteristics.dividendYield / 100, 0, 0.16);
  }
  if (investment.macroCategory === "fixedIncome") {
    if (characteristics.fixedIncomeType === "post-fixed") {
      return clamp(scenario.interestRate / 100, 0.04, 0.12);
    }
    if (characteristics.fixedIncomeType === "inflation-linked") {
      return (scenario.inflation + 3.5) * 0.01;
    }
    if (characteristics.fixedIncomeType === "pre-fixed") return 0.085;
    if (investment.subcategory === "Poupança") {
      return clamp(Math.max(0.025, scenario.interestRate * 0.006), 0.025, 0.07);
    }
    return 0.045;
  }
  if (investment.subcategory === "Imóveis") return 0.045;
  if (investment.subcategory === "Previdência Privada") return 0.015;
  if (investment.macroCategory === "fundsAndAlternatives") return 0.02;
  return 0;
}

function createInitialSnapshot(
  investments: Investment[],
  allocationsCents: Record<string, number>,
  initialCapitalCents: number,
): SimulationSnapshot {
  const assets: SimulatedAsset[] = investments.map((investment) => ({
    investmentId: investment.id,
    valueCents: roundNonNegative(allocationsCents[investment.id] ?? 0),
    cumulativeIncomeCents: 0,
    cumulativeDividendCents: 0,
    units:
      ["Ações", "FIIs", "ETFs", "BDRs", "Criptomoedas"].includes(
        investment.subcategory,
      )
        ? investment.subcategory === "Criptomoedas"
          ? Number(
              (
                roundNonNegative(allocationsCents[investment.id] ?? 0) /
                100 /
                investment.price
              ).toFixed(4),
            )
          : Math.floor(
              (roundNonNegative(allocationsCents[investment.id] ?? 0) /
                100 /
                investment.price),
            )
        : 0,
    averageCostCents: roundNonNegative(
      investment.subcategory === "Criptomoedas" ||
        ["Ações", "FIIs", "ETFs", "BDRs"].includes(investment.subcategory)
        ? investment.price * 100
        : allocationsCents[investment.id] ?? 0,
    ),
    simulatedPriceCents: roundNonNegative(investment.price * 100),
    costBasisCents: roundNonNegative(allocationsCents[investment.id] ?? 0),
    additionalContributionsCents: 0,
    reinvestedIncomeCents: 0,
    withdrawalsCents: 0,
    marketState: "ACTIVE",
  }));
  const investedValueCents = assets.reduce(
    (total, asset) => total + asset.valueCents,
    0,
  );
  const cashCents = Math.max(initialCapitalCents - investedValueCents, 0);
  return {
    periodIndex: 0,
    periodLabel: SIMULATION_PERIODS[0].label,
    portfolioValueCents: investedValueCents + cashCents,
    investedValueCents,
    cashCents,
    availableIncomeCents: 0,
    incomeReceivedCents: 0,
    dividendReceivedCents: 0,
    cumulativeIncomeCents: 0,
    cumulativeDividendCents: 0,
    variationCents: 0,
    variationPercent: 0,
    assets,
    categories: INVESTMENT_MACRO_CATEGORIES.map((category) => ({
      id: category.id,
      name: category.name,
      valueCents: assets
        .filter((asset) =>
          investments.some(
            (investment) =>
              investment.id === asset.investmentId &&
              investment.macroCategory === category.id,
          ),
        )
        .reduce((total, asset) => total + asset.valueCents, 0),
      changePercent: 0,
    })),
    periodResults: [],
    incomeOrigins: [],
  };
}

export function createInitialSimulationState(
  seed: string,
  investments: Investment[],
  allocationsCents: Record<string, number>,
  initialCapitalCents: number,
  reinvestDividend = false,
): SimulationState {
  const safeInitialCapital = roundNonNegative(initialCapitalCents);
  const initialAllocationsCents = Object.fromEntries(
    investments.map((investment) => [
      investment.id,
      roundNonNegative(allocationsCents[investment.id] ?? 0),
    ]),
  );
  return {
    seed,
    reinvestDividend,
    currentPeriodIndex: 0,
    initialCapitalCents: safeInitialCapital,
    initialAllocationsCents,
    history: [
      createInitialSnapshot(
        investments,
        initialAllocationsCents,
        safeInitialCapital,
      ),
    ],
    decisions: [],
    investorDecisions: [],
    pendingEvent: null,
    confirmedEvent: null,
    transactionLockedPeriodIndex: null,
    lastEvent: null,
  };
}

export function getPortfolioInvestments(
  state: SimulationState | null,
  catalog: Investment[],
  fallbackIds: readonly string[] = [],
): Investment[] {
  const portfolioIds = new Set(
    Object.entries(state?.initialAllocationsCents ?? {})
      .filter(([, amountCents]) => amountCents > 0)
      .map(([investmentId]) => investmentId),
  );
  for (const decision of state?.investorDecisions ?? []) {
    for (const trade of decision.trades) {
      portfolioIds.add(trade.investmentId);
    }
  }
  if (portfolioIds.size === 0) {
    fallbackIds.forEach((investmentId) => portfolioIds.add(investmentId));
  }
  return catalog.filter((investment) => portfolioIds.has(investment.id));
}

export function simulateInvestmentPeriod(
  investment: Investment,
  appliedValueCents: number,
  periodYears: number,
  scenario: EconomicScenario,
  characteristics: InvestmentCharacteristics,
  seed: string,
): Omit<AssetPeriodResult, "previousValueCents" | "investmentId"> & {
  currentValueCents: number;
  incomeCents: number;
  dividendCents: number;
} {
  const safeAppliedValue = roundNonNegative(appliedValueCents);
  if (safeAppliedValue === 0 || periodYears <= 0) {
    return {
      currentValueCents: safeAppliedValue,
      valueChangeCents: 0,
      incomeCents: 0,
      dividendCents: 0,
      scenarioImpactCents: 0,
      contributionCents: 0,
      returnPercent: 0,
    };
  }

  const random = seededRandom(`${seed}|asset|${investment.id}`);
  const randomComponent =
    (random() - 0.5) *
    Math.min(
      0.1,
      Math.max(0.012, characteristics.volatility / 100) * 0.16,
    );
  const annualizedPriceReturn = getPriceReturnRate(
    investment,
    characteristics,
    scenario,
    randomComponent,
  );
  const boundedAnnualReturn =
    investment.subcategory === "Criptomoedas"
      ? clamp(annualizedPriceReturn, -0.65, 1.2)
      : investment.subcategory === "Ações" ||
          investment.subcategory === "FIIs" ||
          investment.subcategory === "ETFs" ||
          investment.subcategory === "BDRs"
        ? clamp(annualizedPriceReturn, -0.55, 0.8)
        : investment.subcategory === "Imóveis"
          ? clamp(annualizedPriceReturn, -0.25, 0.25)
          : clamp(annualizedPriceReturn, -0.12, 0.18);
  const periodPriceReturn = clamp(
    Math.pow(1 + boundedAnnualReturn, periodYears) - 1,
    -0.9,
    2.5,
  );
  const priceChangeCents = roundNonNegative(
    safeAppliedValue * (1 + periodPriceReturn),
  ) - safeAppliedValue;
  const incomeRate = getIncomeRate(investment, characteristics, scenario);
  const boundedIncomeRate = clamp(incomeRate, 0, 0.16);
  const periodIncomeRate =
    Math.pow(1 + boundedIncomeRate, periodYears) - 1;
  const incomeCents = roundNonNegative(
    safeAppliedValue * periodIncomeRate,
  );
  const dividendCents = roundNonNegative(
    investment.subcategory === "Ações" ||
      investment.subcategory === "FIIs" ||
      investment.subcategory === "Imóveis"
      ? incomeCents
      : 0,
  );
  const currentValueCents = roundNonNegative(
    safeAppliedValue + priceChangeCents,
  );
  const contributionCents =
    currentValueCents - safeAppliedValue;
  const scenarioImpactCents = roundNonNegative(
    Math.abs(
      safeAppliedValue *
        (annualizedPriceReturn - randomComponent) *
        periodYears,
    ),
  ) * Math.sign(annualizedPriceReturn - randomComponent);

  return {
    currentValueCents,
    valueChangeCents: priceChangeCents,
    incomeCents,
    dividendCents,
    scenarioImpactCents,
    contributionCents,
    returnPercent:
      safeAppliedValue > 0
        ? (contributionCents / safeAppliedValue) * 100
        : 0,
  };
}

function getAssetMarketState(
  investment: Investment | undefined,
  previousState: "ACTIVE" | "STRESSED" | "DISTRESSED" | "DEFAULTED" | "RECOVERING" | "BANKRUPT" | "LIQUIDATED",
  seed: string,
  periodIndex: number,
  scenario: EconomicScenario,
): "ACTIVE" | "STRESSED" | "DISTRESSED" | "DEFAULTED" | "RECOVERING" | "BANKRUPT" | "LIQUIDATED" {
  if (!investment) return previousState;
  const random = (hashString(`${seed}|state|${investment.id}|${periodIndex}`) % 1000) / 1000;
  const characteristics = deriveInvestmentCharacteristics(investment);
  const isStock = investment.subcategory === "Ações";
  const isPrivateCredit =
    investment.instrumentType === "LC" ||
    investment.instrumentType === "LF" ||
    investment.instrumentType === "CRI" ||
    investment.instrumentType === "CRA" ||
    investment.instrumentType === "Debêntures";
  const isFii = investment.subcategory === "FIIs";
  const adverse =
    scenario.economicGrowth < -1.5 ||
    scenario.interestRate > 10 ||
    scenario.marketSentiment < -0.25 ||
    scenario.realEstateActivity < -0.25;

  if (isStock) {
    if (previousState === "BANKRUPT") return "BANKRUPT";
    if (previousState === "DISTRESSED") {
      if (random < 0.28 && scenario.economicGrowth >= -0.5) return "RECOVERING";
      if (random < 0.015 + characteristics.debtRatio * 0.012) return "BANKRUPT";
      return "DISTRESSED";
    }
    if (previousState === "STRESSED") {
      if (random < 0.20 && scenario.economicGrowth >= 0) return "RECOVERING";
      if (random < 0.035 + characteristics.debtRatio * 0.018 + (adverse ? 0.10 : 0)) return "DISTRESSED";
      return "STRESSED";
    }
    if (previousState === "RECOVERING") {
      if (random < 0.20 && scenario.economicGrowth >= 0) return "ACTIVE";
      if (random < 0.18 && adverse) return "STRESSED";
      return "RECOVERING";
    }
    if (previousState === "ACTIVE") {
      const distressChance =
        Math.max(0, characteristics.debtRatio - 1.5) * 0.018 +
        Math.max(0, -characteristics.revenueGrowth) * 0.008 +
        (adverse ? 0.025 : 0);
      if (random < distressChance) return "STRESSED";
    }
  }

  if (isPrivateCredit) {
    if (previousState === "DEFAULTED" || previousState === "LIQUIDATED") {
      if (random < 0.45 && previousState === "DEFAULTED") return "RECOVERING";
      return previousState;
    }
    if (previousState === "DISTRESSED") {
      if (random < 0.12 + (scenario.economicGrowth >= 0 ? 0.12 : 0)) return "RECOVERING";
      if (random < 0.12 + (adverse ? 0.16 : 0.04)) return "DEFAULTED";
      return "DISTRESSED";
    }
    if (previousState === "STRESSED") {
      if (random < 0.18 && !adverse) return "ACTIVE";
      if (random < 0.10 + (adverse ? 0.12 : 0)) return "DISTRESSED";
      return "STRESSED";
    }
    if (previousState === "RECOVERING") {
      return random < 0.18 ? "ACTIVE" : "RECOVERING";
    }
    if (previousState === "ACTIVE") {
      const internal = investment.internalCharacteristics;
      const defaultChance =
        (internal?.creditRiskSensitivity ?? 0.25) *
        (internal?.distressProbability ?? 0.08) *
        (adverse ? 0.22 : 0.015);
      if (random < defaultChance) return "STRESSED";
    }
  }

  if (isFii) {
    if (previousState === "LIQUIDATED") return "LIQUIDATED";
    if (previousState === "DISTRESSED") {
      if (random < 0.24 && scenario.realEstateActivity >= 0) return "RECOVERING";
      if (random < 0.025 && scenario.realEstateActivity < -0.5) return "LIQUIDATED";
      return "DISTRESSED";
    }
    if (previousState === "STRESSED") {
      if (random < 0.20 && scenario.realEstateActivity >= 0) return "ACTIVE";
      if (random < 0.08 + (adverse ? 0.10 : 0)) return "DISTRESSED";
      return "STRESSED";
    }
    if (previousState === "RECOVERING") {
      return random < 0.25 ? "ACTIVE" : "RECOVERING";
    }
    if (previousState === "ACTIVE" && adverse && random < 0.08) return "STRESSED";
  }

  return "ACTIVE";
}

export function advanceSimulation(
  state: SimulationState,
  investments: Investment[],
): SimulationAdvanceResult {
  const nextPeriodIndex = Math.min(
    state.currentPeriodIndex + 1,
    SIMULATION_PERIODS.length - 1,
  );
  if (nextPeriodIndex === state.currentPeriodIndex) {
    const latest = state.history[state.history.length - 1];
    return {
      state,
      snapshot: latest,
      scenario: createEconomicScenario(state.seed, nextPeriodIndex),
    };
  }

  const previous = state.history[state.history.length - 1];
  const scenario = { ...createEconomicScenario(state.seed, nextPeriodIndex) };
  if (state.lastEvent?.id === "juros-em-alta") {
    scenario.interestRate = clamp(scenario.interestRate + 1.5, 4, 15);
  } else if (state.lastEvent?.id === "choque-juros") {
    scenario.interestRate = clamp(scenario.interestRate + 3, 4, 15);
    scenario.marketSentiment = clamp(scenario.marketSentiment - 0.35, -1, 1);
  } else if (state.lastEvent?.id === "recessao") {
    scenario.economicGrowth = clamp(scenario.economicGrowth - 2.5, -6, 7);
  } else if (state.lastEvent?.id === "recessao-forte") {
    scenario.economicGrowth = clamp(scenario.economicGrowth - 4, -6, 7);
    scenario.interestRate = clamp(scenario.interestRate + 1, 4, 15);
  } else if (state.lastEvent?.id === "expansao") {
    scenario.economicGrowth = clamp(scenario.economicGrowth + 2.5, -6, 7);
  } else if (state.lastEvent?.id === "inflacao") {
    scenario.inflation = clamp(scenario.inflation + 2.5, 1, 9);
  } else if (state.lastEvent?.id === "euforia") {
    scenario.marketSentiment = clamp(scenario.marketSentiment + 0.8, -1, 1);
  } else if (state.lastEvent?.id === "correcao") {
    scenario.marketSentiment = clamp(scenario.marketSentiment - 0.8, -1, 1);
  } else if (state.lastEvent?.id === "credito") {
    scenario.interestRate = clamp(scenario.interestRate + 1, 4, 15);
  } else if (state.lastEvent?.id === "crise-imobiliaria") {
    scenario.realEstateActivity = clamp(scenario.realEstateActivity - 0.8, -1, 1);
  } else if (state.lastEvent?.id === "recuperacao-imobiliaria") {
    scenario.realEstateActivity = clamp(scenario.realEstateActivity + 0.8, -1, 1);
  }
  const periodYears =
    SIMULATION_PERIODS[nextPeriodIndex].yearsFromStart -
    SIMULATION_PERIODS[state.currentPeriodIndex].yearsFromStart;
  let periodIncomeCents = 0;
  let periodDividendCents = 0;

  const results = investments.map((investment): AssetPeriodResult => {
    const previousAsset = previous.assets.find(
      (asset) => asset.investmentId === investment.id,
    );
    const previousValueCents = roundNonNegative(
      previousAsset?.valueCents ?? state.initialAllocationsCents[investment.id] ?? 0,
    );
    const result = simulateInvestmentPeriod(
      investment,
      previousValueCents,
      periodYears,
      scenario,
      deriveInvestmentCharacteristics(investment),
      `${state.seed}|period|${nextPeriodIndex}`,
    );
    periodIncomeCents += result.incomeCents;
    periodDividendCents += result.dividendCents;
    return {
      investmentId: investment.id,
      previousValueCents,
      ...result,
    };
  });

  const assets: SimulatedAsset[] = results.map((result) => {
    const previousAsset = previous.assets.find(
      (asset) => asset.investmentId === result.investmentId,
    );
    const investment = investments.find(
      (item) => item.id === result.investmentId,
    );
    const currentUnits =
      previousAsset?.units ??
      (investment?.subcategory === "Criptomoedas"
        ? Number(
            (
              roundNonNegative(result.previousValueCents) /
              100 /
              (investment.price || 1)
            ).toFixed(4),
          )
        : 0);
    const isUnitAsset =
      investment &&
      ["Ações", "FIIs", "ETFs", "BDRs", "Criptomoedas"].includes(
        investment.subcategory,
      );
    const simulatedPriceCents =
      previousAsset?.simulatedPriceCents ??
      roundNonNegative((investment?.price ?? 0) * 100);
    const quoteReturnPercent =
      isUnitAsset && result.previousValueCents === 0
        ? simulateInvestmentPeriod(
            investment,
            simulatedPriceCents,
            periodYears,
            scenario,
            deriveInvestmentCharacteristics(investment),
            `${state.seed}|period|${nextPeriodIndex}`,
          ).returnPercent
        : result.returnPercent;
    const nextSimulatedPriceCents = isUnitAsset
      ? roundNonNegative(
          simulatedPriceCents * (1 + quoteReturnPercent / 100),
        )
      : simulatedPriceCents;
    const marketState =
      result.previousValueCents > 0
        ? getAssetMarketState(
            investment,
            previousAsset?.marketState ?? "ACTIVE",
            state.seed,
            nextPeriodIndex,
            scenario,
          )
        : (previousAsset?.marketState ?? "ACTIVE");
    const seededStateFactor =
      (hashString(`${state.seed}|loss|${result.investmentId}|${nextPeriodIndex}`) % 1000) /
      1000;
    let finalValueCents = roundNonNegative(result.currentValueCents);
    if (marketState === "BANKRUPT" && investment?.subcategory === "Ações") {
      finalValueCents = roundNonNegative(
        result.previousValueCents * (0.02 + seededStateFactor * 0.18),
      );
    } else if (marketState === "DEFAULTED") {
      finalValueCents = roundNonNegative(
        result.previousValueCents * (0.30 + seededStateFactor * 0.50),
      );
    } else if (marketState === "LIQUIDATED") {
      finalValueCents = roundNonNegative(
        result.previousValueCents * (0.05 + seededStateFactor * 0.25),
      );
    }
    return {
      investmentId: result.investmentId,
      valueCents: finalValueCents,
      cumulativeIncomeCents:
        (previousAsset?.cumulativeIncomeCents ?? 0) + result.incomeCents,
      cumulativeDividendCents:
        (previousAsset?.cumulativeDividendCents ?? 0) + result.dividendCents,
      units: currentUnits,
      averageCostCents:
        previousAsset?.averageCostCents ??
        simulatedPriceCents,
      simulatedPriceCents: Math.max(1, nextSimulatedPriceCents),
      costBasisCents:
        previousAsset?.costBasisCents ??
        roundNonNegative(state.initialAllocationsCents[result.investmentId] ?? 0),
      additionalContributionsCents:
        previousAsset?.additionalContributionsCents ?? 0,
      reinvestedIncomeCents:
        previousAsset?.reinvestedIncomeCents ?? 0,
      withdrawalsCents:
        previousAsset?.withdrawalsCents ?? 0,
      marketState,
    };
  });
  const investedValueCents = assets.reduce(
    (total, asset) => total + asset.valueCents,
    0,
  );
  const cashCents = roundNonNegative(
    previous.cashCents,
  );
  const availableIncomeCents = roundNonNegative(
    (previous.availableIncomeCents ?? 0) + periodIncomeCents,
  );
  const portfolioValueCents =
    investedValueCents + cashCents + availableIncomeCents;
  const variationCents = portfolioValueCents - previous.portfolioValueCents;
  const categories = INVESTMENT_MACRO_CATEGORIES.map((category) => {
    const categoryAssets = assets.filter((asset) =>
      investments.some(
        (investment) =>
          investment.id === asset.investmentId &&
          investment.macroCategory === category.id,
      ),
    );
    const valueCents = categoryAssets.reduce(
      (total, asset) => total + asset.valueCents,
      0,
    );
    const previousValueCents = previous.categories.find(
      (item) => item.id === category.id,
    )?.valueCents ?? 0;
    return {
      id: category.id,
      name: category.name,
      valueCents,
      changePercent:
        previousValueCents > 0
          ? ((valueCents - previousValueCents) / previousValueCents) * 100
          : 0,
    };
  });
  const snapshot: SimulationSnapshot = {
    periodIndex: nextPeriodIndex,
    periodLabel: SIMULATION_PERIODS[nextPeriodIndex].label,
    portfolioValueCents,
    investedValueCents,
    cashCents,
    availableIncomeCents,
    incomeReceivedCents: periodIncomeCents,
    dividendReceivedCents: periodDividendCents,
    cumulativeIncomeCents: previous.cumulativeIncomeCents + periodIncomeCents,
    cumulativeDividendCents:
      previous.cumulativeDividendCents + periodDividendCents,
    variationCents,
    variationPercent:
      previous.portfolioValueCents > 0
        ? (variationCents / previous.portfolioValueCents) * 100
        : 0,
    assets,
    categories,
    periodResults: results,
    incomeOrigins: [
      ...(previous.incomeOrigins ?? []),
      ...results
        .filter((result) => result.incomeCents > 0)
        .flatMap((result) => {
        const investment = investments.find(
          (item) => item.id === result.investmentId,
        );
        if (!investment) return [];
        const type: IncomeOrigin["type"] =
          investment.subcategory === "Ações"
            ? "Dividendos"
            : investment.subcategory === "FIIs"
              ? "Rendimentos"
              : investment.subcategory === "Imóveis"
                ? "Aluguéis"
                : "Juros";
        return [{
          investmentId: investment.id,
          investmentName: investment.name,
          investmentCode: investment.code,
          type,
          amountCents: result.incomeCents,
          periodLabel: SIMULATION_PERIODS[nextPeriodIndex].label,
        }];
        }),
    ],
  };
  const nextState: SimulationState = {
    ...state,
    currentPeriodIndex: nextPeriodIndex,
    history: [...state.history, snapshot],
  };

  return { state: nextState, snapshot, scenario };
}

export function getLargestPeriodContributions(
  snapshot: SimulationSnapshot,
  investments: Investment[],
): {
  positive: { investment: Investment; valueCents: number } | null;
  negative: { investment: Investment; valueCents: number } | null;
} {
  const contributions = snapshot.periodResults.flatMap((result) => {
    const investment = investments.find(
      (item) => item.id === result.investmentId,
    );
    return investment
      ? [{ investment, valueCents: result.contributionCents }]
      : [];
  });
  return {
    positive:
      contributions
        .filter((item) => item.valueCents > 0)
        .sort((left, right) => right.valueCents - left.valueCents)[0] ?? null,
    negative:
      contributions
        .filter((item) => item.valueCents < 0)
        .sort((left, right) => left.valueCents - right.valueCents)[0] ?? null,
  };
}

export function getCategoryNames(): Record<InvestmentMacroCategoryId, string> {
  return Object.fromEntries(
    INVESTMENT_MACRO_CATEGORIES.map(({ id, name }) => [id, name]),
  ) as Record<InvestmentMacroCategoryId, string>;
}

export interface ReinvestmentInput {
  mode: "cash" | "full" | "partial";
  partialReinvestCents?: number;
  destinations: Array<{
    investmentId: string;
    amountCents: number;
  }>;
  profileMaximumPercent: number;
  investments: Investment[];
}

export interface ReinvestmentResult {
  state: SimulationState;
  error: string | null;
}

export function applyReinvestment(
  state: SimulationState,
  input: ReinvestmentInput,
): ReinvestmentResult {
  const latest = state.history[state.history.length - 1];
  const availableCents = latest.availableIncomeCents ?? 0;
  if (availableCents <= 0) {
    return { state, error: "Não há rendimentos disponíveis." };
  }

  const reinvestedCents =
    input.mode === "cash"
      ? 0
      : input.mode === "full"
        ? availableCents
        : Math.max(0, Math.round(input.partialReinvestCents ?? 0));

  if (reinvestedCents < 0 || reinvestedCents > availableCents) {
    return {
      state,
      error: "Os valores destinados ultrapassam os rendimentos disponíveis.",
    };
  }

  const destinationTotal = input.destinations.reduce(
    (total, destination) => total + Math.max(0, destination.amountCents),
    0,
  );
  if (destinationTotal !== reinvestedCents && reinvestedCents > 0) {
    return {
      state,
      error: "Os destinos escolhidos devem totalizar o valor reinvestido.",
    };
  }

  const maximumPerAssetCents = Math.floor(
    (state.initialCapitalCents * input.profileMaximumPercent) / 100,
  );
  const assets = latest.assets.map((asset) => {
    return { ...asset, valueCents: asset.valueCents };
  });

  const destinations: ReinvestmentDestination[] = [];
  for (const destinationInput of input.destinations) {
    if (destinationInput.amountCents <= 0) continue;
    const investment = input.investments.find(
      (item) => item.id === destinationInput.investmentId,
    );
    if (!investment) {
      return { state, error: "Investimento de destino não encontrado." };
    }
    const asset = assets.find((item) => item.investmentId === investment.id);
    const nextValueCents =
      (asset?.valueCents ?? 0) + destinationInput.amountCents;
    if (nextValueCents > maximumPerAssetCents) {
      return {
        state,
        error: "Limite de concentração atingido neste investimento.",
      };
    }

    const minimumCents = getMinimumInvestmentCentsForReinvestment(investment);
    if (
      destinationInput.amountCents > 0 &&
      destinationInput.amountCents < minimumCents
    ) {
      return {
        state,
        error: `A aplicação adicional mínima é ${minimumCents / 100} reais.`,
      };
    }

    const unitSubcategories = [
      "Ações",
      "FIIs",
      "ETFs",
      "BDRs",
      "Criptomoedas",
    ];
    const priceCents =
      investment.subcategory === "Criptomoedas" ||
      investment.subcategory === "Ações" ||
      investment.subcategory === "FIIs" ||
      investment.subcategory === "ETFs" ||
      investment.subcategory === "BDRs"
        ? Math.round(investment.price * 100)
        : 0;
    const isIntegerUnits = unitSubcategories.includes(investment.subcategory);
    const units =
      priceCents > 0
        ? isIntegerUnits
          ? investment.subcategory === "Criptomoedas"
            ? Number((destinationInput.amountCents / priceCents).toFixed(4))
            : Math.floor(destinationInput.amountCents / priceCents)
          : 0
        : 0;
    const usedCents =
      units > 0 && priceCents > 0 ? units * priceCents : destinationInput.amountCents;
    const remainingCents = destinationInput.amountCents - usedCents;
    if (remainingCents < 0) {
      return { state, error: "Saldo insuficiente para a compra." };
    }

    if (asset) {
      asset.valueCents = (asset.valueCents ?? 0) + usedCents;
      asset.additionalContributionsCents =
        (asset.additionalContributionsCents ?? 0) + usedCents;
      asset.reinvestedIncomeCents =
        (asset.reinvestedIncomeCents ?? 0) + usedCents;
      asset.costBasisCents =
        (asset.costBasisCents ?? 0) + usedCents;
    }
    destinations.push({
      investmentId: investment.id,
      amountCents: usedCents,
      units,
      priceCents,
    });
    void remainingCents;
  }

  const finalReinvestedCents = destinations.reduce(
    (total, destination) => total + destination.amountCents,
    0,
  );
  const finalSentToCashCents =
    availableCents - finalReinvestedCents;
  const newCashCents = roundNonNegative(
    latest.cashCents + finalSentToCashCents,
  );
  const investedValueCents = assets.reduce(
    (total, asset) => total + asset.valueCents,
    0,
  );
  const reinvestmentCategories = INVESTMENT_MACRO_CATEGORIES.map((category) => {
    const valueCents = assets
      .filter((asset) =>
        input.investments.some(
          (investment) =>
            investment.id === asset.investmentId &&
            investment.macroCategory === category.id,
        ),
      )
      .reduce((total, asset) => total + asset.valueCents, 0);
    const previousValueCents =
      latest.categories.find((item) => item.id === category.id)?.valueCents ?? 0;
    return {
      id: category.id,
      name: category.name,
      valueCents,
      changePercent:
        previousValueCents > 0
          ? ((valueCents - previousValueCents) / previousValueCents) * 100
          : 0,
    };
  });
  const snapshot: SimulationSnapshot = {
    ...latest,
    cashCents: newCashCents,
    availableIncomeCents: 0,
    investedValueCents,
    portfolioValueCents: investedValueCents + newCashCents,
    assets,
    categories: reinvestmentCategories,
    incomeOrigins: [],
  };
  const decision: ReinvestmentDecision = {
    periodIndex: latest.periodIndex,
    periodLabel: latest.periodLabel,
    type:
      input.mode === "cash"
        ? "Manter em caixa"
        : input.mode === "full"
          ? "Reinvestir integralmente"
          : "Reinvestir parcialmente",
    availableCents,
    reinvestedCents: finalReinvestedCents,
    sentToCashCents: finalSentToCashCents,
    destinations,
  };
  return {
    state: {
      ...state,
      history: [...state.history.slice(0, -1), snapshot],
      decisions: [...(state.decisions ?? []), decision],
    },
    error: null,
  };
}

function getMinimumInvestmentCentsForReinvestment(investment: Investment): number {
  const minimum = investment.details
    .flatMap((section) => section.fields)
    .find((field) => field.label === "Valor mínimo");
  if (!minimum) return 0;
  const match = minimum.value.match(/-?\d+(?:[.,]\d+)?/);
  if (!match) return 0;
  return Math.round(Number(match[0].replace(",", ".")) * 100);
}
