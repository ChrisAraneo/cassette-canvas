import { keys, noop } from 'lodash-es';
import { describe, expect, it } from 'vitest';

import { tryCreateCrt } from './try-create-crt';
import type { CrtEffects } from './types/crt-effects';

const PROGRAM = Object.freeze({ name: 'program' });

const TEXTURE = Object.freeze({ name: 'texture' });

const BUFFER = Object.freeze({ name: 'buffer' });

const ALL_EFFECTS: CrtEffects = Object.freeze({ scanlines: true, glow: true });

const NO_EFFECTS: CrtEffects = Object.freeze({ scanlines: false, glow: false });

interface ContextParts {
  readonly compiles: boolean;
  readonly texture: object | null;
}

const createContext = ({
  compiles,
  texture,
}: ContextParts): WebGLRenderingContext =>
  ({
    createProgram: () => PROGRAM,
    createShader: () => ({ name: 'shader' }),
    shaderSource: noop,
    compileShader: noop,
    getShaderParameter: () => compiles,
    attachShader: noop,
    bindAttribLocation: noop,
    linkProgram: noop,
    getProgramParameter: () => true,
    createTexture: () => texture,
    bindTexture: noop,
    texParameteri: noop,
    createBuffer: () => BUFFER,
    bindBuffer: noop,
    bufferData: noop,
    getUniformLocation: (_: unknown, name: string) => ({ name }),
  }) as unknown as WebGLRenderingContext;

describe('tryCreateCrt', () => {
  it('should return the program, the texture, and the vertices when every part is made', () => {
    const crt = tryCreateCrt(
      createContext({ compiles: true, texture: TEXTURE }),
      ALL_EFFECTS,
    );

    expect([crt?.program, crt?.texture, crt?.vertices]).toEqual([
      PROGRAM,
      TEXTURE,
      BUFFER,
    ]);
  });

  it('should return the uniforms of the program when every part is made', () => {
    const crt = tryCreateCrt(
      createContext({ compiles: true, texture: TEXTURE }),
      ALL_EFFECTS,
    );

    expect(crt?.uniforms.time).toEqual({ name: 'u_time' });
  });

  it('should return a monitor when the scanlines and the glow are both off', () => {
    const crt = tryCreateCrt(
      createContext({ compiles: true, texture: TEXTURE }),
      NO_EFFECTS,
    );

    expect(crt?.program).toBe(PROGRAM);
  });

  it('should return no monitor when the shaders do not compile', () => {
    expect(
      tryCreateCrt(
        createContext({ compiles: false, texture: TEXTURE }),
        ALL_EFFECTS,
      ),
    ).toBeUndefined();
  });

  it('should return no monitor when the context cannot make a texture', () => {
    expect(
      tryCreateCrt(
        createContext({ compiles: true, texture: null }),
        ALL_EFFECTS,
      ),
    ).toBeUndefined();
  });

  it('should return no monitor when there is no context', () => {
    expect(tryCreateCrt(undefined, ALL_EFFECTS)).toBeUndefined();
  });

  it('should not change the context it was given when it sets up the monitor', () => {
    const context = createContext({ compiles: true, texture: TEXTURE });
    const methods = keys(context);

    tryCreateCrt(context, ALL_EFFECTS);

    expect(keys(context)).toEqual(methods);
  });
});
