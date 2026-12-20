import { constant } from 'lodash-es';
import { match, P } from 'ts-pattern';
import type { CrtEffects } from '../types/crt-effects';
import { createFragmentShaderSource } from './create-fragment-shader-source';
import { tryCreateShader } from './try-create-shader';
import { tryPatchProgram } from './try-patch-program';
import { VERTEX_SHADER_SOURCE } from './vertex-shader-source';

const { nonNullable } = P;

export const tryCreateProgram = (
  context: WebGLRenderingContext,
  effects: CrtEffects,
): WebGLProgram | undefined =>
  match({
    program: context.createProgram(),
    vertexShader: tryCreateShader(
      context,
      context.VERTEX_SHADER,
      VERTEX_SHADER_SOURCE,
    ),
    fragmentShader: tryCreateShader(
      context,
      context.FRAGMENT_SHADER,
      createFragmentShaderSource(effects),
    ),
  })
    .with(
      {
        program: nonNullable,
        vertexShader: nonNullable,
        fragmentShader: nonNullable,
      },
      ({ program, vertexShader, fragmentShader }) =>
        tryPatchProgram(context, program, vertexShader, fragmentShader),
    )
    .otherwise(constant(undefined));
