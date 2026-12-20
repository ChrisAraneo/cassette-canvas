import { match } from 'ts-pattern';

const NO_STRENGTH = 0;

export const computeCrtEffectStrength = (
  strength: number,
  enabled: boolean,
): number =>
  match(enabled)
    .with(true, () => strength)
    .otherwise(() => NO_STRENGTH);
