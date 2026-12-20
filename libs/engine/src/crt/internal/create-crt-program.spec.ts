import { last, noop } from 'lodash-es';
import { describe, expect, it } from 'vitest';

import type { CrtEffects } from '../types/crt-effects';
import { createCrtProgram } from './create-crt-program';
import { createFragmentShaderSource } from './create-fragment-shader-source';

const PROGRAM = Object.freeze({ name: 'program' });

const ALL_EFFECTS: CrtEffects = Object.freeze({ scanlines: true, glow: true });

const NO_EFFECTS: CrtEffects = Object.freeze({ scanlines: false, glow: false });

const createContext = (
  compiles: boolean,
  sources: unknown[] = [],
): WebGLRenderingContext =>
  ({
    createProgram: () => PROGRAM,
    createShader: () => ({ name: 'shader' }),
    shaderSource: (_: unknown, source: unknown) => sources.push(source),
    compileShader: noop,
    getShaderParameter: () => compiles,
    attachShader: noop,
    bindAttribLocation: noop,
    linkProgram: noop,
    getProgramParameter: () => true,
  }) as unknown as WebGLRenderingContext;

describe('createCrtProgram', () => {
  it('should return the linked program when the shaders compile', () => {
    expect(
      createCrtProgram({ context: createContext(true), effects: ALL_EFFECTS })
        .program,
    ).toBe(PROGRAM);
  });

  it('should return no program when the shaders do not compile', () => {
    expect(
      createCrtProgram({ context: createContext(false), effects: ALL_EFFECTS })
        .program,
    ).toBeUndefined();
  });

  it('should return no program when there is no context', () => {
    expect(
      createCrtProgram({ context: undefined, effects: ALL_EFFECTS }).program,
    ).toBeUndefined();
  });

  it('should return the very same context when it makes the program', () => {
    const context = createContext(true);

    expect(createCrtProgram({ context, effects: ALL_EFFECTS }).context).toBe(
      context,
    );
  });

  it('should make the program without the scanlines and the glow when both are off', () => {
    const sources: unknown[] = [];

    createCrtProgram({
      context: createContext(true, sources),
      effects: NO_EFFECTS,
    });

    expect(last(sources)).toBe(createFragmentShaderSource(NO_EFFECTS));
  });
});
