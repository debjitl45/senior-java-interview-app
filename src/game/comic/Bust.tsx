import React from 'react';

/**
 * A head-and-shoulders photograph, cut out and graded for the comic. The people are
 * photorealistic but fictional: nobody here is a real person (see docs/noir-photos.md).
 */

export type Expression = 'neutral' | 'smile' | 'smirk' | 'frown' | 'angry' | 'worried' | 'disappointed' | 'surprised' | 'talk' | 'cold' | 'panic';

/** The photographs a person can have. "stern" covers both a frown and anger. */
export type Shot = 'neutral' | 'cold' | 'stern' | 'smile' | 'smirk' | 'talk' | 'worried' | 'disappointed' | 'surprised' | 'panic' | 'sweat';

export interface Look {
  /** File name stem under public/noir/people. */
  photo: string;
  shots: readonly Shot[];
}

/** The best photograph for each expression, closest first. Everyone has at least one of these. */
const CLOSEST: Record<Expression, Shot[]> = {
  neutral: ['neutral', 'cold', 'smile', 'smirk'],
  cold: ['cold', 'neutral', 'disappointed', 'smirk'],
  frown: ['stern', 'disappointed', 'cold', 'smirk'],
  angry: ['stern', 'disappointed', 'cold', 'smirk'],
  smile: ['smile', 'smirk', 'neutral', 'cold'],
  smirk: ['smirk', 'smile', 'neutral', 'cold'],
  talk: ['talk', 'neutral', 'cold', 'smile', 'smirk'],
  worried: ['worried', 'disappointed', 'neutral', 'cold', 'smirk'],
  disappointed: ['disappointed', 'worried', 'cold', 'smirk'],
  surprised: ['surprised', 'worried', 'talk', 'smile', 'cold', 'smirk'],
  panic: ['panic', 'sweat', 'worried', 'disappointed', 'cold', 'smirk'],
};

export const shotFor = (look: Look, expression: Expression, sweat = false): Shot => {
  const wanted: Shot[] = sweat && expression !== 'panic' ? ['sweat', ...CLOSEST[expression]] : CLOSEST[expression];
  return wanted.find((s) => look.shots.includes(s)) ?? look.shots[0];
};

/** Relative, so it resolves from the dev server, a plain file and the Android app alike. */
export const noirAsset = (path: string): string => `./noir/${path}`;

interface BustProps {
  look: Look;
  expression?: Expression;
  /** Back of the head, for over-the-shoulder shots. Only the player is ever seen from behind. */
  back?: boolean;
  sweat?: boolean;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}

/** Every photo is framed the same way (6:7, eyes at 40% of the height), so layouts can swap people freely. */
export const Bust: React.FC<BustProps> = ({ look, expression = 'neutral', back, sweat, className, style, title }) => (
  <img
    src={noirAsset(back ? 'people/sachin.back.webp' : `people/${look.photo}.${shotFor(look, expression, sweat)}.webp`)}
    alt={title ?? ''}
    draggable={false}
    className={className}
    style={{ aspectRatio: '6 / 7', maxWidth: 'none', ...style }}
  />
);
