export function shouldReplayCryptoShock(
  volatilityChallengeCompleted: boolean,
  shockHandled: boolean,
) {
  return volatilityChallengeCompleted && !shockHandled;
}
