import assert from "node:assert/strict";
import test from "node:test";
import { INVESTMENTS } from "../app/data/investments";
import { INVESTMENT_MACRO_CATEGORIES } from "../app/lib/investment-categories";
import {
  getSelectionLimitMessage,
  isInvestmentLocked,
  validateMissionSelection,
} from "../app/lib/market-mission";
import type { Investment, MissionValidation } from "../app/types/investment";

function choose(
  macroCategory: Investment["macroCategory"],
  count: number,
  predicate: (investment: Investment) => boolean = () => true,
): Investment[] {
  const investments = INVESTMENTS.filter(
    (investment) =>
      investment.macroCategory === macroCategory && predicate(investment),
  );
  assert.ok(investments.length >= count, `Insufficient ${macroCategory} fixtures`);
  return investments.slice(0, count);
}

function chooseVariableIncome(count: number): Investment[] {
  const categories = INVESTMENT_MACRO_CATEGORIES.find(
    (category) => category.id === "variableIncome",
  )!.subcategories;
  const selected: Investment[] = [];

  for (const subcategory of categories) {
    const investment = INVESTMENTS.find(
      (item) =>
        item.macroCategory === "variableIncome" &&
        item.subcategory === subcategory,
    );
    if (investment) selected.push(investment);
    if (selected.length === count) return selected;
  }

  return [
    ...selected,
    ...INVESTMENTS.filter(
      (item) =>
        item.macroCategory === "variableIncome" &&
        !selected.some((chosen) => chosen.id === item.id),
    ).slice(0, count - selected.length),
  ];
}

function arrojadoSelection(
  fixedCount = 4,
  variableCount = 6,
  alternativesCount = 2,
): Investment[] {
  const liquidFixed = choose(
    "fixedIncome",
    1,
    (investment) => investment.hasLiquidity === true,
  );
  const otherFixed = INVESTMENTS.filter(
    (investment) =>
      investment.macroCategory === "fixedIncome" &&
      investment.id !== liquidFixed[0].id,
  ).slice(0, fixedCount - 1);
  return [
    ...liquidFixed,
    ...otherFixed,
    ...chooseVariableIncome(variableCount),
    ...choose("fundsAndAlternatives", alternativesCount),
  ];
}

function assertCategory(
  validation: MissionValidation,
  id: Investment["macroCategory"],
  expectedSelected: number,
) {
  assert.equal(
    validation.categories.find((category) => category.id === id)?.selected,
    expectedSelected,
  );
}

test("Arrojado requires exact category quotas, profile rules and total", () => {
  const full = arrojadoSelection();
  const fixed = full.filter((investment) => investment.macroCategory === "fixedIncome");
  const variable = full.filter((investment) => investment.macroCategory === "variableIncome");
  const alternatives = full.filter(
    (investment) => investment.macroCategory === "fundsAndAlternatives",
  );

  const shortFixed = validateMissionSelection("arrojado", [
    ...fixed.slice(0, 3),
    ...variable,
    ...alternatives,
  ]);
  assert.equal(shortFixed.complete, false);
  assertCategory(shortFixed, "fixedIncome", 3);

  const shortVariable = validateMissionSelection("arrojado", [
    ...fixed,
    ...variable.slice(0, 5),
    ...alternatives,
  ]);
  assert.equal(shortVariable.complete, false);
  assertCategory(shortVariable, "variableIncome", 5);

  const shortAlternatives = validateMissionSelection("arrojado", [
    ...fixed,
    ...variable,
    ...alternatives.slice(0, 1),
  ]);
  assert.equal(shortAlternatives.complete, false);
  assertCategory(shortAlternatives, "fundsAndAlternatives", 1);

  const complete = validateMissionSelection("arrojado", full);
  assert.equal(complete.complete, true);
  assert.equal(complete.selectedTotal, 12);

  const removedVariable = validateMissionSelection(
    "arrojado",
    full.filter((investment) => investment.id !== variable[0].id),
  );
  assert.equal(removedVariable.complete, false);
  assert.equal(removedVariable.validTotal, 11);
  assertCategory(removedVariable, "variableIncome", 5);

  const overSelectedVariable = validateMissionSelection("arrojado", [
    ...fixed,
    ...chooseVariableIncome(8),
  ]);
  assert.equal(overSelectedVariable.complete, false);
  assert.equal(overSelectedVariable.selectedTotal, 12);
  assert.equal(overSelectedVariable.validTotal, 10);
  assertCategory(overSelectedVariable, "variableIncome", 8);
});

test("category caps block only that category and the global cap blocks all additions", () => {
  const full = arrojadoSelection();
  const fixed = full.filter((investment) => investment.macroCategory === "fixedIncome");
  const variable = full.filter((investment) => investment.macroCategory === "variableIncome");
  const alternatives = full.filter(
    (investment) => investment.macroCategory === "fundsAndAlternatives",
  );
  const extraFixed = choose("fixedIncome", 5).find(
    (investment) => !fixed.some((item) => item.id === investment.id),
  )!;
  const extraVariable = INVESTMENTS.find(
    (investment) =>
      investment.macroCategory === "variableIncome" &&
      !variable.some((item) => item.id === investment.id),
  )!;
  const extraAlternative = choose("fundsAndAlternatives", 3).find(
    (investment) => !alternatives.some((item) => item.id === investment.id),
  )!;

  assert.match(
    getSelectionLimitMessage("arrojado", fixed, extraFixed) ?? "",
    /4 de 4 investimentos de Renda Fixa/,
  );
  assert.match(
    getSelectionLimitMessage("arrojado", variable, extraVariable) ?? "",
    /6 de 6 investimentos de Renda Variável/,
  );
  assert.match(
    getSelectionLimitMessage("arrojado", alternatives, extraAlternative) ?? "",
    /2 de 2 investimentos de Fundos e Alternativos/,
  );
  assert.equal(
    getSelectionLimitMessage("arrojado", [...fixed, ...variable], extraAlternative),
    null,
  );

  const mismatchedTwelve = [...fixed, ...chooseVariableIncome(8)];
  assert.match(
    getSelectionLimitMessage("arrojado", mismatchedTwelve, extraAlternative) ?? "",
    /limite total/,
  );
});

test("Conservador and Moderado profile requirements remain enforced", () => {
  const conservativeFixed = [
    ...choose("fixedIncome", 1, (investment) =>
      investment.subcategory.includes("Tesouro"),
    ),
    ...choose("fixedIncome", 1, (investment) => investment.subcategory === "CDB"),
    ...choose("fixedIncome", 1, (investment) =>
      investment.subcategory.includes("LCI"),
    ),
    ...INVESTMENTS.filter(
      (investment) =>
        investment.macroCategory === "fixedIncome" &&
        !["Tesouro Direto", "CDB", "LCI e LCA"].includes(
          investment.subcategory,
        ),
    ).slice(0, 6),
  ];
  const conservativeSelection = [
    ...conservativeFixed,
    ...choose("fundsAndAlternatives", 3),
  ];
  const conservative = validateMissionSelection(
    "conservador",
    conservativeSelection,
  );
  assert.equal(conservative.complete, true);
  assert.equal(conservative.selectedTotal, 12);
  assertCategory(conservative, "fixedIncome", 9);
  assertCategory(conservative, "fundsAndAlternatives", 3);
  const extraConservativeFixed = choose("fixedIncome", 10).find(
    (investment) =>
      !conservativeFixed.some((selected) => selected.id === investment.id),
  )!;
  assert.match(
    getSelectionLimitMessage(
      "conservador",
      conservativeFixed,
      extraConservativeFixed,
    ) ?? "",
    /9 de 9 investimentos de Renda Fixa/,
  );
  const extraConservativeAlternative = choose("fundsAndAlternatives", 4).find(
    (investment) =>
      !conservativeSelection.some((selected) => selected.id === investment.id),
  )!;
  assert.match(
    getSelectionLimitMessage(
      "conservador",
      conservativeSelection,
      extraConservativeAlternative,
    ) ?? "",
    /3 de 3 investimentos de Fundos e Alternativos/,
  );
  const variableIncomeCandidate = choose("variableIncome", 1)[0];
  assert.equal(
    isInvestmentLocked("conservador", variableIncomeCandidate),
    true,
  );
  assert.match(
    getSelectionLimitMessage(
      "conservador",
      conservativeSelection,
      variableIncomeCandidate,
    ) ?? "",
    /0 de 0 investimentos de Renda Variável/,
  );
  assert.equal(
    conservative.categories.find(
      (category) => category.id === "variableIncome",
    )?.blocked,
    true,
  );

  const moderateSelection = [
    ...choose("fixedIncome", 3, (investment) =>
      investment.subcategory === "Tesouro Direto",
    ),
    ...choose("fixedIncome", 3, (investment) => investment.subcategory === "CDB"),
    ...chooseVariableIncome(4),
    ...choose("fundsAndAlternatives", 2),
  ];
  const moderate = validateMissionSelection("moderado", moderateSelection);
  assert.equal(moderate.complete, true);
  assert.equal(moderate.selectedTotal, 12);
  assertCategory(moderate, "fixedIncome", 6);
  assertCategory(moderate, "variableIncome", 4);
  assertCategory(moderate, "fundsAndAlternatives", 2);
  const extraModerateFixed = choose("fixedIncome", 7).find(
    (investment) =>
      !moderateSelection.some((selected) => selected.id === investment.id),
  )!;
  assert.match(
    getSelectionLimitMessage(
      "moderado",
      moderateSelection,
      extraModerateFixed,
    ) ?? "",
    /6 de 6 investimentos de Renda Fixa/,
  );
  const extraModerateVariable = chooseVariableIncome(5).find(
    (investment) =>
      !moderateSelection.some((selected) => selected.id === investment.id),
  )!;
  const extraModerateAlternative = choose("fundsAndAlternatives", 3).find(
    (investment) =>
      !moderateSelection.some((selected) => selected.id === investment.id),
  )!;
  assert.match(
    getSelectionLimitMessage(
      "moderado",
      moderateSelection,
      extraModerateVariable,
    ) ?? "",
    /4 de 4 investimentos de Renda Variável/,
  );
  assert.match(
    getSelectionLimitMessage(
      "moderado",
      moderateSelection,
      extraModerateAlternative,
    ) ?? "",
    /2 de 2 investimentos de Fundos e Alternativos/,
  );
});
