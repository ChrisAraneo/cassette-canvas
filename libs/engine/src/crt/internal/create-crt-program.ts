import { constant } from 'lodash-es';
import { match, P } from 'ts-pattern';
import type { CrtEffects } from '../types/crt-effects';
import { tryCreateProgram } from './try-create-program';
import type { CrtProgram } from './types/crt-program';

const { nonNullable } = P;

export const createCrtProgram = ({
  context,
  effects,
}: {
  readonly context: WebGLRenderingContext | undefined;
  readonly effects: CrtEffects;
}): CrtProgram => ({
  context,
  program: match(context)
    .with(nonNullable, (ready) => tryCreateProgram(ready, effects))
    .otherwise(constant(undefined)),
});
