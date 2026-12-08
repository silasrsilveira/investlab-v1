function hash(value: string): number {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

export function getDemonstrativeQuoteCents(
  officialPriceCents: number,
  seed: string,
  investmentId: string,
  tick: number,
): number {
  if (tick <= 0 || officialPriceCents <= 0) return officialPriceCents;
  const movement = (hash(`${seed}|ticker|${investmentId}|${tick}`) % 1201) - 600;
  return Math.max(
    1,
    Math.round(officialPriceCents * (1 + movement / 100_000)),
  );
}

export function getMarketTickDelayMs(seed: string, tick: number): number {
  return 2000 + (hash(`${seed}|ticker-delay|${tick}`) % 3001);
}
