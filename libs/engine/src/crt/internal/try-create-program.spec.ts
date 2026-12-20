import { runEffect } from '@cassette-canvas/common';
import { filter, map, noop } from 'lodash-es';
import { pipe } from 'remeda';
import { describe, expect, it } from 'vitest';

import type { CrtEffects } from '../types/crt-effects';
import { createFragmentShaderSource } from './create-fragment-shader-source';
import { tryCreateProgram } from './try-create-program';
import { VERTEX_SHADER_SOURCE } from './vertex-shader-source';

interface ProgramCall {
  readonly name: string;
  readonly values: readonly unknown[];
}

const PROGRAM = Object.freeze({ name: 'program' });

const SHADER = Object.freeze({ name: 'shader' });

const ALL_EFFECTS: CrtEffects = Object.freeze({ scanlines: true, glow: true });

const NO_EFFECTS: CrtEffects = Object.freeze({ scanlines: false, glow: false });

const createContext = (
  calls: ProgramCall[],
  compiles: boolean,
): WebGLRenderingContext =>
  ({
    VERTEX_SHADER: 1,
    FRAGMENT_SHADER: 2,
    COMPILE_STATUS: 3,
    LINK_STATUS: 4,
    createProgram: () => PROGRAM,
    createShader: () => SHADER,
    shaderSource: (...values: unknown[]) =>
      calls.push({ name: 'shaderSource', values }),
    compileShader: noop,
    getShaderParameter: () => compiles,
    attachShader: noop,
    bindAttribLocation: noop,
    linkProgram: noop,
    getProgramParameter: () => true,
  }) as unknown as WebGLRenderingContext;

const filterSources = (effects: CrtEffects): readonly unknown[] =>
  pipe(
    runEffect<ProgramCall[]>([], (calls) =>
      tryCreateProgram(createContext(calls, true), effects),
    ),
    (calls) => filter(calls, (call) => call.name === 'shaderSource'),
    (calls) => map(calls, (call) => call.values[1]),
  );

describe('tryCreateProgram', () => {
  it('should return the linked program when both shaders compile', () => {
    expect(tryCreateProgram(createContext([], true), ALL_EFFECTS)).toBe(
      PROGRAM,
    );
  });

  it('should pass the source of the vertex and the fragment shader of the monitor when it creates the program', () => {
    expect(filterSources(ALL_EFFECTS)).toEqual([
      VERTEX_SHADER_SOURCE,
      createFragmentShaderSource(ALL_EFFECTS),
    ]);
  });

  it('should pass the source without scanlines and glow when both are off', () => {
    expect(filterSources(NO_EFFECTS)).toEqual([
      VERTEX_SHADER_SOURCE,
      createFragmentShaderSource(NO_EFFECTS),
    ]);
  });

  it('should return no program when a shader does not compile', () => {
    expect(
      tryCreateProgram(createContext([], false), ALL_EFFECTS),
    ).toBeUndefined();
  });
});
