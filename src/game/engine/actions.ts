/**
 * Every state transition the UI can trigger. Pure: (state, input, rng) → result.
 * `note` is an optional toast for the player.
 */
import type {
  ActivityId,
  BackgroundId,
  CompanyId,
  GameState,
  InterviewRecord,
  InterviewSession,
  LifelineUse,
  DecisionRecord,
  PerkId,
  StatEffects,
  StatKey,
  StoryCue,
  Tier,
  Verdict,
} from '../types';
import type { StoryPool } from '../data/stories';
import { FACTS } from '../data/facts';
import { ACTIVITIES, BACKGROUNDS } from '../data/progression';
import type { Stars } from '../data/missions';
import { getOpportunity } from '../data/opportunities';
import { FLAVOR_MAILS } from '../data/mails';
import { getCompany } from '../data/companies';
import { getQuestion } from '../data/questions';
import { getHrQuestion } from '../data/hr';
import { getScenario } from '../data/scenarios';
import { BASE_AP, BUYOUT_PER_WEEK, INVITE_TTL, NOTICE_WEEKS, PASS_MARK, clamp, formatMoney, formatPkg, round1, shuffle, type Rng } from './core';
import { activityEffects, applyEffects, brokeNote, canAfford, describeEffects, gainXp, hasPerk, meetsGate, pickPerk, romanceActive, withCost } from './stats';
import { canApply, companyRecord, makeMail, negotiationChance, pickInbound, withCompany } from './jobs';
import {
  IMPRESSION,
  NERVES,
  PRESSURE_NERVES,
  correctCount,
  createSession,
  hrScore,
  hrVeto,
  interviewAftermath,
  isCorrect,
  offerPackage,
  remainingLifelines,
} from './interview';
import { askPartner, calledOffCost, engaged, heartbreak, leaveApp, partnerBlocked, partnerId, partnerName, seeingMatch } from './dating';
import { advanceWeek, pickScenario, rollOpportunities } from './week';
import { withStory } from './stories';
import { pickIncident, pickWeather } from './weather';
import { playedSeen } from './play';
import { checkEnding, noticeEnding } from './endings';

export interface ActionResult {
  g: GameState;
  note?: string;
  tone?: 'good' | 'bad' | 'neutral';
  /** A comic that tells this result; it is shown instead of the note. */
  story?: StoryCue;
}

const same = (g: GameState): ActionResult => ({ g });

/* ------------------------------------------------------------------ *
 * New game
 * ------------------------------------------------------------------ */

export const createGame = (rng: Rng): GameState => {
  const facts = shuffle(FACTS.filter((f) => f.kind === 'fact'), rng).slice(0, 3);
  const tips = shuffle(FACTS.filter((f) => f.kind === 'tip'), rng).slice(0, 3);
  return {
    version: 2,
    phase: 'intro',
    facts: facts.flatMap((f, i) => [f.id, tips[i].id]),
    background: null,
    week: 1,
    ap: BASE_AP,
    stats: { ...BACKGROUNDS.fighter.stats },
    xp: 0,
    level: 1,
    perks: [],
    perkChoices: [],
    pendingPicks: 0,
    flags: [],
    companies: {},
    applications: [],
    mails: [],
    opportunities: [],
    takenOpps: [],
    activities: [],
    buffs: { mock: 0, referrals: [] },
    interview: null,
    lastInterview: null,
    weekend: null,
    notice: null,
    ending: null,
    history: { interviews: [], decisions: [], recaps: [], statLog: [] },
    seen: { scenarios: [], questions: [], hr: [], opps: [], flavor: [], missions: [] },
    startedAt: Date.now(),
  };
};

/** Character creation done: week 1 starts with two invites already waiting. */
export const beginSeason = (start: GameState, bg: BackgroundId, rng: Rng): GameState => {
  let g: GameState = { ...start, background: bg, stats: { ...BACKGROUNDS[bg].stats }, phase: 'hub', week: 1, ap: BASE_AP };
  for (const f of FLAVOR_MAILS.filter((m) => m.week === 1)) {
    g = { ...g, mails: [...g.mails, makeMail(g, { week: 1, kind: 'flavor', flavorId: f.id })], seen: { ...g.seen, flavor: [...g.seen.flavor, f.id] } };
  }
  const starters: Tier[][] = [['B', 'C'], ['A']];
  for (const tiers of starters) {
    const id = pickInbound(g, rng, tiers);
    if (!id) continue;
    g = {
      ...g,
      mails: [...g.mails, makeMail(g, { week: 1, kind: 'invite', company: id, status: 'open', expiresWeek: 1 + INVITE_TTL })],
      companies: withCompany(g, id, { status: 'invited' }),
    };
  }
  return { ...g, opportunities: rollOpportunities(g, 1, rng), history: { ...g.history, statLog: [g.stats] } };
};

/* ------------------------------------------------------------------ *
 * Hub
 * ------------------------------------------------------------------ */

export const readMail = (g: GameState, id: string): GameState =>
  g.mails.some((m) => m.id === id && !m.read) ? { ...g, mails: g.mails.map((m) => (m.id === id ? { ...m, read: true } : m)) } : g;

/** `planId` picks a priced plan where the activity has them; the cheapest is the default. */
export const doActivity = (g: GameState, id: ActivityId, rng: Rng, planId?: string): ActionResult => {
  const a = ACTIVITIES[id];
  const plan = a.plans?.find((p) => p.id === planId) ?? a.plans?.[0];
  if (g.ap < 1) return { g, note: 'No action points left. End the week to recharge.', tone: 'bad' };
  if (a.requires === 'romance' && !romanceActive(g)) return same(g);
  const blocked = id === 'date' && partnerBlocked(g);
  if (blocked) return blocked;
  if (plan && !canAfford(g, plan.cost)) return { g, note: brokeNote(g, plan.name, plan.cost, id === 'date' ? 'date' : 'general', rng), tone: 'bad' };
  const no = id === 'date' && plan && askPartner(g, plan, rng);
  if (no) return no;
  const { stats, applied } = applyEffects(g, plan ? withCost(plan.effects, plan.cost) : activityEffects(g, id));
  const xp = (plan ?? a).xp;
  const next = gainXp({ ...g, stats, ap: g.ap - 1, activities: [...g.activities, id] }, xp, rng);
  const res: ActionResult = { g: next, note: `${(plan ?? a).emoji} ${(plan ?? a).name}: ${describeEffects(applied) || 'no change'}`, tone: 'good' };
  if (id === 'date' && plan) return withStory(res, `date:${plan.id}`, rng, { who: partnerId(g), effects: applied, xp });
  return id === 'recharge' ? withStory(res, 'recharge', rng, { effects: applied, xp }) : res;
};

/** For chances with a mini-game: `stars` is how it went, and `played` the questions or rounds that came up. */
export const takeOpportunity = (g: GameState, id: string, rng: Rng, stars: Stars = 2, played: string[] = []): ActionResult => {
  const o = getOpportunity(id);
  if (!o || !g.opportunities.includes(id) || g.takenOpps.includes(id)) return same(g);
  if (g.ap < o.ap) return { g, note: 'Not enough action points for that one.', tone: 'bad' };
  if (o.cost && !canAfford(g, o.cost)) return { g, note: brokeNote(g, o.title, o.cost, o.spend ?? 'general', rng), tone: 'bad' };
  const { stats, applied } = applyEffects(g, withCost(o.rewards?.[stars] ?? o.effects, o.cost));
  const xp = o.play ? Math.round((o.xp * (stars + 1)) / 3) : o.xp;
  let next: GameState = {
    ...g,
    stats,
    ap: g.ap - o.ap,
    takenOpps: [...g.takenOpps, id],
    seen: { ...g.seen, opps: [...g.seen.opps.filter((x) => x !== id), id], ...(played.length ? playedSeen(g, o.play === 'mock' ? 'mock' : 'games', played) : {}) },
  };
  let note = `${o.emoji} ${o.title}: ${describeEffects(applied) || 'done'}`;
  // Special outcomes have news of their own, and the comic ends on it.
  let news: string | undefined;
  let extra: StatEffects = {};
  let pool: StoryPool = `opp:${id}`;
  switch (o.special) {
    case 'mock':
      if (stars < 1) break;
      next = { ...next, buffs: { ...next.buffs, mock: next.buffs.mock + 1 } };
      note = `${note}. Your next interview gets an extra Clarify lifeline.`;
      break;
    case 'referral': {
      const cid = pickInbound(next, rng, ['S', 'A']);
      if (cid) {
        next = { ...next, buffs: { ...next.buffs, referrals: [...next.buffs.referrals, cid] } };
        note = news = `\u{1F39F}️ Priya will refer you to ${getCompany(cid).name}. Watch your inbox next week.`;
      }
      break;
    }
    case 'hackathon':
      if (rng() < 0.35) {
        const prize = applyEffects(next, { money: 25, reputation: 5 });
        next = { ...next, stats: prize.stats };
        extra = prize.applied;
        note = news = '\u{1F3C6} Your team WON the hackathon! ₹25k in prize money.';
        pool = `opp:${id}:win`;
      } else {
        note = news = '\u{1F3C6} No prize this time — but you learned a ton and met great people.';
        pool = `opp:${id}:lose`;
      }
      break;
    case 'recruiter': {
      const cid = pickInbound(next, rng, ['A', 'B']);
      if (cid) {
        next = {
          ...next,
          mails: [...next.mails, makeMail(next, { week: next.week, kind: 'invite', company: cid, status: 'open', expiresWeek: next.week + INVITE_TTL })],
          companies: withCompany(next, cid, { status: 'invited' }),
        };
        note = news = `\u{1F4E8} The call went well — ${getCompany(cid).name} sent an interview invite!`;
      }
      break;
    }
  }
  const res: ActionResult = { g: gainXp(next, xp, rng), note, tone: o.play && stars < 1 ? 'neutral' : 'good' };
  // A mini-game has already told its own story.
  return o.play ? res : withStory(res, pool, rng, { effects: { ...applied, ...extra }, xp, news });
};

export const applyTo = (g: GameState, id: CompanyId): ActionResult => {
  if (g.notice || !canApply(g, id)) return same(g);
  return {
    g: { ...g, applications: [...g.applications, id], companies: withCompany(g, id, { status: 'applied' }) },
    note: `Applied to ${getCompany(id).name}. You’ll hear back when the week ends.`,
    tone: 'neutral',
  };
};

export const choosePerk = (g: GameState, perk: PerkId, rng: Rng): GameState => pickPerk(g, perk, rng);

/* ------------------------------------------------------------------ *
 * Interviews
 * ------------------------------------------------------------------ */

export const startInterview = (g: GameState, mailId: string, rng: Rng): ActionResult => {
  const mail = g.mails.find((m) => m.id === mailId);
  if (!mail || mail.kind !== 'invite' || mail.status !== 'open' || g.phase !== 'hub') return same(g);
  if (g.notice) return { g, note: 'You’ve already resigned — no more interviews this season.', tone: 'bad' };
  if (g.ap < 1) return { g, note: 'An interview needs 1 action point. End the week first — the invite is still valid.', tone: 'bad' };
  const last = g.history.interviews.at(-1)?.weather;
  const session = { ...createSession(g, mail, rng), weather: pickWeather(mail.company!, g.week, last, rng), incident: pickIncident(g).id };
  return {
    g: {
      ...g,
      ap: g.ap - 1,
      phase: 'interview',
      interview: session,
      buffs: { ...g.buffs, mock: session.buffs.includes('mock') ? Math.max(0, g.buffs.mock - 1) : g.buffs.mock },
      mails: g.mails.map((m) => (m.id === mailId ? { ...m, status: 'accepted', read: true } : m)),
    },
  };
};

const withSession = (g: GameState, patch: Partial<NonNullable<GameState['interview']>>): GameState =>
  g.interview ? { ...g, interview: { ...g.interview, ...patch } } : g;

/** Moves the nerves (0-100) and remembers the peak. */
const nerved = (s: InterviewSession, delta: number): Pick<InterviewSession, 'nerves' | 'peakNerves'> => {
  const nerves = clamp(Math.round(s.nerves + delta));
  return { nerves, peakNerves: Math.max(s.peakNerves, nerves) };
};

export const beginTech = (g: GameState): GameState => withSession(g, { stage: 'tech' });

export const spendLifeline = (g: GameState, use: LifelineUse): GameState => {
  const s = g.interview;
  if (!s || remainingLifelines(s)[use.kind] < 1) return g;
  // A lifeline is a small relief.
  return withSession(g, { used: [...s.used, use], ...nerved(s, NERVES.lifeline) });
};

/**
 * Idempotent: only records when `index` is the next unanswered question.
 * `confident` means Sachin stood by his answer when the panel asked "are you sure?".
 */
export const answerQuestion = (g: GameState, index: number, choice: number | null, confident = false): GameState => {
  const s = g.interview;
  if (!s || s.answers.length !== index) return g;
  const q = getQuestion(s.questionIds[index]);
  const right = !!q && choice === q.answer;
  let delta = choice === null ? IMPRESSION.timeout : right ? IMPRESSION.correct : IMPRESSION.wrong;
  let nerves = choice === null ? NERVES.timeout : right ? NERVES.correct : NERVES.wrong;
  if (confident && right) {
    delta += 3;
    nerves += NERVES.conviction;
  }
  return withSession(g, { answers: [...s.answers, choice], impression: clamp(s.impression + delta), ...nerved(s, nerves) });
};

/** Plays the panel's planned pressure move for a question, once. */
export const firePressure = (g: GameState, index: number): GameState => {
  const s = g.interview;
  const kind = s?.script[index];
  if (!s || !kind || s.fired.includes(index)) return g;
  let delta = PRESSURE_NERVES[kind];
  // Notes and compliments land differently depending on the answer they follow.
  if (kind === 'scribble' && isCorrect(s, index)) delta = 3;
  if (kind === 'praise' && !isCorrect(s, index)) delta = 4;
  return withSession(g, {
    fired: [...s.fired, index],
    director: kind === 'director' && s.director === null ? index : s.director,
    ...nerved(s, delta),
  });
};

/** A nerve swing from a moment the UI plays out, e.g. second-guessing an answer. */
export const nudgeNerves = (g: GameState, delta: number): GameState => (g.interview ? withSession(g, nerved(g.interview, delta)) : g);

export const breathe = (g: GameState): GameState => {
  const s = g.interview;
  if (!s || s.breaths < 1) return g;
  return withSession(g, { breaths: s.breaths - 1, ...nerved(s, NERVES.breathe) });
};

export const toHrRound = (g: GameState): GameState => withSession(g, { stage: 'hr' });

export const answerHr = (g: GameState, index: number, choiceId: string): GameState => {
  const s = g.interview;
  if (!s || s.hrAnswers.length !== index) return g;
  const choice = getHrQuestion(s.hrIds[index])?.choices.find((c) => c.id === choiceId);
  if (!choice || !meetsGate(g, choice.requires)) return g;
  let delta = choice.verdict === 'best' ? (choice.requires ? IMPRESSION.hrGated : IMPRESSION.hrBest) : choice.verdict === 'okay' ? IMPRESSION.hrOkay : IMPRESSION.hrBad;
  if (choice.verdict === 'best' && hasPerk(g, 'silver')) delta += 5;
  const nerves = choice.verdict === 'best' ? NERVES.hrBest : choice.verdict === 'okay' ? NERVES.hrOkay : NERVES.hrBad;
  return withSession(g, { hrAnswers: [...s.hrAnswers, choiceId], impression: clamp(s.impression + delta), ...nerved(s, nerves) });
};

export const finishInterview = (g: GameState, rng: Rng): GameState => {
  const s = g.interview;
  if (!s) return g;
  const c = getCompany(s.company);
  const correct = correctCount(s);
  const vetoed = correct >= PASS_MARK && hrVeto(s);
  const passed = correct >= PASS_MARK && !vetoed;
  const { effects, xp } = interviewAftermath(c, correct, s.impression, s.peakNerves, s.buffs.includes('headhunted'), vetoed);
  const { stats, applied } = applyEffects(g, effects);
  const record: InterviewRecord = {
    company: c.id,
    week: g.week,
    correct,
    impression: s.impression,
    hrScore: hrScore(s),
    hrTotal: s.hrIds.length,
    passed,
    ...(vetoed ? { vetoed } : {}),
    revealed: false,
    pkg: passed ? offerPackage(c, correct, s.impression, s.buffs) : undefined,
    deltas: applied,
    xp,
    peakNerves: s.peakNerves,
    weather: s.weather,
  };
  const next: GameState = {
    ...g,
    stats,
    phase: 'reaction',
    interview: null,
    lastInterview: g.history.interviews.length,
    history: { ...g.history, interviews: [...g.history.interviews, record] },
    companies: withCompany(g, c.id, { status: 'interviewed', interviews: companyRecord(g, c.id).interviews + 1 }),
    seen: { ...g.seen, questions: [...g.seen.questions, ...s.questionIds], hr: [...g.seen.hr, ...s.hrIds] },
  };
  return gainXp(next, xp, rng);
};

export const leaveReaction = (g: GameState): GameState => ({ ...g, phase: 'hub' });

/* ------------------------------------------------------------------ *
 * Offers
 * ------------------------------------------------------------------ */

export type OfferResponse = 'accept' | 'negotiate' | 'decline';

export const respondToOffer = (g: GameState, mailId: string, action: OfferResponse, rng: Rng): ActionResult => {
  const mail = g.mails.find((m) => m.id === mailId);
  if (!mail || mail.kind !== 'offer' || mail.status !== 'open' || mail.pkg === undefined) return same(g);
  const c = getCompany(mail.company!);
  const setMail = (patch: Partial<typeof mail>) => g.mails.map((m) => (m.id === mailId ? { ...m, ...patch } : m));

  if (action === 'accept') {
    if (g.notice) return same(g);
    // Accepting closes every other door: open offers and invites are declined.
    const mails = g.mails.map((m) =>
      m.id === mailId
        ? { ...m, status: 'accepted' as const }
        : (m.kind === 'offer' || m.kind === 'invite') && m.status === 'open'
          ? { ...m, status: 'declined' as const }
          : m,
    );
    return {
      g: { ...g, mails, applications: [], notice: { company: c.id, pkg: mail.pkg, weeksLeft: NOTICE_WEEKS } },
      note: `\u{1F389} You accepted ${c.name}! Resignation sent — ${NOTICE_WEEKS} weeks of notice at Infinite Loop.`,
      tone: 'good',
    };
  }

  if (action === 'decline') {
    return {
      g: { ...g, mails: setMail({ status: 'declined' }), companies: withCompany(g, c.id, { status: 'cooldown', until: g.week + 4 }) },
      note: `You declined ${c.name} — politely, bridges intact.`,
      tone: 'neutral',
    };
  }

  if (mail.negotiated) return same(g);
  if (rng() < negotiationChance(g)) {
    const pkg = round1(mail.pkg * (1.08 + rng() * 0.07));
    const stats = applyEffects(g, { charisma: 2 }).stats;
    return { g: { ...g, stats, mails: setMail({ pkg, negotiated: 'won' }) }, note: `\u{1F91D} ${c.name} agreed: ${formatPkg(c, pkg)}!`, tone: 'good' };
  }
  if (c.kind === 'lala' && rng() < 0.35) {
    return {
      g: { ...g, mails: setMail({ status: 'withdrawn', negotiated: 'lost' }), companies: withCompany(g, c.id, { status: 'cooldown', until: g.week + 6 }) },
      note: '\u{1F624} Jha ji got offended by the negotiation and withdrew the offer.',
      tone: 'bad',
    };
  }
  return { g: { ...g, mails: setMail({ negotiated: 'lost' }) }, note: `${c.name}: “This is our best offer.” The original offer still stands.`, tone: 'neutral' };
};

export const buyoutCost = (g: GameState): number => (g.notice ? BUYOUT_PER_WEEK * g.notice.weeksLeft : 0);

/** Pay to skip the rest of the notice period and go straight to the ending. */
export const buyoutNotice = (g: GameState): ActionResult => {
  if (!g.notice || g.phase !== 'hub') return same(g);
  const cost = buyoutCost(g);
  if (g.stats.money < cost) {
    return { g, note: `A buyout costs ${formatMoney(cost)}; you have ${formatMoney(g.stats.money)}.`, tone: 'bad' };
  }
  const next: GameState = { ...g, stats: { ...g.stats, money: round1(g.stats.money - cost) }, notice: { ...g.notice, weeksLeft: 0 } };
  return { g: { ...next, phase: 'ending', ending: noticeEnding(next) } };
};

/* ------------------------------------------------------------------ *
 * The weekend: an office scenario, then the weekly recap
 * ------------------------------------------------------------------ */

export const endWeek = (g: GameState, rng: Rng): GameState => {
  if (g.phase !== 'hub') return g;
  const scenarioId = pickScenario(g, rng);
  if (scenarioId) {
    return { ...g, phase: 'weekend', weekend: { scenarioId, recap: null }, seen: { ...g.seen, scenarios: [...g.seen.scenarios, scenarioId] } };
  }
  return { ...advanceWeek({ ...g, weekend: { scenarioId: null, recap: null } }, rng), phase: 'weekend' };
};

/** This weekend's decision on a scene. Older saves can hold a scene twice, so the week matters. */
export const decisionThisWeek = (g: GameState, scenarioId: string): DecisionRecord | undefined =>
  g.history.decisions.find((d) => d.scenarioId === scenarioId && d.week === g.week);

/** Bad calls and frozen moments hurt a quarter more than written. Energy and money stay as they are. */
const stakes = (e: StatEffects, verdict: Verdict): StatEffects => {
  if (verdict !== 'bad' && verdict !== 'timeout') return e;
  const out: StatEffects = { ...e };
  for (const k of Object.keys(out) as StatKey[]) {
    const v = out[k] ?? 0;
    if (v < 0 && k !== 'money' && k !== 'energy') out[k] = Math.round(v * 1.25);
  }
  return out;
};

/** The right answer never costs him her heart: whatever else it takes, Romance stays where it is. */
const fair = (e: StatEffects, verdict: Verdict): StatEffects => (verdict === 'best' && (e.romance ?? 0) < 0 ? { ...e, romance: 0 } : e);

/** `choiceId` null means the decision clock ran out. */
export const decideScenario = (g: GameState, scenarioId: string, choiceId: string | null, rng: Rng): ActionResult => {
  const s = getScenario(scenarioId);
  if (!s || decisionThisWeek(g, scenarioId)) return same(g);
  const choice = choiceId ? s.choices.find((c) => c.id === choiceId) ?? null : null;
  if (choiceId && (!choice || !meetsGate(g, choice.requires))) return same(g);
  if (choice?.cost && !canAfford(g, choice.cost)) {
    return { g, note: brokeNote(g, 'That', choice.cost, s.category === 'romance' ? 'date' : 'general', rng), tone: 'bad' };
  }
  const verdict = choice ? choice.verdict : 'timeout';
  const add = choice ? choice.setFlags ?? [] : s.timeout.setFlags ?? [];
  const remove = choice?.clearFlags ?? [];
  const off = engaged(g) && remove.includes('engaged');
  const effects = off ? calledOffCost(g) : fair(choice ? withCost(stakes(choice.effects, verdict), choice.cost) : stakes(s.timeout.effects, 'timeout'), verdict);
  const { stats, applied } = applyEffects(g, effects);
  const flags = [...new Set([...g.flags, ...add])].filter((f) => !remove.includes(f));
  const record: DecisionRecord = { scenarioId, week: g.week, choiceId: choice?.id ?? null, verdict, tone: choice?.tone ?? null, effects: applied };
  if (s.category === 'romance' && seeingMatch(g)) record.partner = g.dating!.partner!;
  const next: GameState = { ...g, stats, flags, history: { ...g.history, decisions: [...g.history.decisions, record] } };
  // Only Riya's story starts in a scene. It closes the dating app.
  let settled = add.includes('romance') && !g.flags.includes('romance') ? leaveApp(next) : next;
  if (add.includes('engaged')) settled = { ...settled, love: { engagedWeek: g.week } };
  if (add.includes('married')) settled = { ...settled, flags: settled.flags.filter((f) => f !== 'wedding_later'), love: { ...settled.love, marriedWeek: g.week } };
  if (off) settled = heartbreak(settled);
  return { g: gainXp(settled, verdict === 'best' ? 30 : verdict === 'okay' ? 15 : verdict === 'bad' ? 5 : 0, rng) };
};

/** Closes the scene and the week. A wedding, or a wedding called off, gets its own comic on the way. */
export const finishScenario = (g: GameState, rng: Rng): ActionResult => {
  if (!g.weekend || g.weekend.recap) return same(g);
  const res: ActionResult = { g: advanceWeek(g, rng) };
  const id = g.weekend.scenarioId;
  const done = id ? decisionThisWeek(g, id) : undefined;
  const choice = done && getScenario(done.scenarioId)?.choices.find((c) => c.id === done.choiceId);
  if (choice?.setFlags?.includes('engaged')) return withStory(res, 'engagement', rng, { who: partnerId(g), effects: {}, news: `\u{1F48D} You and ${partnerName(g)} are engaged!` });
  if (choice?.setFlags?.includes('married')) return withStory(res, choice.cost ? 'wedding:big' : 'wedding:court', rng, { who: partnerId(g), effects: {}, news: `\u{1F492} Sachin and ${partnerName(g)} are married!` });
  if (choice?.clearFlags?.includes('engaged')) return withStory(res, 'calledoff', rng, { who: partnerId(g), effects: {}, news: '\u{1F494} The wedding is off.' });
  return res;
};

export const finishRecap = (g: GameState): GameState => {
  const ending = checkEnding(g);
  return ending ? { ...g, phase: 'ending', ending, weekend: null } : { ...g, phase: 'hub', weekend: null };
};
