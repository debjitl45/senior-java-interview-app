import type { ActivityId, GameState, PerkId, SpendKind, StatEffects, StatGate, StatKey, Stats } from '../types';
import { ACTIVITIES, LEVEL_XP, PERK_IDS } from '../data/progression';
import { STATS } from '../data/cast';
import { BROKE_LINES } from '../data/broke';
import { BASE_AP, PAYDAY_EVERY, clamp, formatMoney, round1, sample, shuffle, type Rng } from './core';

/** "+4 Skill, −12 Energy, −₹2k" */
export const describeEffects = (e: StatEffects): string =>
  (Object.keys(e) as StatKey[])
    .filter((k) => e[k])
    .map((k) => {
      const v = e[k] ?? 0;
      const sign = v > 0 ? '+' : '−';
      return k === 'money' ? `${sign}${formatMoney(Math.abs(v))}` : `${sign}${Math.abs(v)} ${STATS[k].short}`;
    })
    .join(', ');

export const hasPerk = (g: GameState, p: PerkId) => g.perks.includes(p);

/** A called-off wedding takes weeks to get over. */
export const heartbroken = (g: GameState): boolean => (g.love?.heartbrokenUntil ?? 0) >= g.week;

export const apPerWeek = (g: GameState) => BASE_AP + (hasPerk(g, 'night_owl') ? 1 : 0) - (heartbroken(g) ? 1 : 0);

/** Romance counts as "on" once started, until a split. */
export const romanceActive = (g: GameState) => g.flags.includes('romance') && !g.flags.includes('romance_split');

export const meetsGate = (g: GameState, gate?: StatGate) => !gate || g.stats[gate.stat] >= gate.min;

/**
 * What one more point costs. The first half of a stat is quick; the last stretch to 100 takes
 * weeks of doing little else. Energy is a budget and money is money, so neither gets harder.
 */
const CLIMB: [below: number, cost: number][] = [
  [50, 1],
  [65, 1.5],
  [80, 2.25],
  [90, 3.5],
  [100, 5],
];
const ROMANCE_CLIMB: [below: number, cost: number][] = [
  [60, 1],
  [80, 1.5],
  [100, 2],
];

/** How far a gain really gets, starting from the current value. */
export const climb = (k: StatKey, from: number, gain: number): number => {
  if (k === 'energy' || k === 'money') return gain;
  const steps = k === 'romance' ? ROMANCE_CLIMB : CLIMB;
  let left = gain;
  let v = from;
  while (v < 100) {
    const cost = steps.find(([below]) => v < below)![1];
    if (left < cost / 2) break;
    left -= cost;
    v++;
  }
  return v - from;
};

/** What a stat change really does: perks soften losses, and gains shrink near the top. */
export const adjustEffects = (g: GameState, e: StatEffects): StatEffects => {
  const out: StatEffects = {};
  for (const k of Object.keys(e) as StatKey[]) {
    let d = e[k] ?? 0;
    if (k === 'sanity' && d < 0 && hasPerk(g, 'zen')) d = Math.round(d * 0.7);
    if (k === 'reputation' && d < 0 && hasPerk(g, 'teflon')) d = Math.round(d * 0.7);
    if (k === 'money' && d < 0 && hasPerk(g, 'frugal')) d = round1(d * 0.5);
    if (d > 0) d = climb(k, g.stats[k], d);
    if (d) out[k] = d;
  }
  return out;
};

/** Applies (perk-adjusted) effects and reports what actually changed after clamping. */
export const applyEffects = (g: GameState, e: StatEffects): { stats: Stats; applied: StatEffects } => {
  const stats = { ...g.stats };
  const applied: StatEffects = {};
  const adjusted = adjustEffects(g, e);
  for (const k of Object.keys(adjusted) as StatKey[]) {
    const before = stats[k];
    stats[k] = k === 'money' ? round1(before + (adjusted[k] ?? 0)) : clamp(before + (adjusted[k] ?? 0));
    const change = round1(stats[k] - before);
    if (change) applied[k] = change;
  }
  return { stats, applied };
};

/** Stats that fade when a week goes by without using them, and the activity that keeps each one sharp. */
const PRACTICE: [StatKey, ActivityId][] = [
  ['skill', 'grind'],
  ['charisma', 'present'],
  ['reputation', 'impress'],
  ['network', 'network'],
];
export const RUST_FROM = 75;

/** What a week without the matching activity costs: 1 point from 75, 2 from 85. */
export const rust = (g: GameState): StatEffects => {
  const out: StatEffects = {};
  for (const [k, activity] of PRACTICE) {
    const v = g.stats[k];
    if (v < RUST_FROM || g.activities.includes(activity)) continue;
    out[k] = v >= 85 ? -2 : -1;
  }
  return out;
};

export const mergeEffects = (a: StatEffects, b: StatEffects): StatEffects => {
  const out: StatEffects = { ...a };
  for (const k of Object.keys(b) as StatKey[]) out[k] = round1((out[k] ?? 0) + (b[k] ?? 0));
  return out;
};

/** Effects of a weekly activity once perks are taken into account. */
export const activityEffects = (g: GameState, id: ActivityId): StatEffects => {
  const base = { ...ACTIVITIES[id].effects };
  if (id === 'grind' && hasPerk(g, 'monk')) base.skill = (base.skill ?? 0) + 2;
  if (id === 'network' && hasPerk(g, 'connector')) base.network = (base.network ?? 0) + 3;
  return base;
};

/* ------------------------------------------------------------------ *
 * Wallet: anything with a price goes through these
 * ------------------------------------------------------------------ */

/** Adds a price tag (₹ thousands) to a set of effects. */
export const withCost = (e: StatEffects, cost = 0): StatEffects => (cost ? { ...e, money: (e.money ?? 0) - cost } : e);

/** What Sachin really pays, after perks. */
export const priceOf = (g: GameState, cost = 0): number => -(adjustEffects(g, { money: -cost }).money ?? 0);

/** Free things are always affordable, even in debt. */
export const canAfford = (g: GameState, cost = 0): boolean => !cost || g.stats.money >= priceOf(g, cost);

/** How many times the week has to end before the next salary. */
export const weeksToPayday = (g: GameState): number => PAYDAY_EVERY - (g.week % PAYDAY_EVERY);

/** The joke, then the facts: price, balance and when money comes next. */
export const brokeNote = (g: GameState, what: string, cost: number, kind: SpendKind, rng: Rng): string => {
  const weeks = weeksToPayday(g);
  return `\u{1F4B8} ${sample(BROKE_LINES[kind], rng)} ${what} costs ${formatMoney(priceOf(g, cost))}, you have ${formatMoney(g.stats.money)}. Payday in ${weeks} week${weeks === 1 ? '' : 's'}.`;
};

/* ------------------------------------------------------------------ *
 * XP and levels
 * ------------------------------------------------------------------ */

export const levelForXp = (xp: number): number => {
  let level = 1;
  for (let i = 0; i < LEVEL_XP.length; i++) if (xp >= LEVEL_XP[i]) level = i + 1;
  return level;
};

export const levelProgress = (xp: number): { level: number; pct: number; next: number | null } => {
  const level = levelForXp(xp);
  const cur = LEVEL_XP[level - 1];
  const next = LEVEL_XP[level];
  return next === undefined ? { level, pct: 1, next: null } : { level, pct: (xp - cur) / (next - cur), next };
};

const rollPerkChoices = (owned: PerkId[], rng: Rng): PerkId[] =>
  shuffle(PERK_IDS.filter((p) => !owned.includes(p)), rng).slice(0, 3);

/** Adds XP; any level-ups queue a perk pick (three random perks not yet owned). */
export const gainXp = (g: GameState, amount: number, rng: Rng): GameState => {
  const xp = g.xp + Math.max(0, Math.round(amount));
  const level = levelForXp(xp);
  const ups = level - g.level;
  if (ups <= 0) return { ...g, xp };
  const choices = g.perkChoices.length ? g.perkChoices : rollPerkChoices(g.perks, rng);
  return {
    ...g,
    xp,
    level,
    pendingPicks: choices.length ? g.pendingPicks + ups : 0,
    perkChoices: choices,
  };
};

export const pickPerk = (g: GameState, perk: PerkId, rng: Rng): GameState => {
  if (!g.perkChoices.includes(perk)) return g;
  const perks = [...g.perks, perk];
  const pendingPicks = Math.max(0, g.pendingPicks - 1);
  const perkChoices = pendingPicks > 0 ? rollPerkChoices(perks, rng) : [];
  const next = { ...g, perks, pendingPicks: perkChoices.length ? pendingPicks : 0, perkChoices };
  // Night Owl pays out immediately for the current week.
  return perk === 'night_owl' ? { ...next, ap: next.ap + 1 } : next;
};
