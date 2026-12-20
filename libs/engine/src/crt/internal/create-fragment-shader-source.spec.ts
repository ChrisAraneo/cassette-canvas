import { replace } from 'lodash-es';
import { pipe } from 'remeda';
import { describe, expect, it } from 'vitest';

import { GLOW_STRENGTH, SCANLINE_DEPTH } from '../consts';
import type { CrtEffects } from '../types/crt-effects';
import { createFragmentShaderSource } from './create-fragment-shader-source';
import { formatGlslFloat } from './format-glsl-float';

const ALL_EFFECTS: CrtEffects = Object.freeze({ scanlines: true, glow: true });

const FULL_SCANLINES = `const float SCANLINE_DEPTH = ${formatGlslFloat(SCANLINE_DEPTH)};`;

const NO_SCANLINES = 'const float SCANLINE_DEPTH = 0.0000;';

const FULL_GLOW = `const float GLOW_STRENGTH = ${formatGlslFloat(GLOW_STRENGTH)};`;

const NO_GLOW = 'const float GLOW_STRENGTH = 0.0000;';

describe('createFragmentShaderSource', () => {
  it('should draw the scanlines and the glow at full strength when both are on', () => {
    const source = createFragmentShaderSource(ALL_EFFECTS);

    expect(source).toContain(FULL_SCANLINES);
    expect(source).toContain(FULL_GLOW);
  });

  it('should draw only the glow when the scanlines are off', () => {
    const source = createFragmentShaderSource({
      ...ALL_EFFECTS,
      scanlines: false,
    });

    expect(source).toContain(NO_SCANLINES);
    expect(source).toContain(FULL_GLOW);
  });

  it('should draw only the scanlines when the glow is off', () => {
    const source = createFragmentShaderSource({ ...ALL_EFFECTS, glow: false });

    expect(source).toContain(FULL_SCANLINES);
    expect(source).toContain(NO_GLOW);
  });

  it('should draw neither when both are off', () => {
    const source = createFragmentShaderSource({
      scanlines: false,
      glow: false,
    });

    expect(source).toContain(NO_SCANLINES);
    expect(source).toContain(NO_GLOW);
  });

  it('should change nothing but the two strengths when both are off', () => {
    expect(
      pipe(
        createFragmentShaderSource({ scanlines: false, glow: false }),
        (source) => replace(source, NO_SCANLINES, FULL_SCANLINES),
        (source) => replace(source, NO_GLOW, FULL_GLOW),
      ),
    ).toBe(createFragmentShaderSource(ALL_EFFECTS));
  });

  it('should not change the effects it was given when it creates the source', () => {
    const effects = { ...ALL_EFFECTS };

    createFragmentShaderSource(effects);

    expect(effects).toEqual(ALL_EFFECTS);
  });
});
