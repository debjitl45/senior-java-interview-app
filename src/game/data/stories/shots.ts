import type { Expression } from '../../comic/Bust';
import type { SceneKind } from '../../comic/scenes';
import type { Beat, Moment, Who } from './types';

/* The three panels every story is made of. */

/** Somebody else says it. */
export const says = (scene: SceneKind, who: Who, face: Expression, text: string, cap?: string): Beat => ({
  kind: 'panel',
  scene,
  cast: [{ who, face, side: 'right' }],
  say: [...(cap ? [{ cap }] : []), { from: 'right', text }],
});

/** Sachin, and what he thinks about it. */
export const me = (scene: SceneKind, face: Expression, cap: string): Beat => ({ kind: 'panel', scene, cast: [{ who: 'me', face, side: 'left' }], say: [{ cap }] });

/** The place, and nobody in it. */
export const place = (scene: SceneKind, cap: string, dark = false): Beat => ({ kind: 'panel', scene, say: [{ cap, dark, bottom: dark }] });

type Option = Moment['options'][number];
const option =
  (grade: Option['grade'], sign: 1 | -1 | 0) =>
  (text: string, beat: Beat, points = 2): Option =>
    sign ? { text, grade, effects: { romance: sign * points }, beat } : { text, grade, beat };

/** What he can say or do on a date. */
export const good = option('good', 1);
export const okay = option('okay', 0);
export const bad = option('bad', -1);
