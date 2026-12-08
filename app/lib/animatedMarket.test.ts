import assert from "node:assert/strict";
import test from "node:test";
import {
  getDemonstrativeQuoteCents,
  getMarketTickDelayMs,
} from "./animatedMarket";

test("demonstrative prices are deterministic, bounded, and do not alter the official quote", () => {
  const officialPriceCents = 125_500;
  const first = getDemonstrativeQuoteCents(
    officialPriceCents,
    "class-seed",
    "asset-1",
    1,
  );
  const repeated = getDemonstrativeQuoteCents(
    officialPriceCents,
    "class-seed",
    "asset-1",
    1,
  );
  const nextTick = getDemonstrativeQuoteCents(
    officialPriceCents,
    "class-seed",
    "asset-1",
    2,
  );

  assert.equal(first, repeated);
  assert.notEqual(first, officialPriceCents);
  assert.notEqual(first, nextTick);
  assert.ok(Math.abs(first - officialPriceCents) / officialPriceCents <= 0.006);
  assert.equal(
    getDemonstrativeQuoteCents(officialPriceCents, "class-seed", "asset-1", 0),
    officialPriceCents,
  );
});

test("ticker refresh delay remains between two and five seconds deterministically", () => {
  const firstDelay = getMarketTickDelayMs("class-seed", 4);
  assert.equal(firstDelay, getMarketTickDelayMs("class-seed", 4));
  assert.ok(firstDelay >= 2000 && firstDelay <= 5000);
});
