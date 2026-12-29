/** The weekly chances that are played: what comes up, and how well it went. */
import type { Difficulty, GameState, HrQuestion, McqQuestion, Topic } from '../types';
import type { Stars } from '../data/missions';
import { QUESTION_POOL } from '../data/questions';
import { HR_QUESTIONS } from '../data/hr';
import type { MockLevel } from '../data/play/mock';
import { sample, shuffle, weightedPick, type Rng } from './core';

/** Moves what was just played to the end of its list. */
export const playedSeen = (g: GameState, list: 'mock' | 'games', ids: string[]): Partial<GameState['seen']> => ({
  [list]: [...(g.seen[list] ?? []).filter((id) => !ids.includes(id)), ...ids],
});

/** Fresh items first, in random order, then the ones played longest ago. */
export const dealFresh = <T extends { id: string }>(items: T[], seen: string[] = [], count: number, rng: Rng): T[] => {
  const fresh = shuffle(items.filter((x) => !seen.includes(x.id)), rng);
  const old = items.filter((x) => seen.includes(x.id)).sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id));
  return [...fresh, ...old].slice(0, count);
};

/* ------------------------------------------------------------------ *
 * The mock interview
 * ------------------------------------------------------------------ */

/** Difficulty per question, for ten; a short round takes every other one. */
const MOCK_LADDER: Record<MockLevel, Difficulty[]> = {
  easy: [0, 0, 0, 1, 1, 1, 1, 2, 2, 2],
  real: [0, 1, 1, 1, 2, 2, 2, 3, 3, 3],
  brutal: [1, 2, 2, 3, 3, 3, 4, 4, 4, 4],
};

export const mockLevels = (level: MockLevel, count: number): Difficulty[] => {
  const ladder = MOCK_LADDER[level];
  return Array.from({ length: count }, (_, i) => ladder[Math.floor((i * ladder.length) / count)]);
};

const mockPool = (topics: Topic[]): McqQuestion[] => QUESTION_POOL.filter((q) => topics.includes(q.topic) && !q.companies);

/** How many questions Ananya has on these topics. */
export const mockSize = (topics: Topic[]): number => mockPool(topics).length;

/** Questions on the chosen topics (fresh ones before those in `asked`), spread evenly between them, easiest first. Company classics stay with the companies. */
export const pickMock = (asked: string[], topics: Topic[], level: MockLevel, count: number, rng: Rng): string[] => {
  const pool = mockPool(topics);
  const picked: McqQuestion[] = [];
  const used = (t: Topic) => picked.filter((q) => q.topic === t).length;
  for (const tier of mockLevels(level, count)) {
    const left = pool.filter((q) => !picked.includes(q));
    if (!left.length) break;
    // The closest difficulty that any chosen topic still has.
    const gap = Math.min(...left.map((q) => Math.abs(q.tier - tier)));
    const near = left.filter((q) => Math.abs(q.tier - tier) === gap);
    const fewest = Math.min(...near.map((q) => used(q.topic)));
    const fair = near.filter((q) => used(q.topic) === fewest);
    picked.push(weightedPick(fair, (q) => (asked.includes(q.id) ? 0.05 : 1), rng) ?? fair[0]);
  }
  return picked.sort((a, b) => a.tier - b.tier).map((q) => q.id);
};

/** The behavioural question at the end: one that suits any company. */
export const pickMockHr = (asked: string[], rng: Rng, suits: (q: HrQuestion) => boolean = () => true): string => {
  const general = HR_QUESTIONS.filter((q) => !q.kinds && !q.q.includes('{co}') && suits(q));
  const fresh = general.filter((q) => !asked.includes(q.id));
  return sample(fresh.length ? fresh : general, rng).id;
};

/** Stars for a share of the points: 80%, 55% and 30%. */
export const starsForShare = (share: number): Stars => (share >= 0.8 ? 3 : share >= 0.55 ? 2 : share >= 0.3 ? 1 : 0);
