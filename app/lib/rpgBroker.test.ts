import assert from "node:assert/strict";
import test from "node:test";
import { INVESTMENTS } from "../data/investments";
import { executeRpgBasket } from "./rpgBroker";
import { createInitialSimulationState } from "./simulationEngine";

const simulation = createInitialSimulationState(
  "rpg-broker-test",
  INVESTMENTS,
  {},
  5_000_000,
);
const shares = INVESTMENTS.filter((item) => item.subcategory === "Ações").slice(0, 2);
const makeArgs = (orders: { investmentId: string; quantity: number }[]) => ({
  simulation,
  investments: shares,
  action: "BUY" as const,
  orders,
  profile: "",
  justification: "",
  requiresJustification: false,
  event: null,
});

test("RPG basket executes multiple official-price orders in one portfolio update", () => {
  const firstPrice = simulation.history[0].assets.find(
    (asset) => asset.investmentId === shares[0].id,
  )!.simulatedPriceCents;
  const secondPrice = simulation.history[0].assets.find(
    (asset) => asset.investmentId === shares[1].id,
  )!.simulatedPriceCents;
  const result = executeRpgBasket({
    ...makeArgs([
      { investmentId: shares[0].id, quantity: 2 },
      { investmentId: shares[1].id, quantity: 1 },
    ]),
  });

  assert.equal(result.error, null);
  assert.equal(
    result.state.history[0].cashCents,
    simulation.initialCapitalCents - firstPrice * 2 - secondPrice,
  );
  assert.equal(
    result.state.history[0].assets.find(
      (asset) => asset.investmentId === shares[0].id,
    )?.units,
    2,
  );
  assert.equal(result.state.investorDecisions.at(-1)?.trades.length, 2);
});

test("an invalid order makes the whole basket fail without partial changes", () => {
  const result = executeRpgBasket({
    ...makeArgs([
      { investmentId: shares[0].id, quantity: 1 },
      { investmentId: shares[1].id, quantity: 1_000_000 },
    ]),
  });

  assert.ok(result.error);
  assert.equal(result.state, simulation);
  assert.equal(simulation.investorDecisions.length, 0);
  assert.equal(simulation.history[0].cashCents, simulation.initialCapitalCents);
});

test("basket rejects assets outside the region and invalid justifications for required exercises", () => {
  const outsideRegion = INVESTMENTS.find(
    (item) => item.subcategory !== "Ações",
  )!;
  const unauthorized = executeRpgBasket({
    ...makeArgs([{ investmentId: outsideRegion.id, quantity: 1 }]),
  });
  assert.match(unauthorized.error ?? "", /fora do catálogo/);
  assert.equal(unauthorized.state, simulation);

  const missingJustification = executeRpgBasket({
    ...makeArgs([{ investmentId: shares[0].id, quantity: 1 }]),
    requiresJustification: true,
  });
  assert.match(missingJustification.error ?? "", /justificativa/);
  assert.equal(missingJustification.state, simulation);

  const mismatchedOrder = executeRpgBasket({
    ...makeArgs([]),
    orders: [{ investmentId: shares[0].id, amountCents: 50_000 }],
  });
  assert.match(mismatchedOrder.error ?? "", /quantidade/);
  assert.equal(mismatchedOrder.state, simulation);
});

test("a crisis-style hold is recorded without requiring typed justification", () => {
  const result = executeRpgBasket({
    ...makeArgs([]),
    action: "HOLD",
  });

  assert.equal(result.error, null);
  assert.equal(result.state.investorDecisions.at(-1)?.type, "HOLD");
  assert.match(
    result.state.investorDecisions.at(-1)?.justification ?? "",
    /sem justificativa textual/,
  );
});

test("value-based assets use amount orders and sales stay within the existing position", () => {
  const cdb = INVESTMENTS.find((item) => item.subcategory === "CDB")!;
  const fixedIncomePurchase = executeRpgBasket({
    ...makeArgs([]),
    investments: [cdb],
    orders: [{ investmentId: cdb.id, amountCents: 100_000 }],
  });
  assert.equal(fixedIncomePurchase.error, null);
  assert.equal(
    fixedIncomePurchase.state.history[0].assets.find(
      (asset) => asset.investmentId === cdb.id,
    )?.valueCents,
    100_000,
  );

  const purchased = executeRpgBasket({
    ...makeArgs([{ investmentId: shares[0].id, quantity: 2 }]),
  });
  assert.equal(purchased.error, null);
  const sold = executeRpgBasket({
    ...makeArgs([{ investmentId: shares[0].id, quantity: 1 }]),
    simulation: purchased.state,
    action: "SELL",
  });
  assert.equal(sold.error, null);
  assert.equal(
    sold.state.history[0].assets.find(
      (asset) => asset.investmentId === shares[0].id,
    )?.units,
    1,
  );
});

test("repeated same-round basket decisions retain distinct history keys", () => {
  const first = executeRpgBasket({
    ...makeArgs([{ investmentId: shares[0].id, quantity: 1 }]),
  });
  assert.equal(first.error, null);
  const second = executeRpgBasket({
    ...makeArgs([{ investmentId: shares[0].id, quantity: 1 }]),
    simulation: first.state,
  });
  assert.equal(second.error, null);
  assert.notEqual(
    second.state.investorDecisions.at(-1)?.id,
    first.state.investorDecisions.at(-1)?.id,
  );
});
