import type {
  BuffId,
  Company,
  CompanyId,
  CompanyKind,
  Difficulty,
  GameState,
  InterviewSession,
  LifelineKind,
  LifelineUse,
  Mail,
  McqQuestion,
  PressureKind,
  ReactionBucket,
  StatEffects,
  Tier,
} from '../types';
import { getCompany } from '../data/companies';
import { QUESTION_POOL, getQuestion } from '../data/questions';
import { HR_QUESTIONS, getHrQuestion } from '../data/hr';
import { LETTERS, PASS_MARK, ROUND_LENGTH, clamp, round1, sample, shuffle, weightedPick, type Rng } from './core';
import { hasPerk } from './stats';

/** A clock on everything except the boss questions. */
export const TIERS: { label: string; seconds: number | null }[] = [
  { label: 'Warm-up', seconds: 45 },
  { label: 'Easy', seconds: 45 },
  { label: 'Medium', seconds: 60 },
  { label: 'Hard', seconds: 75 },
  { label: 'Boss', seconds: null },
];

/** Round 1 (tech screen) is the first five questions; round 2 (bar raiser) the rest. */
export const ROUND_SPLIT = 5;

/**
 * What each kind of company really asks, question by question. Product giants open at medium.
 * Banks allow a couple of easy ones, then climb. Service companies are half easy, half medium
 * with a few hard ones at the end.
 */
const KIND_LEVELS: Record<CompanyKind, Difficulty[]> = {
  product: [2, 2, 2, 3, 3, 3, 3, 3, 4, 4],
  bank: [1, 1, 2, 2, 2, 2, 3, 3, 3, 3],
  startup: [1, 2, 2, 2, 2, 3, 3, 3, 3, 4],
  telecom: [1, 1, 2, 2, 2, 2, 2, 3, 3, 3],
  service: [0, 1, 1, 1, 2, 2, 2, 2, 3, 3],
  lala: [0, 0, 1, 1, 2, 2, 3, 3, 4, 4],
};

/** Companies whose loop is harder or easier than their neighbours'. */
const COMPANY_LEVELS: Partial<Record<CompanyId, Difficulty[]>> = {
  goldmine: [1, 2, 2, 2, 3, 3, 3, 3, 4, 4],
  hpacket: [2, 2, 2, 2, 2, 3, 3, 3, 3, 4],
  salesfarce: [2, 2, 2, 2, 3, 3, 3, 3, 3, 4],
  paytym: [1, 1, 2, 2, 2, 2, 3, 3, 3, 3],
};

/** The difficulty of each question. A headhunted candidate gets everything one level up. */
export const levelsFor = (c: Company, headhunted = false): Difficulty[] => {
  const levels = COMPANY_LEVELS[c.id] ?? KIND_LEVELS[c.kind];
  return headhunted ? levels.map((t) => Math.min(4, t + 1) as Difficulty) : levels;
};

/** "2 easy, 4 medium, 4 hard" */
export const levelMix = (levels: Difficulty[]): string =>
  TIERS.map((t, i) => ({ n: levels.filter((l) => l === i).length, label: t.label.toLowerCase() }))
    .filter((x) => x.n)
    .map((x) => `${x.n} ${x.label}`)
    .join(', ');

/** HR questions per interview. Big companies dig deeper. */
const HR_COUNT: Record<CompanyKind, number> = { product: 5, bank: 5, startup: 4, telecom: 4, service: 4, lala: 3 };

export const hrCountFor = (c: Company, headhunted = false): number => HR_COUNT[c.kind] + (headhunted ? 1 : 0);

/** This many red flags in the HR round and they pass on him, whatever the technical score. */
export const HR_VETO = 3;

export const BUFF_META: Record<BuffId, { emoji: string; label: string; desc: string; good: boolean }> = {
  sharp: { emoji: '\u{1F9E0}', label: 'Sharp', desc: 'Skill 65+: an extra “Clarify” lifeline that removes one wrong option.', good: true },
  charming: { emoji: '✨', label: 'Charming', desc: 'Charisma 60+: one bad HR answer gets flagged, and +5% on the package.', good: true },
  referred: { emoji: '\u{1F39F}️', label: 'Referred', desc: 'Someone vouched for you: the panel starts warmer (+10 impression).', good: true },
  mock: { emoji: '\u{1F3AF}', label: 'Mock-ready', desc: 'Your mock interview pays off: one more “Clarify” lifeline.', good: true },
  clutch: { emoji: '⏱️', label: 'Clutch', desc: 'Perk: +10 seconds on every clock.', good: true },
  headhunted: { emoji: '\u{1F525}', label: 'Headhunted', desc: 'They came for the legend: every question one level harder, one more HR question, a colder start. Offers pay 10% more.', good: false },
  exhausted: { emoji: '\u{1F634}', label: 'Exhausted', desc: 'Energy under 25: every clock is 15 seconds shorter.', good: false },
  anxious: { emoji: '\u{1F630}', label: 'Anxious', desc: 'Sanity under 30: clocks 10 seconds shorter and a colder start.', good: false },
};

export const IMPRESSION = { correct: 6, wrong: -6, timeout: -8, hrBest: 6, hrGated: 9, hrOkay: 0, hrBad: -9 };

export const computeBuffs = (g: GameState, referral: boolean, headhunted = false): BuffId[] => {
  const b: BuffId[] = [];
  if (g.stats.skill >= 65) b.push('sharp');
  if (g.stats.charisma >= 60) b.push('charming');
  if (referral) b.push('referred');
  if (g.buffs.mock > 0) b.push('mock');
  if (hasPerk(g, 'clutch')) b.push('clutch');
  if (headhunted) b.push('headhunted');
  if (g.stats.energy < 25) b.push('exhausted');
  if (g.stats.sanity < 30) b.push('anxious');
  return b;
};

export const lifelinesFor = (g: GameState, buffs: BuffId[]): LifelineKind[] => {
  const l: LifelineKind[] = ['fifty', 'senior', 'poll'];
  if (hasPerk(g, 'hoarder')) l.push('fifty');
  if (buffs.includes('sharp')) l.push('clarify');
  if (buffs.includes('mock')) l.push('clarify');
  return l;
};

/** Rapid-fire questions get a short clock of their own. */
export const RAPID_SECONDS = 20;

/** The clock for a question, set when it appears: buffs, nerves and rapid fire all move it. */
export const secondsFor = (tier: Difficulty, buffs: BuffId[], nerves = 0, rapid = false): number | null => {
  const base = rapid ? RAPID_SECONDS : TIERS[tier].seconds;
  if (base === null) return null;
  let s = base;
  if (buffs.includes('clutch')) s += 10;
  if (buffs.includes('exhausted')) s -= 15;
  if (buffs.includes('anxious')) s -= 10;
  // Shaky hands, slower brain.
  s -= nerves >= 80 ? 8 : nerves >= 60 ? 4 : 0;
  return Math.max(rapid ? 12 : 20, s);
};

/* ------------------------------------------------------------------ *
 * Nerves and pressure
 * ------------------------------------------------------------------ */

export const NERVES = {
  correct: -6,
  wrong: 9,
  timeout: 12,
  lifeline: -3,
  breathe: -16,
  /** Stood by a right answer when the panel asked "are you sure?". */
  conviction: -8,
  reconsider: 6,
  hrBest: -6,
  hrOkay: 2,
  hrBad: 8,
};

export const PRESSURE_NERVES: Record<PressureKind, number> = {
  silence: 7,
  doubt: 0,
  fomo: 6,
  interrupt: 5,
  rapid: 8,
  scribble: 6,
  praise: -8,
  director: 12,
};

export const BREATHS = 2;

/** Nerves shown as a heart rate. */
export const bpm = (nerves: number): number => Math.round(64 + nerves * 0.84);

export const nervesLabel = (nerves: number): string => (nerves < 30 ? 'Calm' : nerves < 55 ? 'Steady' : nerves < 75 ? 'Shaky' : 'Panicking');

const TIER_NERVES: Record<Tier, number> = { S: 22, A: 14, B: 6, C: 0 };

/** Dream companies rattle you more; sanity, skill and a little charm steady you. */
export const startingNerves = (g: GameState, c: Company, buffs: BuffId[]): number => {
  const n =
    32 +
    TIER_NERVES[c.tier] -
    (g.stats.sanity - 50) * 0.35 -
    (g.stats.skill - 50) * 0.2 -
    (g.stats.charisma - 50) * 0.1 +
    (buffs.includes('anxious') ? 12 : 0) +
    (buffs.includes('exhausted') ? 6 : 0) -
    (buffs.includes('referred') ? 6 : 0) -
    (buffs.includes('mock') ? 8 : 0);
  return Math.round(clamp(n, 8, 92));
};

/** How each kind of panel turns the screws. */
const PRESSURE_STYLE: Record<CompanyKind, Partial<Record<PressureKind, number>>> = {
  product: { doubt: 3, silence: 2, scribble: 2, fomo: 2, praise: 1, rapid: 1, director: 1 },
  bank: { silence: 3, scribble: 3, doubt: 2, director: 2, fomo: 1 },
  service: { interrupt: 3, fomo: 2, scribble: 1, praise: 1, silence: 1, doubt: 1 },
  startup: { rapid: 3, interrupt: 2, fomo: 2, doubt: 1, praise: 1 },
  telecom: { silence: 2, interrupt: 2, doubt: 2, scribble: 1, fomo: 1, rapid: 1 },
  lala: { interrupt: 4, doubt: 2, fomo: 1, silence: 1, praise: 1 },
};

const PRESSURE_COUNT: Record<Tier, number> = { S: 5, A: 4, B: 3, C: 3 };

/** One pressure move on some questions (never the first). Rapid fire only lands on medium questions or easier. */
export const pressureScript = (c: Company, rng: Rng, levels: Difficulty[] = levelsFor(c)): (PressureKind | null)[] => {
  const script: (PressureKind | null)[] = Array(ROUND_LENGTH).fill(null);
  const style = PRESSURE_STYLE[c.kind];
  const kinds = Object.keys(style) as PressureKind[];
  let placed = 0;
  for (const i of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng)) {
    if (placed >= PRESSURE_COUNT[c.tier]) break;
    const options = kinds.filter(
      (k) => (k !== 'rapid' || (i < ROUND_LENGTH - 1 && levels[i] <= 2 && levels[i + 1] <= 2 && script[i - 1] !== 'rapid' && script[i + 1] !== 'rapid')) && (k !== 'director' || (i >= 3 && !script.includes('director'))),
    );
    const k = weightedPick(options, (o) => style[o] ?? 0, rng);
    if (!k) continue;
    script[i] = k;
    placed++;
  }
  return script;
};

/** A rapid-fire move covers its own question and the next one. */
export const isRapid = (s: InterviewSession, index: number): boolean => s.script[index] === 'rapid' || s.script[index - 1] === 'rapid';

/* ------------------------------------------------------------------ *
 * Building a session
 * ------------------------------------------------------------------ */

/** One question per slot of the company's ladder: its own classics first, then its topics, avoiding repeats. */
export const pickQuestions = (c: Company, seen: string[], rng: Rng, levels: Difficulty[] = levelsFor(c)): string[] => {
  const ids: string[] = [];
  for (const tier of levels) {
    const pool = QUESTION_POOL.filter(
      (q) => q.tier === tier && !ids.includes(q.id) && (!q.companies || q.companies.includes(c.id)),
    );
    const weight = (q: McqQuestion) => {
      let w = c.topics[q.topic] ?? 0;
      if (q.companies) w = Math.max(w, 2) * 3;
      return seen.includes(q.id) ? w * 0.15 : w;
    };
    const pick =
      weightedPick(pool, weight, rng) ??
      weightedPick(pool.filter((q) => q.topic !== 'lala'), (q) => (seen.includes(q.id) ? 0.2 : 1), rng);
    if (pick) ids.push(pick.id);
  }
  return ids;
};

/** Unasked questions first, and the ones this kind of company is known for before the general ones. */
export const pickHr = (seen: string[], rng: Rng, c: Company, count = hrCountFor(c)): string[] => {
  const left = HR_QUESTIONS.filter((q) => !q.kinds || q.kinds.includes(c.kind));
  const ids: string[] = [];
  while (ids.length < count && left.length) {
    const q = weightedPick(left, (x) => (x.kinds ? 3 : 1) * (seen.includes(x.id) ? 0.05 : 1), rng)!;
    ids.push(q.id);
    left.splice(left.indexOf(q), 1);
  }
  return ids;
};

export const createSession = (g: GameState, invite: Mail, rng: Rng): InterviewSession => {
  const c = getCompany(invite.company!);
  // A stat at 100 walks into the room before he does.
  const headhunted = !!invite.hard || g.stats.skill >= 100 || g.stats.charisma >= 100;
  const buffs = computeBuffs(g, !!invite.referral, headhunted);
  const nerves = startingNerves(g, c, buffs);
  const levels = levelsFor(c, headhunted);
  return {
    company: c.id,
    mailId: invite.id,
    stage: 'lobby',
    questionIds: pickQuestions(c, g.seen.questions, rng, levels),
    answers: [],
    lifelines: lifelinesFor(g, buffs),
    used: [],
    buffs,
    impression: clamp(50 + (buffs.includes('referred') ? 10 : 0) - (buffs.includes('anxious') ? 5 : 0) - (headhunted ? 8 : 0)),
    hrIds: pickHr(g.seen.hr, rng, c, hrCountFor(c, headhunted)),
    hrAnswers: [],
    nerves,
    peakNerves: nerves,
    script: pressureScript(c, rng, levels),
    fired: [],
    director: null,
    breaths: BREATHS,
  };
};

/* ------------------------------------------------------------------ *
 * Lifelines
 * ------------------------------------------------------------------ */

export const remainingLifelines = (s: InterviewSession): Record<LifelineKind, number> => {
  const count: Record<LifelineKind, number> = { fifty: 0, senior: 0, poll: 0, clarify: 0 };
  for (const l of s.lifelines) count[l]++;
  for (const u of s.used) count[u.kind]--;
  return count;
};

export const usesOn = (s: InterviewSession, q: number): LifelineUse[] => s.used.filter((u) => u.q === q);

/** Every option eliminated on this question by 50:50 or Clarify. */
export const removedOn = (s: InterviewSession, q: number): number[] =>
  [...new Set(usesOn(s, q).flatMap((u) => u.removed ?? []))];

const wrongLeft = (q: McqQuestion, removed: number[]) => [0, 1, 2, 3].filter((i) => i !== q.answer && !removed.includes(i));

export const eliminate = (q: McqQuestion, removed: number[], count: number, rng: Rng): number[] =>
  shuffle(wrongLeft(q, removed), rng).slice(0, count);

/** The senior is reliable on basics and shakier on boss questions, like real seniors. */
const SENIOR_ACCURACY = [0.95, 0.9, 0.8, 0.7, 0.6];

export const askSenior = (q: McqQuestion, removed: number[], rng: Rng): number => {
  if (rng() < SENIOR_ACCURACY[q.tier]) return q.answer;
  const wrong = wrongLeft(q, removed);
  return wrong.length ? sample(wrong, rng) : q.answer;
};

const SENIOR_LINES = [
  (l: string) => `Arre, this one’s basic — it’s ${l}. Bet my chai on it.`,
  (l: string) => `Pretty sure it’s ${l}. We literally did this last sprint.`,
  (l: string) => `I’d go with ${l}. Not 100% sure, but that’s my answer.`,
  (l: string) => `Hmm... ${l}, I think? It’s been a while since I touched this.`,
  (l: string) => `Honestly? Maybe ${l}. This is boss-level — trust your gut too.`,
];

export const seniorLine = (tier: Difficulty, pick: number): string => SENIOR_LINES[tier](LETTERS[pick]);

/** Crowd wisdom fades as questions get harder — LinkedIn experts, after all. */
const POLL_BOOST = [62, 52, 42, 34, 26];

export const linkedInPoll = (q: McqQuestion, removed: number[], rng: Rng): number[] => {
  const raw = [0, 1, 2, 3].map((i) =>
    removed.includes(i) ? 0 : 8 + rng() * 22 + (i === q.answer ? POLL_BOOST[q.tier] : 0),
  );
  const total = raw.reduce((a, b) => a + b, 0);
  const pct = raw.map((v) => Math.round((v / total) * 100));
  const drift = 100 - pct.reduce((a, b) => a + b, 0);
  pct[pct.indexOf(Math.max(...pct))] += drift;
  return pct;
};

/* ------------------------------------------------------------------ *
 * Scoring
 * ------------------------------------------------------------------ */

export const isCorrect = (s: InterviewSession, index: number): boolean => {
  const q = getQuestion(s.questionIds[index]);
  return !!q && s.answers[index] === q.answer;
};

export const correctCount = (s: InterviewSession): number =>
  s.answers.reduce<number>((n, _, i) => (isCorrect(s, i) ? n + 1 : n), 0);

export const hrScore = (s: InterviewSession): number =>
  s.hrAnswers.reduce<number>((n, choiceId, i) => {
    const q = getHrQuestion(s.hrIds[i]);
    return q?.choices.find((c) => c.id === choiceId)?.verdict === 'best' ? n + 1 : n;
  }, 0);

const hrVerdicts = (s: InterviewSession) => s.hrAnswers.map((choiceId, i) => getHrQuestion(s.hrIds[i])?.choices.find((c) => c.id === choiceId)?.verdict);

export const redFlags = (s: InterviewSession): number => hrVerdicts(s).filter((v) => v === 'bad').length;

export const hrVeto = (s: InterviewSession): boolean => redFlags(s) >= HR_VETO;

/** The ten-rung package ladder; rungs 7–10 are real offers. */
export const ladderFor = (c: Company): number[] => {
  const [lo, hi] = c.ctc;
  return Array.from({ length: ROUND_LENGTH }, (_, i) => {
    const rung = i + 1;
    return rung < PASS_MARK
      ? round1(lo * (0.4 + 0.1 * (rung - 1)))
      : round1(lo + ((hi - lo) * (rung - PASS_MARK)) / (ROUND_LENGTH - PASS_MARK));
  });
};

/** The rung sets the base; the interviewer's impression and charm move it. */
export const offerPackage = (c: Company, correct: number, impression: number, buffs: BuffId[]): number => {
  const base = ladderFor(c)[Math.min(Math.max(correct, 1), ROUND_LENGTH) - 1];
  const mult = (0.9 + impression / 500) * (buffs.includes('charming') ? 1.05 : 1) * (buffs.includes('headhunted') ? 1.1 : 1);
  return round1(base * mult);
};

export const reactionBucket = (correct: number): ReactionBucket =>
  correct >= 8 ? 'great' : correct >= 6 ? 'meh' : 'bad';

/** How the interview itself changes Sachin, good or bad. */
export const interviewAftermath = (c: Company, correct: number, impression: number, peakNerves = 50, headhunted = false, vetoed = false): { effects: StatEffects; xp: number } => {
  const effects: StatEffects = {
    energy: -15,
    // Every interview teaches something — rough ones teach more.
    skill: correct <= 5 ? 2 : 1,
    network: 1,
    // Time off for interviews gets noticed, a little.
    reputation: -1,
    // Losing it in the HR round, after all those right answers, hurts more than a bad score.
    sanity: vetoed ? -8 : correct >= 8 ? 8 : correct >= PASS_MARK ? 4 : correct >= 5 ? -4 : -10,
  };
  // The story about him was bigger than the interview. Everyone hears how it ended.
  if (headhunted) {
    if (correct >= PASS_MARK && !vetoed) effects.reputation = 3;
    else Object.assign(effects, { skill: -5, reputation: -6 });
  }
  if (c.stats.toxicity >= 4) {
    effects.sanity = (effects.sanity ?? 0) - 4;
    effects.energy = (effects.energy ?? 0) - 5;
  }
  if (vetoed || impression <= 30) effects.charisma = -2;
  else if (impression >= 70) effects.charisma = 3;
  if (c.payUnit === 'month') effects.money = -1;
  // A panic attack in the hot seat follows you home; staying cool builds confidence.
  if (peakNerves >= 90) effects.sanity = (effects.sanity ?? 0) - 2;
  else if (peakNerves <= 40) effects.charisma = (effects.charisma ?? 0) + 1;
  return { effects, xp: 20 + correct * 8 + (impression >= 70 && !vetoed ? 20 : 0) };
};

export const impressionFace = (impression: number): string =>
  impression >= 80 ? '\u{1F60D}' : impression >= 62 ? '\u{1F642}' : impression >= 42 ? '\u{1F610}' : impression >= 25 ? '\u{1F612}' : '\u{1F620}';
