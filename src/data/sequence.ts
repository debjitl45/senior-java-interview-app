import type { Question } from './types';
import { DIFFICULTY_ORDER } from './types';

/**
 * How the bank is curated before the UI sees it.
 *
 * Ids are never deleted from the bank files, so saved progress and briefs stay
 * valid; curation happens here instead.
 */

/** Near-duplicates of a clearer question elsewhere (the kept one is named after each id). */
export const RETIRED_IDS = new Set<string>([
  'mod-3', //     col-2: HashMap internals
  'mod-8', //     mod-2: Foreign Function & Memory API
  'conc-4', //    conc-15: ReentrantLock, ReadWriteLock and StampedLock
  'conc-12', //   conc-3: CAS and lock-free algorithms
  'conc-6', //    conc-8: volatile and happens-before
  'conc-7', //    mod-6: structured concurrency
  'arch-3', //    arch-5: idempotency for payment APIs
  'spring-12', // spring-1: Spring AOP and self-invocation
  'per-11', //    arch-2: transactional outbox
  'jvm-4', //     jvm-10: classloader leaks
  'jvm-7', //     jvm-38: CDS, Leyden and CRaC
]);

/**
 * Deep internals that real interviews almost never ask. They stay for the
 * curious but are shown last, tagged, and left out of mock rounds.
 */
export const RARELY_ASKED_IDS = new Set<string>([
  ...['3', '6', '8', '11', '28', '29', '31', '32', '33', '36', '38', '39', '40', '41', '43'].map((n) => `jvm-${n}`),
  ...['44', '45', '46', '54', '55'].map((n) => `conc-${n}`),
  ...['46', '47', '48'].map((n) => `col-${n}`),
  ...['34', '38', '43', '44'].map((n) => `str-${n}`),
  ...['2', '29', '30', '31', '32', '34', '35', '37', '38', '40'].map((n) => `mod-${n}`),
  ...['2', '47', '50', '55'].map((n) => `spring-${n}`),
  ...['35', '40', '42'].map((n) => `per-${n}`),
  ...['40', '41', '43', '46'].map((n) => `arch-${n}`),
  ...['31', '34', '37', '38'].map((n) => `tst-${n}`),
  ...['37', '40'].map((n) => `sec-${n}`),
  ...['28', '29', '30', '33', '39'].map((n) => `prof-${n}`),
]);

/** Existing questions that belong in one of the newer, more specific domains. */
export const RECATEGORISED: Record<string, string> = {
  'arch-16': 'rest',
  'arch-8': 'rest',
  'arch-15': 'rest',
  'arch-27': 'rest',
  'arch-28': 'rest',
  'arch-23': 'rest',
  'arch-21': 'kafka',
  'arch-22': 'kafka',
  'arch-7': 'kafka',
  'arch-37': 'kafka',
  'spring-39': 'kafka',
  'prof-37': 'incidents',
  'prof-27': 'incidents',
};

/** Apply retirement, recategorisation and the rarely-asked flag. */
export const curate = (qs: Question[]): Question[] =>
  qs
    .filter((q) => !RETIRED_IDS.has(q.id))
    .map((q) => ({
      ...q,
      categoryId: RECATEGORISED[q.id] ?? q.categoryId,
      ...(RARELY_ASKED_IDS.has(q.id) ? { rarelyAsked: true } : {}),
    }));

/** 0 = Core … 4 = Master; rarely asked questions sink below everything. */
export const tierOf = (q: Question): number =>
  q.rarelyAsked ? DIFFICULTY_ORDER.length : DIFFICULTY_ORDER.indexOf(q.difficulty);

/**
 * Order the bank so practice ramps up: every Core question first, then Solid,
 * and so on, with rarely asked internals at the very end. Within a tier the
 * domains take turns (in `categoryOrder`), so the first screen mixes
 * Collections, Threads, Spring, REST… instead of starting with a wall of GC.
 * Each domain keeps its authored order inside a tier.
 */
export const sequence = (qs: Question[], categoryOrder: string[]): Question[] => {
  const rank = (id: string) => {
    const i = categoryOrder.indexOf(id);
    return i === -1 ? categoryOrder.length : i;
  };
  const tiers = new Map<number, Map<string, Question[]>>();
  for (const q of qs) {
    const t = tierOf(q);
    const byCat = tiers.get(t) ?? new Map<string, Question[]>();
    const list = byCat.get(q.categoryId) ?? [];
    list.push(q);
    byCat.set(q.categoryId, list);
    tiers.set(t, byCat);
  }

  const out: Question[] = [];
  for (const t of [...tiers.keys()].sort((a, b) => a - b)) {
    const queues = [...tiers.get(t)!.entries()]
      .sort(([a], [b]) => rank(a) - rank(b))
      .map(([, list]) => list);
    for (let i = 0; queues.some((q) => i < q.length); i++) {
      for (const queue of queues) if (i < queue.length) out.push(queue[i]);
    }
  }
  return out;
};

/** Easy → hard, for anything that shows a hand-picked set (mock rounds). */
export const byDifficulty = (a: Question, b: Question): number => tierOf(a) - tierOf(b);
