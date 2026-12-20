import type { PaletteColors } from '../../palette/types/palette-colors';

/** The settings for creating a display. */
export interface DisplaySettings {
  /** The 16 base colors. Sprites can use 8 shades of each. */
  readonly colors: PaletteColors;
  /** The width and height of one logical pixel, in canvas pixels. */
  readonly pixelSize: number;
  /** The width and height of every sprite, in logical pixels. */
  readonly spriteSize: number;
  /**
   * The most frames a second the display draws, which it never exceeds.
   * `drawScreen` skips a frame that comes sooner than that. Defaults to
   * `DEFAULT_MAX_FPS` (640), which is above any monitor's refresh rate, so
   * by default every frame is drawn.
   */
  readonly fps?: number;
  /**
   * Whether the monitor effect draws scanlines, the darker line at the bottom
   * of each pixel row. Defaults to `true`.
   */
  readonly scanlines?: boolean;
  /**
   * Whether the monitor effect makes bright pixels glow. Defaults to `true`.
   */
  readonly glow?: boolean;
}
