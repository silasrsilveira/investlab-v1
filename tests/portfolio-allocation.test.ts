import assert from "node:assert/strict";
import test from "node:test";
import { INVESTMENTS } from "../app/data/investments";
import {
  calculatePortfolioAllocation,
  getAllocationInputError,
  getInitialCapitalCents,
  getMinimumInvestmentCents,
} from "../app/lib/portfolio-allocation";
import type { Investment } from "../app/types/investment";

const selectedInvestments = [
  ...INVESTMENTS.filter(
    (investment) =>
      investment.macroCategory === "fixedIncome" &&
      investment.hasLiquidity === true,
  ).slice(0, 4),
  ...INVESTMENTS.filter(
    (investment) => investment.macroCategory === "variableIncome",
  ).slice(0, 6),
  ...INVESTMENTS.filter(
    (investment) => investment.macroCategory === "fundsAndAlternatives",
  ).slice(0, 2),
];

function allocationMap(amounts: number[]): Record<string, string> {
  return Object.fromEntries(
    selectedInvestments.map((investment, index) => [
      investment.id,
      String(amounts[index] ?? 0),
    ]),
  );
}

test("Arrojado concentration cap is based on initial capital", () => {
  const initialCapitalCents = getInitialCapitalCents("100000", "");
  const allocations = allocationMap(Array(12).fill(0));
  const asset = selectedInvestments[0];

  assert.equal(initialCapitalCents, 10_000_000);
  assert.equal(
    getAllocationInputError(
      "30000",
      asset,
      selectedInvestments,
      allocations,
      initialCapitalCents,
      "arrojado",
    ),
    "concentration",
  );
  assert.equal(
    getAllocationInputError(
      "25000",
      asset,
      selectedInvestments,
      allocations,
      initialCapitalCents,
      "arrojado",
    ),
    null,
  );
});

test("insufficient cash is rejected and unused cash remains in the portfolio", () => {
  const initialCapitalCents = getInitialCapitalCents("100000", "");
  const amounts = Array(12).fill(0);
  amounts.splice(0, 5, 20000, 20000, 20000, 20000, 15000);
  const allocations = allocationMap(amounts);

  assert.equal(
    getAllocationInputError(
      "8000",
      selectedInvestments[5],
      selectedInvestments,
      allocations,
      initialCapitalCents,
      "arrojado",
    ),
    "insufficient-capital",
  );

  const finalAmounts = [25000, 7000, ...Array(10).fill(6000)];
  const finalAllocations = allocationMap(finalAmounts);
  const summary = calculatePortfolioAllocation(
    selectedInvestments,
    finalAllocations,
    initialCapitalCents,
    "arrojado",
  );

  assert.equal(summary.investedCents, 9_200_000);
  assert.equal(summary.cashCents, 800_000);
  assert.equal(summary.cashPercentage, 8);
  assert.equal(summary.complete, true);

  const removedOneAllocation = {
    ...finalAllocations,
    [selectedInvestments[1].id]: "",
  };
  const incompleteSummary = calculatePortfolioAllocation(
    selectedInvestments,
    removedOneAllocation,
    initialCapitalCents,
    "arrojado",
  );
  assert.equal(incompleteSummary.complete, false);
  assert.equal(incompleteSummary.hasMissingAllocations, true);
});

test("fixed-income application minimums are included in allocation validation", () => {
  const fixedIncomeAsset = INVESTMENTS.find(
    (investment) =>
      investment.macroCategory === "fixedIncome" &&
      investment.subcategory !== "Poupança",
  );
  assert.ok(fixedIncomeAsset);
  const minimumCents = getMinimumInvestmentCents(fixedIncomeAsset);
  assert.ok(minimumCents > 0);

  const belowMinimum = allocationMap(Array(12).fill(0));
  belowMinimum[fixedIncomeAsset.id] = String((minimumCents - 1) / 100);
  const summary = calculatePortfolioAllocation(
    selectedInvestments,
    belowMinimum,
    getInitialCapitalCents("100000", ""),
    "arrojado",
  );
  assert.equal(summary.hasMinimumErrors, true);
});

test("the other profiles use their own concentration caps", () => {
  const initialCapitalCents = getInitialCapitalCents("100000", "");
  const allocations = allocationMap(Array(12).fill(0));
  const asset: Investment = selectedInvestments[0];

  for (const profile of ["conservador", "moderado"] as const) {
    assert.equal(
      getAllocationInputError(
        "20000",
        asset,
        selectedInvestments,
        allocations,
        initialCapitalCents,
        profile,
      ),
      null,
    );
    assert.equal(
      getAllocationInputError(
        "20000,01",
        asset,
        selectedInvestments,
        allocations,
        initialCapitalCents,
        profile,
      ),
      "concentration",
    );
  }
});
