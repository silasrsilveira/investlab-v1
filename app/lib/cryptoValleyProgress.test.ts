import assert from "node:assert/strict";
import test from "node:test";
import { shouldReplayCryptoShock } from "./cryptoValleyProgress";

test("pending crypto surprise is replayed after reload until answered", () => {
  assert.equal(shouldReplayCryptoShock(false, false), false);
  assert.equal(shouldReplayCryptoShock(true, false), true);
  assert.equal(shouldReplayCryptoShock(true, true), false);
});
