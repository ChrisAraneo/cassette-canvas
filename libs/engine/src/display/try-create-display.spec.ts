import { runEffect } from '@cassette-canvas/common';
import { keys, last, noop, size } from 'lodash-es';
import { describe, expect, it } from 'vitest';

import { CRT_CONTEXT_ATTRIBUTES } from '../crt/consts';
import { COLOR_COUNT, EXTENDED_SHADE_COUNT } from '../palette/consts';
import type { PaletteColors } from '../palette/types/palette-colors';
import { DEFAULT_MAX_FPS } from './consts';
import { tryCreateDisplay } from './try-create-display';
import type { DisplaySettings } from './types/display-settings';

const COLORS: PaletteColors = [
  '#7f7f7f',
  '#d23c3c',
  '#e07a2e',
  '#e6c23a',
  '#98c93c',
  '#3d9e4a',
  '#2e9c8f',
  '#3bb4d6',
  '#4a8fe0',
  '#3c56c8',
  '#5b42c2',
  '#8a45c8',
  '#c045b4',
  '#e0608f',
  '#8c5a36',
  '#d4a373',
];

const PIXEL_SIZE = 4;

const SPRITE_SIZE = 8;

const NO_SCANLINES = 'const float SCANLINE_DEPTH = 0.0000;';

const NO_GLOW = 'const float GLOW_STRENGTH = 0.0000;';

const createSettings = (): DisplaySettings => ({
  colors: COLORS,
  pixelSize: PIXEL_SIZE,
  spriteSize: SPRITE_SIZE,
});

const SETTINGS = Object.freeze(createSettings());

const createContext = (
  compiles: boolean,
  sources: string[] = [],
): WebGLRenderingContext =>
  ({
    createProgram: () => ({ name: 'program' }),
    createShader: () => ({ name: 'shader' }),
    shaderSource: (_: unknown, source: string) => sources.push(source),
    compileShader: noop,
    getShaderParameter: () => compiles,
    attachShader: noop,
    bindAttribLocation: noop,
    linkProgram: noop,
    getProgramParameter: () => true,
    createTexture: () => ({ name: 'texture' }),
    bindTexture: noop,
    texParameteri: noop,
    createBuffer: () => ({ name: 'buffer' }),
    bindBuffer: noop,
    bufferData: noop,
    getUniformLocation: (_: unknown, name: string) => ({ name }),
  }) as unknown as WebGLRenderingContext;

const createCanvas = (
  context: WebGLRenderingContext | null,
  requests: unknown[][] = [],
): HTMLCanvasElement =>
  ({
    width: 64,
    height: 48,
    getContext: (...values: unknown[]) =>
      runEffect(context, () => requests.push(values)),
  }) as unknown as HTMLCanvasElement;

const createFragmentSource = (
  changes: Partial<DisplaySettings>,
): string | undefined =>
  last(
    runEffect<string[]>([], (sources) =>
      tryCreateDisplay(createCanvas(createContext(true, sources)), {
        ...SETTINGS,
        ...changes,
      }),
    ),
  );

describe('tryCreateDisplay', () => {
  it('should return the logical pixels of the canvas when every part is ready', () => {
    const display = tryCreateDisplay(
      createCanvas(createContext(true)),
      SETTINGS,
    );

    expect([display?.width, display?.height]).toEqual([16, 12]);
  });

  it('should return all the extended colors when every part is ready', () => {
    const display = tryCreateDisplay(
      createCanvas(createContext(true)),
      SETTINGS,
    );

    expect(size(keys(display?.palette))).toBe(
      COLOR_COUNT * EXTENDED_SHADE_COUNT,
    );
  });

  it('should return the monitor effect set up when every part is ready', () => {
    const display = tryCreateDisplay(
      createCanvas(createContext(true)),
      SETTINGS,
    );

    expect(display?.crt.uniforms.time).toEqual({ name: 'u_time' });
  });

  it('should ask the canvas for a WebGL surface without smoothing or depth when it creates a display', () => {
    const requests: unknown[][] = [];

    tryCreateDisplay(createCanvas(createContext(true), requests), SETTINGS);

    expect(requests).toEqual([['webgl', CRT_CONTEXT_ATTRIBUTES]]);
  });

  it('should return no display when the canvas has no WebGL context', () => {
    expect(tryCreateDisplay(createCanvas(null), SETTINGS)).toBeUndefined();
  });

  it('should return no display when the monitor shaders do not compile', () => {
    expect(
      tryCreateDisplay(createCanvas(createContext(false)), SETTINGS),
    ).toBeUndefined();
  });

  it('should return the default frame rate when the settings name none', () => {
    const display = tryCreateDisplay(
      createCanvas(createContext(true)),
      SETTINGS,
    );

    expect(display?.fps).toBe(DEFAULT_MAX_FPS);
  });

  it('should return the frame rate the settings name when they name one', () => {
    const display = tryCreateDisplay(createCanvas(createContext(true)), {
      ...SETTINGS,
      fps: 30,
    });

    expect(display?.fps).toBe(30);
  });

  it('should draw the scanlines and the glow when the settings name neither', () => {
    expect(createFragmentSource({})).not.toContain(NO_SCANLINES);
    expect(createFragmentSource({})).not.toContain(NO_GLOW);
  });

  it('should draw only the glow when the settings turn the scanlines off', () => {
    expect(createFragmentSource({ scanlines: false })).toContain(NO_SCANLINES);
    expect(createFragmentSource({ scanlines: false })).not.toContain(NO_GLOW);
  });

  it('should draw only the scanlines when the settings turn the glow off', () => {
    expect(createFragmentSource({ glow: false })).not.toContain(NO_SCANLINES);
    expect(createFragmentSource({ glow: false })).toContain(NO_GLOW);
  });

  it('should draw neither when the settings turn both off', () => {
    const source = createFragmentSource({ scanlines: false, glow: false });

    expect(source).toContain(NO_SCANLINES);
    expect(source).toContain(NO_GLOW);
  });

  it('should return a display when the settings turn the scanlines and the glow off', () => {
    const display = tryCreateDisplay(createCanvas(createContext(true)), {
      ...SETTINGS,
      scanlines: false,
      glow: false,
    });

    expect(display?.crt).toBeDefined();
  });

  it('should return a display that has drawn nothing yet when it creates one', () => {
    const display = tryCreateDisplay(
      createCanvas(createContext(true)),
      SETTINGS,
    );

    expect(display?.drawnAt).toBe(Number.NEGATIVE_INFINITY);
  });

  it('should return no display when the frame rate is zero', () => {
    expect(
      tryCreateDisplay(createCanvas(createContext(true)), {
        ...SETTINGS,
        fps: 0,
      }),
    ).toBeUndefined();
  });

  it('should return no display when the pixel size is zero', () => {
    expect(
      tryCreateDisplay(createCanvas(createContext(true)), {
        ...SETTINGS,
        pixelSize: 0,
      }),
    ).toBeUndefined();
  });

  it('should return no display when the sprite size is negative', () => {
    expect(
      tryCreateDisplay(createCanvas(createContext(true)), {
        ...SETTINGS,
        spriteSize: -8,
      }),
    ).toBeUndefined();
  });

  it('should not change the settings it was given when it creates a display', () => {
    const settings = createSettings();

    tryCreateDisplay(createCanvas(createContext(true)), settings);

    expect(settings).toEqual(createSettings());
  });
});
