import { runEffect } from '@cassette-canvas/common';
import { keys, last, noop, size } from 'lodash-es';
import { describe, expect, it } from 'vitest';

import { COLOR_COUNT, EXTENDED_SHADE_COUNT } from '../../palette/consts';
import type { PaletteColors } from '../../palette/types/palette-colors';
import { DEFAULT_MAX_FPS } from '../consts';
import type { DisplaySettings } from '../types/display-settings';
import { toDisplayDraft } from './to-display-draft';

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

const FRAME_RATE = 30;

const SCREEN_WIDTH = 192;

const SCREEN_HEIGHT = 128;

const NO_SCANLINES = 'const float SCANLINE_DEPTH = 0.0000;';

const NO_GLOW = 'const float GLOW_STRENGTH = 0.0000;';

const createCanvas = (): HTMLCanvasElement =>
  ({
    width: SCREEN_WIDTH * PIXEL_SIZE,
    height: SCREEN_HEIGHT * PIXEL_SIZE,
  }) as unknown as HTMLCanvasElement;

const createSettings = (): DisplaySettings => ({
  colors: COLORS,
  pixelSize: PIXEL_SIZE,
  spriteSize: SPRITE_SIZE,
});

const createContext = (sources: string[] = []): WebGLRenderingContext =>
  ({
    createProgram: () => ({ name: 'program' }),
    createShader: () => ({ name: 'shader' }),
    shaderSource: (_: unknown, source: string) => sources.push(source),
    compileShader: noop,
    getShaderParameter: () => true,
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

const createFragmentSource = (
  changes: Partial<DisplaySettings>,
): string | undefined =>
  last(
    runEffect<string[]>([], (sources) =>
      toDisplayDraft({
        canvas: createCanvas(),
        settings: { ...createSettings(), ...changes },
        context: createContext(sources),
      }),
    ),
  );

describe('toDisplayDraft', () => {
  it('should carry the size, the pixel size and the sprite size when it drafts a display', () => {
    const draft = toDisplayDraft({
      canvas: createCanvas(),
      settings: createSettings(),
      context: createContext(),
    });

    expect([
      draft.width,
      draft.height,
      draft.pixelSize,
      draft.spriteSize,
    ]).toEqual([SCREEN_WIDTH, SCREEN_HEIGHT, PIXEL_SIZE, SPRITE_SIZE]);
  });

  it('should carry the very same context when it drafts a display', () => {
    const context = createContext();

    expect(
      toDisplayDraft({
        canvas: createCanvas(),
        settings: createSettings(),
        context,
      }).context,
    ).toBe(context);
  });

  it('should carry the monitor effect when the context can set one up', () => {
    expect(
      toDisplayDraft({
        canvas: createCanvas(),
        settings: createSettings(),
        context: createContext(),
      }).crt,
    ).toBeDefined();
  });

  it('should carry no monitor effect when there is no context at all', () => {
    expect(
      toDisplayDraft({
        canvas: createCanvas(),
        settings: createSettings(),
        context: undefined,
      }).crt,
    ).toBeUndefined();
  });

  it('should carry the palette expanded from the base colors when it drafts a display', () => {
    expect(
      size(
        keys(
          toDisplayDraft({
            canvas: createCanvas(),
            settings: createSettings(),
            context: createContext(),
          }).palette,
        ),
      ),
    ).toBe(COLOR_COUNT * EXTENDED_SHADE_COUNT);
  });

  it('should carry the default frame rate when the settings name no limit', () => {
    expect(
      toDisplayDraft({
        canvas: createCanvas(),
        settings: createSettings(),
        context: createContext(),
      }).fps,
    ).toBe(DEFAULT_MAX_FPS);
  });

  it('should carry the frame rate the settings name when they name one', () => {
    expect(
      toDisplayDraft({
        canvas: createCanvas(),
        settings: { ...createSettings(), fps: FRAME_RATE },
        context: createContext(),
      }).fps,
    ).toBe(FRAME_RATE);
  });

  it('should draw the scanlines and the glow when the settings name neither', () => {
    expect(createFragmentSource({})).not.toContain(NO_SCANLINES);
    expect(createFragmentSource({})).not.toContain(NO_GLOW);
  });

  it('should draw the scanlines and the glow when the settings turn both on', () => {
    expect(createFragmentSource({ scanlines: true, glow: true })).toBe(
      createFragmentSource({}),
    );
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

  it('should have drawn nothing yet when it drafts a display', () => {
    expect(
      toDisplayDraft({
        canvas: createCanvas(),
        settings: createSettings(),
        context: createContext(),
      }).drawnAt,
    ).toBe(Number.NEGATIVE_INFINITY);
  });

  it('should not change the settings it was given when it drafts a display', () => {
    const settings = createSettings();

    toDisplayDraft({
      canvas: createCanvas(),
      settings,
      context: createContext(),
    });

    expect(settings).toEqual(createSettings());
  });
});
