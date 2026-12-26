/**
 * The little photo comics: which one comes next, and what the choice inside it does.
 * The outcome is always decided (and saved) first; the comic then shows it.
 */
import type { GameState, StatEffects, StoryCue } from '../types';
import { getStory, storiesIn, type StoryPool } from '../data/stories';
import { sample, type Rng } from './core';
import { applyEffects } from './stats';
import type { ActionResult } from './actions';

/** A fresh story from the pool while there is one, then the one seen longest ago. Null for an empty pool. */
export const nextStory = (g: GameState, pool: StoryPool, rng: Rng): string | null => {
  const all = storiesIn(pool);
  if (!all.length) return null;
  const seen = g.seen.stories ?? [];
  const fresh = all.filter((s) => !seen.includes(s.id));
  if (fresh.length) return sample(fresh, rng).id;
  return [...all].sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id))[0].id;
};

/** Hangs a story on a finished action. Without one the action keeps its plain toast. */
export const withStory = (res: ActionResult, pool: StoryPool, rng: Rng, cue: Omit<StoryCue, 'id'>): ActionResult => {
  const id = nextStory(res.g, pool, rng);
  if (!id) return res;
  const seen = (res.g.seen.stories ?? []).filter((s) => s !== id);
  return { ...res, g: { ...res.g, seen: { ...res.g.seen, stories: [...seen, id] } }, story: { ...cue, id } };
};

/** The one small decision inside a story. */
export const chooseMoment = (g: GameState, storyId: string, option: number): ActionResult & { applied: StatEffects } => {
  const { stats, applied } = applyEffects(g, getStory(storyId)?.moment?.options[option]?.effects ?? {});
  return { g: { ...g, stats }, applied };
};
