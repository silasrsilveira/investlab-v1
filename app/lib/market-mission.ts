import {
  INVESTMENT_MACRO_CATEGORIES,
  INVESTMENT_PROFILE_RULES,
  type InvestmentMacroCategoryId,
  type InvestmentProfile,
} from "./investment-categories";
import type {
  Investment,
  MissionCategoryProgress,
  MissionRequirement,
  MissionValidation,
} from "../types/investment";

export const REQUIRED_TOTAL = 12;

function countDistinctSubcategories(
  investments: Investment[],
  macroCategory: InvestmentMacroCategoryId,
): number {
  return new Set(
    investments
      .filter((investment) => investment.macroCategory === macroCategory)
      .map((investment) => investment.subcategory),
  ).size;
}

function getCategoryProgress(
  profile: InvestmentProfile | null,
  investments: Investment[],
): MissionCategoryProgress[] {
  return INVESTMENT_MACRO_CATEGORIES.map((category) => {
    const required = profile
      ? INVESTMENT_PROFILE_RULES[profile].allocation[category.id]
      : 0;
    const selected = investments.filter(
      (investment) => investment.macroCategory === category.id,
    ).length;
    const blocked = required === 0;

    return {
      id: category.id,
      name: category.name,
      selected,
      required,
      remaining: Math.max(required - selected, 0),
      excess: Math.max(selected - required, 0),
      complete: !blocked && selected === required,
      blocked,
    };
  });
}

function getProfileRequirements(
  profile: InvestmentProfile | null,
  investments: Investment[],
): MissionRequirement[] {
  if (!profile) return [];

  const rules = INVESTMENT_PROFILE_RULES[profile];

  if (profile === "conservador") {
    return rules.mandatorySubcategorySelections.map(
      ({ label, subcategories, minimum }) => {
        const selected = investments.filter((investment) =>
          subcategories.includes(investment.subcategory),
        ).length;
        return {
          label,
          selected,
          required: minimum,
          fulfilled: selected >= minimum,
        };
      },
    );
  }

  const distinctRequirements = INVESTMENT_MACRO_CATEGORIES.flatMap(
    (category) => {
      const required = rules.minimumDistinctSubcategories[category.id];
      if (required === undefined) return [];
      const selected = countDistinctSubcategories(investments, category.id);
      return [
        {
          label: `Subcategorias diferentes de ${category.name}`,
          selected,
          required,
          fulfilled: selected >= required,
        },
      ];
    },
  );

  if (!rules.requiresLiquidFixedIncome) return distinctRequirements;

  const liquidFixedIncomeCount = investments.filter(
    (investment) =>
      investment.macroCategory === "fixedIncome" && investment.hasLiquidity,
  ).length;
  return [
    ...distinctRequirements,
    {
      label: "Investimentos de Renda Fixa com liquidez",
      selected: liquidFixedIncomeCount,
      required: 1,
      fulfilled: liquidFixedIncomeCount >= 1,
    },
  ];
}

export function validateMissionSelection(
  profile: InvestmentProfile | null,
  investments: Investment[],
): MissionValidation {
  const categories = getCategoryProgress(profile, investments);
  const requirements = getProfileRequirements(profile, investments);
  const selectedTotal = investments.length;
  const categoryValidTotal = categories.reduce(
    (total, category) => total + Math.min(category.selected, category.required),
    0,
  );
  const overLimitTotal = Math.max(selectedTotal - REQUIRED_TOTAL, 0);
  const validTotal =
    overLimitTotal > 0
      ? Math.min(categoryValidTotal, REQUIRED_TOTAL - 1)
      : categoryValidTotal;
  const remainingTotal = Math.max(REQUIRED_TOTAL - validTotal, 0);
  const categoriesComplete = categories.every(
    (category) =>
      category.blocked
        ? category.selected === 0
        : category.complete,
  );
  const profileRequirementsComplete = requirements.every(
    (requirement) => requirement.fulfilled,
  );

  return {
    profile,
    categories,
    requirements,
    selectedTotal,
    validTotal,
    overLimitTotal,
    requiredTotal: REQUIRED_TOTAL,
    remainingTotal,
    complete:
      profile !== null &&
      categoriesComplete &&
      selectedTotal === REQUIRED_TOTAL &&
      validTotal === REQUIRED_TOTAL &&
      profileRequirementsComplete,
  };
}

export function getSelectionLimitMessage(
  profile: InvestmentProfile | null,
  investments: Investment[],
  candidate: Investment,
): string | null {
  if (!profile) return null;

  const category = INVESTMENT_MACRO_CATEGORIES.find(
    (item) => item.id === candidate.macroCategory,
  );
  if (!category) return null;

  const selectedInCategory = investments.filter(
    (investment) => investment.macroCategory === candidate.macroCategory,
  ).length;
  const categoryLimit =
    INVESTMENT_PROFILE_RULES[profile].allocation[candidate.macroCategory];

  if (selectedInCategory >= categoryLimit) {
    return `Você já selecionou ${selectedInCategory} de ${categoryLimit} investimentos de ${category.name} para o seu perfil.`;
  }
  if (investments.length >= REQUIRED_TOTAL) {
    return `Você já selecionou ${REQUIRED_TOTAL} investimentos, o limite total para o seu perfil.`;
  }
  return null;
}

export function isInvestmentLocked(
  profile: InvestmentProfile | null,
  investment: Investment,
): boolean {
  if (!profile) return true;
  const rules = INVESTMENT_PROFILE_RULES[profile];
  return rules.blockedSubcategories.includes(investment.subcategory);
}
