/**
 * Missions: the playable versions of the weekly activities. The UI runs the
 * puzzle and reports a star rating; the engine turns stars into stats and XP.
 */
import type { GameState, StatEffects } from '../types';
import { ACTIVITIES } from '../data/progression';
import { getMission, missionsFor, type Mission, type MissionActivity, type MissionStep, type Stars } from '../data/missions';
import { getCompany } from '../data/companies';
import { INVITE_TTL, weightedPick, type Rng } from './core';
import { applyEffects, describeEffects, gainXp, hasPerk } from './stats';
import { makeMail, pickInbound, withCompany } from './jobs';
import type { ActionResult } from './actions';

/** Points available per step: every objective is scored 0–2. */
export const STEP_POINTS = 2;

export const missionMaxPoints = (m: Mission): number => m.steps.length * STEP_POINTS;

/** 90%+ of the points is three stars; under 30% is a failed mission. */
export const starsFor = (points: number, max: number): Stars => {
  const r = max > 0 ? points / max : 0;
  return r >= 0.9 ? 3 : r >= 0.6 ? 2 : r >= 0.3 ? 1 : 0;
};

/** Wrong taps an order step tolerates unless it sets its own allowance. */
export const DEFAULT_ALLOWED_MISTAKES = 2;

/** Order steps: a clean run scores 2, up to the allowed number of wrong taps 1, more 0. */
export const orderPoints = (mistakes: number, allowed = DEFAULT_ALLOWED_MISTAKES): number =>
  mistakes === 0 ? 2 : mistakes <= allowed ? 1 : 0;

/** Spot steps: first tap 2, second tap 1, otherwise 0. */
export const spotPoints = (wrongTaps: number): number => (wrongTaps === 0 ? 2 : wrongTaps === 1 ? 1 : 0);

export const stepCount = (m: Mission, kind: MissionStep['kind']): number => m.steps.filter((s) => s.kind === kind).length;

/** Base rewards by star rating. Energy is the price of showing up, whatever the result. */
const REWARDS: Record<MissionActivity, Record<Stars, StatEffects>> = {
  grind: {
    0: { skill: 1, energy: -12, sanity: -5 },
    1: { skill: 3, energy: -12, sanity: -3 },
    2: { skill: 5, energy: -12, sanity: -1 },
    3: { skill: 7, energy: -12, sanity: 2 },
  },
  impress: {
    0: { reputation: -2, energy: -10, sanity: -4 },
    1: { reputation: 3, energy: -10, sanity: -2 },
    2: { reputation: 6, skill: 1, energy: -10 },
    3: { reputation: 9, skill: 2, energy: -10, sanity: 2 },
  },
  network: {
    0: { network: 1, energy: -6, sanity: -2 },
    1: { network: 3, charisma: 1, energy: -6 },
    2: { network: 5, charisma: 2, energy: -6 },
    3: { network: 8, charisma: 3, energy: -6 },
  },
  present: {
    0: { charisma: -1, reputation: -1, energy: -6, sanity: -4 },
    1: { charisma: 2, energy: -6 },
    2: { charisma: 4, reputation: 2, energy: -6 },
    3: { charisma: 6, reputation: 4, energy: -6, sanity: 2 },
  },
};

const XP: Record<Stars, number> = { 0: 4, 1: 8, 2: 12, 3: 16 };

/** Rewards for a mission result, with perks applied. */
export const missionEffects = (g: GameState, activity: MissionActivity, stars: Stars): StatEffects => {
  const e = { ...REWARDS[activity][stars] };
  if (activity === 'grind' && hasPerk(g, 'monk') && stars > 0) e.skill = (e.skill ?? 0) + 2;
  if (activity === 'network' && hasPerk(g, 'connector') && stars > 0) e.network = (e.network ?? 0) + 3;
  return e;
};

export const missionXp = (stars: Stars): number => XP[stars];

/** Chance that a three-star networking mission turns into an interview invite. */
export const NETWORK_INVITE_CHANCE = 0.5;

/**
 * The next mission for an activity: unseen ones first, LeetCode weighted by
 * Sachin's skill so beginners meet Easy problems and strong players meet Hard
 * ones. Once everything has been played, the least recently played comes back.
 */
export const pickMission = (g: GameState, activity: MissionActivity, rng: Rng): Mission => {
  const all = missionsFor(activity);
  const seen = g.seen.missions ?? [];
  const fresh = all.filter((m) => !seen.includes(m.id));
  if (!fresh.length) {
    const order = (m: Mission) => seen.lastIndexOf(m.id);
    return [...all].sort((a, b) => order(a) - order(b))[0];
  }
  const skill = g.stats.skill;
  const weight = (m: Mission) => {
    if (activity !== 'grind') return 1;
    if (m.level === 'Easy') return skill < 50 ? 4 : skill < 70 ? 2 : 1;
    if (m.level === 'Medium') return skill < 45 ? 1 : 3;
    return skill < 55 ? 0.3 : skill < 70 ? 1 : 2.5;
  };
  return weightedPick(fresh, weight, rng) ?? fresh[0];
};

const STAR_LABEL = ['✗ failed', '★', '★★', '★★★'];

/** Spends the action point and pays out the result of a finished mission. */
export const completeMission = (g: GameState, missionId: string, stars: Stars, rng: Rng): ActionResult => {
  const m = getMission(missionId);
  if (!m || g.phase !== 'hub') return { g };
  if (g.ap < 1) return { g, note: 'No action points left. End the week to recharge.', tone: 'bad' };
  const a = ACTIVITIES[m.activity];
  const { stats, applied } = applyEffects(g, missionEffects(g, m.activity, stars));
  const seen = (g.seen.missions ?? []).filter((id) => id !== m.id);
  let next: GameState = {
    ...g,
    stats,
    ap: g.ap - 1,
    activities: [...g.activities, m.activity],
    seen: { ...g.seen, missions: [...seen, m.id] },
  };
  let note = `${a.emoji} ${m.title} · ${STAR_LABEL[stars]} · ${describeEffects(applied) || 'no change'}`;

  if (m.activity === 'network' && stars === 3 && !g.notice && rng() < NETWORK_INVITE_CHANCE) {
    const cid = pickInbound(next, rng, ['A', 'B']);
    if (cid) {
      next = {
        ...next,
        mails: [...next.mails, makeMail(next, { week: next.week, kind: 'invite', company: cid, status: 'open', expiresWeek: next.week + INVITE_TTL })],
        companies: withCompany(next, cid, { status: 'invited' }),
      };
      note = `\u{1F91D} Your network came through: ${getCompany(cid).name} sent an interview invite!`;
    }
  }
  return { g: gainXp(next, missionXp(stars), rng), note, tone: stars >= 2 ? 'good' : stars === 1 ? 'neutral' : 'bad' };
};
