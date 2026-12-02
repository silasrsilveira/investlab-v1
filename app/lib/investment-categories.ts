export const INVESTMENT_SUBCATEGORIES = {
  treasuryDirect: "Tesouro Direto",
  cdb: "CDB",
  lciAndLca: "LCI e LCA",
  savings: "Poupança",
  privateCredit: "Crédito Privado",
  stocks: "Ações",
  realEstateFunds: "FIIs",
  etfs: "ETFs",
  bdrs: "BDRs",
  investmentFunds: "Fundos de Investimento",
  privatePension: "Previdência Privada",
  cryptocurrencies: "Criptomoedas",
  realEstate: "Imóveis",
} as const;

export type InvestmentSubcategory =
  (typeof INVESTMENT_SUBCATEGORIES)[keyof typeof INVESTMENT_SUBCATEGORIES];

export const PRIVATE_CREDIT_INSTRUMENTS = [
  "LC",
  "LF",
  "CRI",
  "CRA",
  "Debêntures",
] as const;

export const INVESTMENT_MACRO_CATEGORIES = [
  {
    id: "fixedIncome",
    name: "Renda Fixa",
    description:
      "Investimentos que possuem regras de remuneração, prazo e liquidez definidas no momento da aplicação.",
    subcategories: [
      INVESTMENT_SUBCATEGORIES.treasuryDirect,
      INVESTMENT_SUBCATEGORIES.cdb,
      INVESTMENT_SUBCATEGORIES.lciAndLca,
      INVESTMENT_SUBCATEGORIES.savings,
      INVESTMENT_SUBCATEGORIES.privateCredit,
    ],
  },
  {
    id: "variableIncome",
    name: "Renda Variável",
    description:
      "Investimentos cujo valor e resultados podem oscilar de acordo com o mercado.",
    subcategories: [
      INVESTMENT_SUBCATEGORIES.stocks,
      INVESTMENT_SUBCATEGORIES.realEstateFunds,
      INVESTMENT_SUBCATEGORIES.etfs,
      INVESTMENT_SUBCATEGORIES.bdrs,
    ],
  },
  {
    id: "fundsAndAlternatives",
    name: "Fundos e Alternativos",
    description:
      "Produtos coletivos, previdenciários e ativos alternativos com características próprias.",
    subcategories: [
      INVESTMENT_SUBCATEGORIES.investmentFunds,
      INVESTMENT_SUBCATEGORIES.privatePension,
      INVESTMENT_SUBCATEGORIES.cryptocurrencies,
      INVESTMENT_SUBCATEGORIES.realEstate,
    ],
  },
] as const;

export type InvestmentMacroCategoryId =
  (typeof INVESTMENT_MACRO_CATEGORIES)[number]["id"];

export type InvestmentProfile = "conservador" | "moderado" | "arrojado";

export const INVESTMENT_PROFILE_RULES: Record<
  InvestmentProfile,
  {
    allocation: Record<InvestmentMacroCategoryId, number>;
    blockedSubcategories: readonly InvestmentSubcategory[];
    minimumDistinctSubcategories: Partial<
      Record<InvestmentMacroCategoryId, number>
    >;
    mandatorySubcategorySelections: readonly {
      label: string;
      subcategories: readonly InvestmentSubcategory[];
      minimum: number;
    }[];
    requiresLiquidFixedIncome: boolean;
    cryptocurrencyLimitPercent: number | null;
    maxAssetConcentrationPercent: number;
  }
> = {
  conservador: {
    allocation: {
      fixedIncome: 9,
      variableIncome: 0,
      fundsAndAlternatives: 3,
    },
    blockedSubcategories: [
      INVESTMENT_SUBCATEGORIES.stocks,
      INVESTMENT_SUBCATEGORIES.realEstateFunds,
      INVESTMENT_SUBCATEGORIES.etfs,
      INVESTMENT_SUBCATEGORIES.bdrs,
      INVESTMENT_SUBCATEGORIES.cryptocurrencies,
    ],
    minimumDistinctSubcategories: {},
    mandatorySubcategorySelections: [
      {
        label: "Pelo menos 1 opção de Tesouro Direto",
        subcategories: [INVESTMENT_SUBCATEGORIES.treasuryDirect],
        minimum: 1,
      },
      {
        label: "Pelo menos 1 CDB",
        subcategories: [INVESTMENT_SUBCATEGORIES.cdb],
        minimum: 1,
      },
      {
        label: "Pelo menos 1 entre LCI ou LCA",
        subcategories: [INVESTMENT_SUBCATEGORIES.lciAndLca],
        minimum: 1,
      },
    ],
    requiresLiquidFixedIncome: false,
    cryptocurrencyLimitPercent: null,
    maxAssetConcentrationPercent: 20,
  },
  moderado: {
    allocation: {
      fixedIncome: 6,
      variableIncome: 4,
      fundsAndAlternatives: 2,
    },
    blockedSubcategories: [],
    minimumDistinctSubcategories: {
      fixedIncome: 2,
      variableIncome: 2,
    },
    mandatorySubcategorySelections: [],
    requiresLiquidFixedIncome: false,
    cryptocurrencyLimitPercent: 5,
    maxAssetConcentrationPercent: 20,
  },
  arrojado: {
    allocation: {
      fixedIncome: 4,
      variableIncome: 6,
      fundsAndAlternatives: 2,
    },
    blockedSubcategories: [],
    minimumDistinctSubcategories: {
      variableIncome: 2,
    },
    mandatorySubcategorySelections: [],
    requiresLiquidFixedIncome: true,
    cryptocurrencyLimitPercent: 10,
    maxAssetConcentrationPercent: 25,
  },
};

export const MAX_ALLOCATION_PER_ASSET_PERCENT = 25;

export function isInvestmentProfile(
  profile: string,
): profile is InvestmentProfile {
  return profile === "conservador" || profile === "moderado" || profile === "arrojado";
}
