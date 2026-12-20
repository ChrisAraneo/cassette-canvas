import { describe, expect, it } from 'vitest';

import { computeCrtEffectStrength } from './compute-crt-effect-strength';

const STRENGTH = 0.6;

describe('computeCrtEffectStrength', () => {
  it('should return the full strength when the effect is on', () => {
    expect(computeCrtEffectStrength(STRENGTH, true)).toBe(STRENGTH);
  });

  it('should return no strength when the effect is off', () => {
    expect(computeCrtEffectStrength(STRENGTH, false)).toBe(0);
  });
});
