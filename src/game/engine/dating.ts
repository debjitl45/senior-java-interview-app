/**
 * Love life: the dating app, the first date, and what a week with or without
 * a date does to the relationship. Pure functions, like the rest of the engine.
 */
import type { ActivityPlan, CastId, DatingMatch, DatingState, GameState, RecapLine, Scenario, StatEffects } from '../types';
import { ACTIVITIES } from '../data/progression';
import { CAST } from '../data/cast';
import {
  APP_NAME,
  BREAKUP_LINES,
  EXPIRED_BROKE_LINES,
  EXPIRED_LINES,
  GHOST_LINES,
  MISSED_BROKE_LINES,
  MISSED_LINES,
  NO_AGAIN_LINES,
  NO_FIRST_LINES,
  NO_LINES,
  PROFILES,
  getProfile,
  type DatingProfile,
  type OpenerGrade,
} from '../data/dating';
import { clamp, sample, shuffle, type Rng } from './core';
import { applyEffects, brokeNote, canAfford, describeEffects, gainXp, romanceActive, withCost } from './stats';
import { romanceOutcome } from './endings';
import { withStory } from './stories';
import type { StoryPool } from '../data/stories';
import type { ActionResult } from './actions';

export const DECK_SIZE = 6;
export const LIKES_PER_WEEK = 3;
/** Weeks a match waits for a first date. */
export const MATCH_TTL = 2;
/** Dates per week, the first one included. */
export const DATES_PER_WEEK = 2;
/** Romance lost in a week without a date. A new match has less patience than Riya. */
export const MISSED_DATE = { riya: 3, match: 6 };
/** Someone from the app stops replying when Romance ends a week below this. */
export const GHOST_BELOW = 10;

const EMPTY: DatingState = { week: 0, deck: [], likesLeft: 0, matches: [], seen: [], partner: null };

export const datingOf = (g: GameState): DatingState => g.dating ?? EMPTY;

/* ------------------------------------------------------------------ *
 * Who is it?
 * ------------------------------------------------------------------ */

/** Current partner, or the last one after a split. Saves from before the app can only mean Riya. */
export const partnerId = (g: GameState): CastId => g.dating?.partner ?? 'riya';
export const partnerName = (g: GameState): string => CAST[partnerId(g)].name;

/** True while Sachin is with someone he met on the app. */
export const seeingMatch = (g: GameState): boolean => romanceActive(g) && !!g.dating?.partner;

export const datesThisWeek = (g: GameState): number => g.activities.filter((a) => a === 'date').length;

/** Puts the partner's name into game text. */
export const withHer = (text: string, name: string): string => text.split('{her}').join(name);

/** A love-life scene with the real person in it instead of the `match` stand-in. No partner from the app means Riya. */
export const castScenario = (s: Scenario, partner: CastId | null): Scenario => {
  if (!s.requires?.some((f) => f === 'seeing_match' || f === 'partnered')) return s;
  const id = partner ?? 'riya';
  const t = (x: string) => withHer(x, CAST[id].name);
  return {
    ...s,
    location: t(s.location),
    briefing: t(s.briefing),
    prompt: t(s.prompt),
    dialogue: s.dialogue.map((d) => ({ ...d, who: d.who === 'match' ? id : d.who, line: t(d.line) })),
    choices: s.choices.map((c) => ({ ...c, text: t(c.text), outcome: t(c.outcome), lesson: t(c.lesson) })),
    timeout: { ...s.timeout, outcome: t(s.timeout.outcome), lesson: t(s.timeout.lesson) },
  };
};

/** Where the relationship stands. "Engaged" and "Together" match the endings. */
export const loveStage = (g: GameState): string => {
  const r = g.stats.romance;
  if (g.flags.includes('engaged')) return romanceOutcome(g) === 'engaged' ? 'Engaged 💍' : 'Engaged, on thin ice';
  if (r >= 65 && g.flags.includes('romance_serious')) return 'Meet-the-parents serious';
  return r >= 45 ? 'Together' : r >= 25 ? 'Seeing each other' : r >= 16 ? 'Early days' : 'Hanging by a thread';
};

/* ------------------------------------------------------------------ *
 * Finding the app: it's an Easter egg
 * ------------------------------------------------------------------ */

const APP_FLAG = 'app_unlocked';

/** Hidden until Sachin finds it or needs it. Anyone who has already used it keeps it. */
export const appUnlocked = (g: GameState): boolean => g.flags.includes(APP_FLAG) || !!g.dating?.partner || !!g.dating?.seen.length;

/** The secret way in, open from week 1: he kept retrying. */
export const unlockApp = (g: GameState): ActionResult =>
  appUnlocked(g)
    ? { g }
    : { g: { ...g, flags: [...g.flags, APP_FLAG] }, note: `\u{1F95A} Easter egg! Vikram sent a link: “Bro. There’s an app for this.” ${APP_NAME} is installed.`, tone: 'good' };

/* ------------------------------------------------------------------ *
 * Matching
 * ------------------------------------------------------------------ */

/** Savings as a 0-100 score. The first few thousands help the most: ₹15k → 39, ₹50k → 71, ₹1L → 100. */
export const walletScore = (money: number): number => Math.round(Math.sqrt(clamp(money) / 100) * 100);

const CHARM_WEIGHT = { charm: 0.8, both: 0.5, plans: 0.25 } as const;

/** Chance that she likes him back: charisma and savings, weighed by what she cares about. */
export const matchChance = (g: GameState, p: DatingProfile): number => {
  const w = CHARM_WEIGHT[p.into];
  const score = g.stats.charisma * w + walletScore(g.stats.money) * (1 - w);
  return clamp(0.5 + (score - p.bar) / 50, 0.05, 0.95);
};

export const oddsLabel = (chance: number): { label: string; tone: 'good' | 'mid' | 'low' } =>
  chance >= 0.65 ? { label: 'Good odds', tone: 'good' } : chance >= 0.35 ? { label: 'Could happen', tone: 'mid' } : { label: 'Long shot', tone: 'low' };

/** Cards left in a session that still has likes to spend. */
export const deckOpen = (g: GameState): boolean => {
  const d = datingOf(g);
  return appUnlocked(g) && !romanceActive(g) && d.week === g.week && d.deck.length > 0 && d.likesLeft > 0;
};

/** One new session a week, and only while single. */
export const canSwipe = (g: GameState): boolean => appUnlocked(g) && !romanceActive(g) && datingOf(g).week !== g.week;

/** Spends an action point on a fresh deck. */
export const openApp = (g: GameState, rng: Rng): ActionResult => {
  if (!canSwipe(g)) return { g };
  if (g.ap < 1) return { g, note: 'No action points left. Even swiping takes energy.', tone: 'bad' };
  const d = datingOf(g);
  const taken = new Set<CastId>([...d.matches.map((m) => m.id), ...(d.partner ? [d.partner] : [])]);
  const free = shuffle(PROFILES.filter((p) => !taken.has(p.id)), rng);
  // New faces first; once everybody has been shown, the old ones come round again.
  const deck = [...free.filter((p) => !d.seen.includes(p.id)), ...free.filter((p) => d.seen.includes(p.id))].slice(0, DECK_SIZE).map((p) => p.id);
  const next: GameState = {
    ...g,
    ap: g.ap - 1,
    dating: { ...d, week: g.week, deck: shuffle(deck, rng), likesLeft: LIKES_PER_WEEK, seen: [...new Set([...d.seen, ...deck])] },
  };
  return { g: gainXp(next, 4, rng) };
};

/** Swipes the top card. A match shows up in `dating.matches`. */
export const swipe = (g: GameState, id: CastId, like: boolean, rng: Rng): ActionResult => {
  const d = datingOf(g);
  const p = getProfile(id);
  if (!p || !deckOpen(g) || d.deck[0] !== id) return { g };
  const matched = like && rng() < matchChance(g, p);
  return {
    g: {
      ...g,
      dating: {
        ...d,
        deck: d.deck.slice(1),
        likesLeft: d.likesLeft - (like ? 1 : 0),
        matches: matched ? [...d.matches, { id, expiresWeek: g.week + MATCH_TTL }] : d.matches,
      },
    },
  };
};

/** The first message. A great one earns a little charisma; a terrible one ends it there. */
export const sendOpener = (g: GameState, id: CastId, grade: OpenerGrade): ActionResult => {
  const d = datingOf(g);
  const m = d.matches.find((x) => x.id === id);
  if (!m || m.opener) return { g };
  if (grade === 'bad') return { g: { ...g, dating: { ...d, matches: d.matches.filter((x) => x.id !== id) } } };
  const stats = grade === 'best' ? applyEffects(g, { charisma: 1 }).stats : g.stats;
  return { g: { ...g, stats, dating: { ...d, matches: d.matches.map((x) => (x.id === id ? { ...x, opener: grade } : x)) } } };
};

/* ------------------------------------------------------------------ *
 * Dates
 * ------------------------------------------------------------------ */

/** Matches Sachin can still do something about. */
export const openMatches = (g: GameState): DatingMatch[] => (romanceActive(g) ? [] : datingOf(g).matches);

/** She has turned him down this week already. */
export const saidNo = (g: GameState, id: CastId): boolean => !!g.saidNo?.includes(id);

/** A nicer evening is a little harder to refuse. */
const planPull = (plan: ActivityPlan) => (plan.cost >= 5 ? 0.08 : 0);

/** Chance that his partner says yes: how things are going, charisma, and whether they've just met. */
export const yesChance = (g: GameState, plan: ActivityPlan = ACTIVITIES.date.plans![0]): number =>
  clamp(0.6 + g.stats.romance / 300 + (g.stats.charisma - 50) / 250 + planPull(plan) - (datesThisWeek(g) ? 0.25 : 0), 0.2, 0.95);

/** Chance that a match agrees to meet: mostly the first message, then charisma. */
export const firstYesChance = (g: GameState, m: DatingMatch, plan: ActivityPlan = ACTIVITIES.date.plans![0]): number =>
  clamp((m.opener === 'best' ? 0.72 : 0.5) + (g.stats.charisma - 50) / 200 + planPull(plan), 0.2, 0.92);

export const moodLabel = (chance: number): string =>
  chance >= 0.75 ? 'She’ll probably say yes' : chance >= 0.5 ? 'Could go either way' : 'Don’t get your hopes up';

/** A no costs a little pride, but no money and no action point. She can be asked again next week. */
const turnedDown = (g: GameState, id: CastId, lines: string[], pool: StoryPool, rng: Rng): ActionResult => {
  const { stats, applied } = applyEffects(g, { sanity: -2 });
  const line = sample(lines, rng);
  const res: ActionResult = {
    g: { ...g, stats, saidNo: [...(g.saidNo ?? []), id] },
    note: `\u{1F648} ${CAST[id].name}: ${line} Sanity −2. Try again next week.`,
    tone: 'bad',
  };
  return withStory(res, pool, rng, { who: id, line, effects: applied });
};

/** Rules that stop a date before she's even asked. */
const dateBlocked = (g: GameState, id: CastId): ActionResult | null => {
  if (datesThisWeek(g) >= DATES_PER_WEEK) return { g, note: '\u{1F6A6} 429: Too Many Dates. Two a week is the limit.', tone: 'bad' };
  if (saidNo(g, id)) return { g, note: `${CAST[id].name} has already said no this week. Asking again won’t help.`, tone: 'bad' };
  return null;
};

export const partnerBlocked = (g: GameState): ActionResult | null => dateBlocked(g, partnerId(g));

/** Asks the partner out. Null means she said yes. */
export const askPartner = (g: GameState, plan: ActivityPlan, rng: Rng): ActionResult | null => {
  if (rng() < yesChance(g, plan)) return null;
  return datesThisWeek(g) ? turnedDown(g, partnerId(g), NO_AGAIN_LINES, 'no-again', rng) : turnedDown(g, partnerId(g), NO_LINES, 'no', rng);
};

/** Flags that belong to one relationship, and scenes that every relationship gets a chance at. */
const LOVE_FLAGS = ['romance', 'romance_split', 'romance_serious', 'engaged'];
const MILESTONES = ['um_delete', 'the_proposal'];

/** Romance before the first date's own effects. */
const SPARK = { best: 14, okay: 8 };

/** What ending it costs Sachin. Riya still works two bays away, and an engagement comes with relatives. */
export const breakupCost = (g: GameState): StatEffects =>
  g.flags.includes('engaged') ? { sanity: -12, reputation: -4 } : seeingMatch(g) ? { sanity: -5 } : { sanity: -6, reputation: -3 };

/** Sachin ends the relationship. He's single right away, and the app is there if it wasn't before. */
export const breakUp = (g: GameState, rng: Rng): ActionResult => {
  if (!romanceActive(g) || g.phase !== 'hub') return { g };
  const { stats, applied } = applyEffects(g, breakupCost(g));
  const found = !appUnlocked(g);
  const next: GameState = {
    ...g,
    stats: { ...stats, romance: 0 },
    flags: [...g.flags.filter((f) => !LOVE_FLAGS.includes(f)), 'romance_split', ...(found ? [APP_FLAG] : [])],
  };
  const app = found ? ` Vikram has already sent a link: ${APP_NAME} is installed.` : '';
  const line = withHer(sample(BREAKUP_LINES, rng), partnerName(g));
  const res: ActionResult = { g: next, note: `\u{1F494} ${line} ${describeEffects(applied)}.${app}`, tone: 'neutral' };
  return withStory(res, 'breakup', rng, { who: partnerId(g), line, effects: applied, news: app.trim() || undefined });
};

/** The first date: she has to agree, it has to be paid for, and it starts the relationship. */
export const firstDate = (g: GameState, id: CastId, rng: Rng, planId?: string): ActionResult => {
  const m = openMatches(g).find((x) => x.id === id);
  if (!m?.opener) return { g };
  if (g.ap < 1) return { g, note: 'No action points left. End the week first; she’ll wait a little.', tone: 'bad' };
  const blocked = dateBlocked(g, id);
  if (blocked) return blocked;
  const plans = ACTIVITIES.date.plans!;
  const plan = plans.find((p) => p.id === planId) ?? plans[0];
  if (!canAfford(g, plan.cost)) return { g, note: brokeNote(g, plan.name, plan.cost, 'date', rng), tone: 'bad' };
  if (rng() >= firstYesChance(g, m, plan)) return turnedDown(g, id, NO_FIRST_LINES, 'no-first', rng);
  const name = CAST[id].name;
  // A new story: whatever was left from the last one doesn't carry over.
  const clean: GameState = { ...g, stats: { ...g.stats, romance: 0 } };
  const { stats, applied } = applyEffects(clean, withCost({ ...plan.effects, romance: SPARK[m.opener] + (plan.effects.romance ?? 0) }, plan.cost));
  const next: GameState = {
    ...clean,
    stats,
    ap: g.ap - 1,
    activities: [...g.activities, 'date'],
    flags: [...g.flags.filter((f) => !LOVE_FLAGS.includes(f)), 'romance'],
    seen: { ...g.seen, scenarios: g.seen.scenarios.filter((s) => !MILESTONES.includes(s)) },
    dating: { ...datingOf(g), deck: [], likesLeft: 0, matches: [], partner: id },
  };
  const xp = plan.xp + 10;
  const res: ActionResult = { g: gainXp(next, xp, rng), note: `❤️ First date with ${name}: ${describeEffects(applied)}. You two are seeing each other!`, tone: 'good' };
  return withStory(res, plan.id === 'rooftop' ? 'first-rooftop' : 'first-cafe', rng, { who: id, effects: applied, xp, news: `❤️ You and ${name} are seeing each other!` });
};

/** Something started with Riya: the app has done its job (or lost). */
export const leaveApp = (g: GameState): GameState => (g.dating ? { ...g, dating: { ...g.dating, deck: [], likesLeft: 0, matches: [], partner: null } } : g);

/* ------------------------------------------------------------------ *
 * The end of the week
 * ------------------------------------------------------------------ */

export interface LoveWeek {
  effects: StatEffects;
  lines: RecapLine[];
  flags: string[];
  dating?: DatingState;
}

/** What the week did to the love life. `next` is the week that is about to start. */
export const loveWeek = (g: GameState, next: number, rng: Rng): LoveWeek => {
  const out: LoveWeek = { effects: {}, lines: [], flags: g.flags, dating: g.dating };
  const cheapest = ACTIVITIES.date.plans![0].cost;
  const broke = !canAfford(g, cheapest);

  if (romanceActive(g)) {
    const name = partnerName(g);
    const fromApp = seeingMatch(g);
    // Asking counts: a busy week on her side costs nothing.
    const tried = g.activities.includes('date') || saidNo(g, partnerId(g));
    const drop = tried ? 0 : fromApp ? MISSED_DATE.match : MISSED_DATE.riya;
    if (fromApp && g.stats.romance - drop < GHOST_BELOW) {
      return {
        ...out,
        effects: { romance: -drop, sanity: -4 },
        flags: [...g.flags.filter((f) => f !== 'romance'), 'romance_split'],
        lines: [{ emoji: '\u{1F47B}', text: `${withHer(sample(GHOST_LINES, rng), name)} Sanity −4.`, tone: 'bad' }],
      };
    }
    if (drop) {
      const why = withHer(sample(broke ? MISSED_BROKE_LINES : MISSED_LINES, rng), name);
      out.effects.romance = -drop;
      const warn = fromApp && g.stats.romance - drop < GHOST_BELOW + MISSED_DATE.match ? ' One more week like this and she’s gone.' : '';
      out.lines.push({ emoji: broke ? '\u{1F4B8}' : '\u{1F4AD}', text: `${why}: romance −${drop}.${warn}`, tone: warn ? 'bad' : 'neutral' });
    }
    return out;
  }

  const lapsed = datingOf(g).matches.filter((m) => m.expiresWeek < next);
  if (g.dating && lapsed.length) {
    out.dating = { ...g.dating, matches: g.dating.matches.filter((m) => m.expiresWeek >= next) };
    for (const m of lapsed) out.lines.push({ emoji: '\u{1F494}', text: withHer(sample(broke ? EXPIRED_BROKE_LINES : EXPIRED_LINES, rng), CAST[m.id].name), tone: 'neutral' });
  }
  // The story's way in: something with Riya ended, or never started.
  if (!appUnlocked(g) && (g.flags.includes('romance_split') || g.history.decisions.some((d) => d.scenarioId === 'meet_cute'))) {
    out.flags = [...out.flags, APP_FLAG];
    out.lines.push({ emoji: '\u{1F4F2}', text: `Vikram sent a link: “Bro. There’s an app for this.” ${APP_NAME} is now on your Home tab.`, tone: 'good' });
  }
  return out;
};
