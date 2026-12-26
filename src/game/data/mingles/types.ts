import type { SceneKind } from '../../comic/scenes';
import type { CastId, Persona } from '../../types';

/** Meeting people and showing things off. Both are played for fun: no clock, and nobody fails. */
export type MingleActivity = 'network' | 'present';

/** How the room took it, one to three. */
export type Vibe = 1 | 2 | 3;

export interface MingleOption {
  vibe: Vibe;
  emoji: string;
  /** What Sachin says or does. */
  text: string;
  /** What comes back. */
  reply: string;
}

export interface MingleRound {
  /** Who talks to him now, when it isn't the guest: demos have an audience. */
  who?: CastId;
  line: string;
  /** Best first. The screen shuffles them. */
  options: [MingleOption, MingleOption, MingleOption];
}

export interface Mingle {
  id: string;
  activity: MingleActivity;
  emoji: string;
  title: string;
  place: string;
  scene: SceneKind;
  /** Sets it up, in Sachin's voice. */
  open: string;
  /** Someone new. Demos are played to colleagues, one per round. */
  guest?: Omit<Persona, 'avatar'>;
  rounds: [MingleRound, MingleRound, MingleRound];
  /** How the evening ended: he was a hit, or it was at least memorable. */
  end: { hit: string; miss: string };
  /** One line that works outside the game too. */
  tip: string;
}

export const o = (vibe: Vibe, emoji: string, text: string, reply: string): MingleOption => ({ vibe, emoji, text, reply });
