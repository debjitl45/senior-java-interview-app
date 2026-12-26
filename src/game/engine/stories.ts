/**
 * The little photo comics: which one comes next, and what the choice inside it does.
 * The outcome is always decided (and saved) first; the comic then shows it.
 */
import type { GameState, StatEffects, StoryCue } from '../types';
import { getStory, storiesIn, type StoryPool } from '../data/stories';
import { sample, type Rng } from './core';
import { applyEffects } from './stats';
import type { ActionResult } from './actions';

/** A story from the pool he hasn't lived yet. Null once they have all been told: nothing plays twice. */
export const nextStory = (g: GameState, pool: StoryPool, rng: Rng): string | null => {
  const seen = g.seen.stories ?? [];
  const fresh = storiesIn(pool).filter((s) => !seen.includes(s.id));
  return fresh.length ? sample(fresh, rng).id : null;
};

/** Hangs a story on a finished action. Without one the action keeps its plain toast. */
export const withStory = (res: ActionResult, pool: StoryPool, rng: Rng, cue: Omit<StoryCue, 'id'>): ActionResult => {
  const id = nextStory(res.g, pool, rng);
  if (!id) return res;
  return { ...res, g: { ...res.g, seen: { ...res.g.seen, stories: [...(res.g.seen.stories ?? []), id] } }, story: { ...cue, id } };
};

/** The one small decision inside a story. */
export const chooseMoment = (g: GameState, storyId: string, option: number): ActionResult & { applied: StatEffects } => {
  const { stats, applied } = applyEffects(g, getStory(storyId)?.moment?.options[option]?.effects ?? {});
  return { g: { ...g, stats }, applied };
};
