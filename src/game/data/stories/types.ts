import type { CastId, StatEffects } from '../../types';
import type { WeddingKind } from '../progression';
import type { Expression } from '../../comic/Bust';
import type { SceneKind, SceneOpts } from '../../comic/scenes';
import type { Weather } from '../weather';

/**
 * Short photo comics for everything Sachin does outside missions and interviews: dates, a "no",
 * a day off, a weekly chance. Pure data; `comic/beats.tsx` draws it.
 *
 * Text may use {her} (the date's name), {first} (her own opening line on a first date),
 * {no} (what she wrote back), {aside} (the narrator on that) and {line} (both together).
 */

/** Someone in a panel: Sachin, the date, another candidate, or a colleague. */
export type Who = 'me' | 'her' | 'rival' | CastId;

export interface Cast {
  who: Who;
  face: Expression;
  side: 'left' | 'right' | 'center';
  size?: number;
  back?: boolean;
  dim?: boolean;
  sweat?: boolean;
}

/** A line of lettering: a caption (narration) or a balloon from one side. */
export type Say = { cap: string; dark?: boolean; bottom?: boolean } | { from: 'left' | 'right' | 'center'; text: string; style?: 'whisper' | 'thought' };

interface PanelBeat {
  kind: 'panel';
  scene: SceneKind;
  opts?: SceneOpts;
  cast?: Cast[];
  say?: Say[];
  /** Default 'full' at 16:8, or 'half' at 1:1. */
  span?: 'full' | 'half';
  ratio?: string;
  rain?: boolean;
  weather?: Weather;
  sfx?: { text: string; x: string; y: string; rotate?: number };
  /** A big tag across the top, for expectation/reality jokes. */
  tag?: string;
}

interface ChatBeat {
  kind: 'chat';
  app: 'whatsapp' | 'slack' | 'email' | 'ticket';
  title: string;
  subtitle?: string;
  lines: { who: Who | string; text: string }[];
  scene?: SceneKind;
  cap?: string;
}

/** A photo in a black frame with a big word and a small truth under it. */
interface PosterBeat {
  kind: 'poster';
  scene: SceneKind;
  cast?: Cast[];
  rain?: boolean;
  word: string;
  text: string;
}

/** Breaking news, live from Sachin's evening. */
interface NewsBeat {
  kind: 'news';
  scene: SceneKind;
  cast?: Cast[];
  rain?: boolean;
  headline: string;
  sub: string;
  ticker: string;
}

/** A terminal window over the photo. */
interface TerminalBeat {
  kind: 'terminal';
  scene: SceneKind;
  cap?: string;
  lines: { text: string; tone?: 'cmd' | 'ok' | 'err' | 'dim' }[];
}

/** A humble post for the professional network. */
interface PostBeat {
  kind: 'post';
  scene: SceneKind;
  text: string[];
  likes: string;
  comments: { who: Who | string; text: string }[];
}

export type Beat = PanelBeat | ChatBeat | PosterBeat | NewsBeat | TerminalBeat | PostBeat;

/** One small decision in the middle of a story. The first option listed isn't always the good one. */
export interface Moment {
  ask: string;
  options: {
    text: string;
    grade: 'good' | 'okay' | 'bad';
    effects?: StatEffects;
    beat: Beat;
  }[];
}

/** Dates go by the id of the plan he picked. */
export type StoryPool =
  | `date:${string}`
  | `first:${string}`
  | 'no'
  | 'no-again'
  | 'no-first'
  | 'recharge'
  | 'breakup'
  | 'engagement'
  | `wedding:${WeddingKind}`
  | 'calledoff'
  | `opp:${string}`;

export interface Story {
  id: string;
  pool: StoryPool;
  title: string;
  /** Shown under the title, like a film's place card. */
  place: string;
  beats: Beat[];
  moment?: Moment;
  /** What happens after the choice. */
  end?: Beat[];
}
