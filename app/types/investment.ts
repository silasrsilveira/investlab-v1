import type {
  InvestmentMacroCategoryId,
  InvestmentProfile,
  InvestmentSubcategory,
} from "../lib/investment-categories";

export interface InvestmentMetric {
  label: string;
  value: string;
}

export interface InvestmentDetailsSection {
  title: string;
  fields: InvestmentMetric[];
}

export interface MissionRequirement {
  label: string;
  selected: number;
  required: number;
  fulfilled: boolean;
}

export interface MissionCategoryProgress {
  id: InvestmentMacroCategoryId;
  name: string;
  selected: number;
  required: number;
  remaining: number;
  excess: number;
  complete: boolean;
  blocked: boolean;
}

export interface MissionValidation {
  profile: InvestmentProfile | null;
  categories: MissionCategoryProgress[];
  requirements: MissionRequirement[];
  selectedTotal: number;
  validTotal: number;
  overLimitTotal: number;
  requiredTotal: number;
  remainingTotal: number;
  complete: boolean;
}

export interface Investment {
  id: string;
  code: string;
  name: string;
  macroCategory: InvestmentMacroCategoryId;
  subcategory: InvestmentSubcategory;
  instrumentType?: string;
  price: number;
  sector?: string;
  summary: InvestmentMetric[];
  details: InvestmentDetailsSection[];
  hasLiquidity?: boolean;
  internalCharacteristics?: {
    volatility: number;
    interestRateSensitivity: number;
    inflationSensitivity: number;
    economicGrowthSensitivity: number;
    marketSentimentSensitivity: number;
    liquiditySensitivity: number;
    creditRiskSensitivity: number;
    governanceRisk: number;
    sectorRisk: number;
    incomeStability: number;
    recoveryPotential: number;
    distressProbability: number;
    valuationPressure: number;
  };
}

export function getInvestmentComparisonGroup(investment: Investment): string {
  return investment.subcategory;
}
