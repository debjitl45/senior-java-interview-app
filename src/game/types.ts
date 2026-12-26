/**
 * Domain types for the Interview RPG ("Sachin's Job Hunt").
 *
 * Season 2 turns the game into a week-by-week life sim: Sachin spends
 * action points, interviews across 26 companies, survives office
 * scenarios, and the season ends in one of many endings decided by his
 * stats. The game is self-contained and never touches study progress.
 */
import type { AccentKey } from '../data/types';
import type { Expression } from './comic/Bust';
import type { Weather } from './data/weather';

/* ------------------------------------------------------------------ *
 * Companies
 * ------------------------------------------------------------------ */

export type CompanyId =
  | 'googly'
  | 'macrosoft'
  | 'amazin'
  | 'basebook'
  | 'netflux'
  | 'pear'
  | 'envydia'
  | 'oober'
  | 'hpacket'
  | 'salesfarce'
  | 'jpmoregain'
  | 'goldmine'
  | 'mortgage'
  | 'kittibank'
  | 'barclaze'
  | 'wellscargo'
  | 'tipro'
  | 'teacs'
  | 'infosis'
  | 'accenshure'
  | 'twiggy'
  | 'flopkart'
  | 'paytym'
  | 'airtell'
  | 'jiyo'
  | 'jha2';

export type CompanyKind = 'product' | 'bank' | 'service' | 'startup' | 'telecom' | 'lala';

/** S = dream companies, C = anyone gets in. */
export type Tier = 'S' | 'A' | 'B' | 'C';

/** 1-5 ratings. Toxicity is the only one where higher is worse. */
export interface CompanyStats {
  wlb: number;
  toxicity: number;
  pay: number;
  growth: number;
  security: number;
}

export interface Persona {
  name: string;
  title: string;
  avatar: string;
}

export type ReactionBucket = 'great' | 'meh' | 'bad';

export interface Reaction {
  mood: string;
  headline: string;
  thought: string;
  /** What Sachin texts the college group right after. */
  text: string;
}

export interface Company {
  id: CompanyId;
  name: string;
  kind: CompanyKind;
  tier: Tier;
  tagline: string;
  accent: AccentKey;
  /** Logo tile: background, foreground and a 1-2 character glyph. */
  brand: { bg: string; fg: string; glyph: string };
  location: string;
  stats: CompanyStats;
  culture: string[];
  reviews: { stars: number; text: string; by: string }[];
  vibe: string[];
  interviewer: Persona & { intro: string; quirks: string[] };
  barRaiser: Persona & { intro: string };
  hr: Persona;
  /** Offer range in LPA (or ₹ thousands per month for payUnit 'month'), for 7..10 correct. */
  ctc: [number, number];
  payUnit: 'lpa' | 'month';
  payNote?: string;
  /** Relative weight of each question topic in this company's technical rounds. */
  topics: Partial<Record<Topic, number>>;
  invite: { from: string; email: string; subject: string; body: string[]; redFlags?: string };
  offer: { subject: string; role: string; body: string[]; perks: string[]; finePrint: string; signoff: string };
  rejection: { subject: string; body: string[]; signoff: string };
  reactions: Record<ReactionBucket, Reaction>;
  epilogue: string;
}

/* ------------------------------------------------------------------ *
 * Interview content
 * ------------------------------------------------------------------ */

export type Topic =
  | 'dsa'
  | 'java'
  | 'concurrency'
  | 'design'
  | 'db'
  | 'web'
  | 'cloud'
  | 'finance'
  | 'basics'
  | 'process'
  | 'career'
  | 'lala';

/** Question difficulty: 0 = warm-up ... 4 = boss. */
export type Difficulty = 0 | 1 | 2 | 3 | 4;

export interface McqQuestion {
  id: string;
  tier: Difficulty;
  topic: Topic;
  q: string;
  code?: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  why: string;
  /** Signature questions only show up at these companies. */
  companies?: CompanyId[];
}

export type Verdict = 'best' | 'okay' | 'bad' | 'timeout';

export interface StatGate {
  stat: StatKey;
  min: number;
}

export interface HrChoice {
  id: string;
  text: string;
  verdict: Exclude<Verdict, 'timeout'>;
  /** What the HR interviewer says back. */
  reply: string;
  requires?: StatGate;
}

export interface HrQuestion {
  id: string;
  q: string;
  choices: HrChoice[];
  /** Mostly asked by these kinds of company, and never by the others. Everyone asks it when missing. */
  kinds?: CompanyKind[];
}

export type LifelineKind = 'fifty' | 'senior' | 'poll' | 'clarify';

/** Persisted so a reload shows the same lifeline result, not a re-roll. */
export interface LifelineUse {
  kind: LifelineKind;
  q: number;
  removed?: number[];
  pick?: number;
  poll?: number[];
}

export type BuffId = 'sharp' | 'charming' | 'exhausted' | 'anxious' | 'referred' | 'mock' | 'clutch' | 'headhunted';

export type InterviewStage = 'lobby' | 'tech' | 'hr' | 'done';

export interface InterviewSession {
  /** The sky, and what happens on the way in. Missing in interviews saved before either existed. */
  weather?: Weather;
  incident?: string;
  company: CompanyId;
  mailId: string;
  stage: InterviewStage;
  questionIds: string[];
  /** Chosen option per answered question; null means the clock ran out. */
  answers: (number | null)[];
  lifelines: LifelineKind[];
  used: LifelineUse[];
  buffs: BuffId[];
  impression: number;
  hrIds: string[];
  hrAnswers: string[];
  /** 0-100: how rattled Sachin is. Shown as a heart rate; high nerves shorten the clock. */
  nerves: number;
  peakNerves: number;
  /** The panel's planned pressure move for each question (null = none). */
  script: (PressureKind | null)[];
  /** Question indexes whose pressure move has already played. */
  fired: number[];
  /** Question index at which a director walked in, if one did. */
  director: number | null;
  /** Deep breaths left: each one calms the nerves. */
  breaths: number;
}

/** Things interviewers do to make you sweat. */
export type PressureKind = 'silence' | 'doubt' | 'fomo' | 'interrupt' | 'rapid' | 'scribble' | 'praise' | 'director';

/* ------------------------------------------------------------------ *
 * Sachin
 * ------------------------------------------------------------------ */

export type StatKey = 'skill' | 'charisma' | 'energy' | 'sanity' | 'reputation' | 'network' | 'romance' | 'money';

/** All stats are 0-100 except money, which is ₹ thousands and can go negative. */
export type Stats = Record<StatKey, number>;
export type StatEffects = Partial<Record<StatKey, number>>;

export type BackgroundId = 'topper' | 'fighter' | 'talker' | 'nepo';

export interface Background {
  id: BackgroundId;
  emoji: string;
  name: string;
  tagline: string;
  desc: string;
  stats: Stats;
}

export type PerkId =
  | 'night_owl'
  | 'zen'
  | 'chai'
  | 'monk'
  | 'silver'
  | 'connector'
  | 'hoarder'
  | 'teflon'
  | 'frugal'
  | 'clutch';

export interface Perk {
  id: PerkId;
  emoji: string;
  name: string;
  desc: string;
}

export type ActivityId = 'grind' | 'recharge' | 'network' | 'impress' | 'present' | 'date';

/** Which jokes play when Sachin can't pay for something. */
export type SpendKind = 'date' | 'trip' | 'general';

/** One priced way to do an activity, e.g. a café date or a rooftop dinner. */
export interface ActivityPlan {
  id: string;
  emoji: string;
  name: string;
  desc: string;
  /** ₹ thousands spent. */
  cost: number;
  effects: StatEffects;
  xp: number;
  /** Not for a first date. */
  notFirst?: boolean;
}

export interface Activity {
  id: ActivityId;
  emoji: string;
  name: string;
  desc: string;
  effects: StatEffects;
  xp: number;
  /** Flag that must be set for the activity to show (e.g. the romance arc). */
  requires?: string;
  /** Priced plans to pick from, cheapest first. `effects` and `xp` above mirror the cheapest. */
  plans?: ActivityPlan[];
}

export type OpportunitySpecial = 'referral' | 'mock' | 'hackathon' | 'recruiter';

/** "Low-hanging fruit": cheap, random, short-lived chances to improve stats. */
export interface Opportunity {
  id: string;
  emoji: string;
  title: string;
  body: string;
  ap: number;
  /** ₹ thousands spent. Can't be taken without the balance to cover it. */
  cost?: number;
  /** Picks the jokes for a balance that's too low. Default 'general'. */
  spend?: SpendKind;
  effects: StatEffects;
  xp: number;
  special?: OpportunitySpecial;
  minWeek?: number;
  maxWeek?: number;
  requires?: string[];
  weight?: number;
  /** Opens a mini-game first; the result pays `rewards[stars]` instead of `effects`. */
  play?: MiniGame;
  rewards?: [StatEffects, StatEffects, StatEffects, StatEffects];
}

/** Weekly chances that are played, not collected: a mock interview, a pull request, an afternoon with the intern. */
export type MiniGame = 'mock' | 'oss' | 'mentor';

/** A photo comic to show for something that has just happened. */
export interface StoryCue {
  id: string;
  /** The date, where there is one. */
  who?: CastId;
  /** What was said: a refusal or a goodbye, in the engine's own words. */
  line?: string;
  /** What it did to the stats. */
  effects: StatEffects;
  xp?: number;
  /** Extra news for the last page, e.g. an interview invite. */
  news?: string;
}

export interface FactCard {
  id: string;
  kind: 'fact' | 'tip';
  emoji: string;
  title: string;
  body: string;
}

/* ------------------------------------------------------------------ *
 * Office scenarios
 * ------------------------------------------------------------------ */

export type Tone =
  | 'Diplomatic'
  | 'Assertive'
  | 'Honest'
  | 'Strategic'
  | 'Passive'
  | 'Emotional'
  | 'Evasive'
  | 'Savage';

export type CastId =
  | 'rakesh'
  | 'pooja'
  | 'rohit'
  | 'ananya'
  | 'vikram'
  | 'meera'
  | 'riya'
  | 'neha'
  | 'tanmay'
  | 'shreya'
  | 'karthik'
  | 'sam'
  | 'tanvi'
  /* People on the dating app (data/dating.ts). */
  | 'kavya'
  | 'isha'
  | 'naina'
  | 'tara'
  | 'zoya'
  | 'aditi'
  | 'leela'
  | 'sana'
  | 'divya'
  | 'anjali'
  | 'farah'
  | 'nikita'
  /** Stand-in for whoever Sachin met on the app; swapped for the real person before a scene plays. */
  | 'match';

export interface CastMember {
  id: CastId;
  name: string;
  role: string;
  avatar: string;
  /** Text colour used for their name in dialogue. */
  color: string;
}

export type ScenarioCategory = 'conflict' | 'impact' | 'comms' | 'romance' | 'posh' | 'wfo' | 'politics' | 'career';

export interface ScenarioChoice {
  id: string;
  tone: Tone;
  text: string;
  verdict: Exclude<Verdict, 'timeout'>;
  outcome: string;
  lesson: string;
  effects: StatEffects;
  /** Stat-gated dialogue option, RPG style. */
  requires?: StatGate;
  /** ₹ thousands this choice costs. Keep at least one decent choice free, so a broke player isn't stuck. */
  cost?: number;
  setFlags?: string[];
  clearFlags?: string[];
}

export interface Scenario {
  id: string;
  category: ScenarioCategory;
  codename: string;
  location: string;
  briefing: string;
  /** `face` overrides the speaker's usual expression when the line needs another one. */
  dialogue: { who: CastId; line: string; aside?: boolean; face?: Expression }[];
  prompt: string;
  choices: ScenarioChoice[];
  timeout: { outcome: string; lesson: string; effects: StatEffects; setFlags?: string[] };
  /* Scheduling */
  minWeek?: number;
  maxWeek?: number;
  /** Always plays on this week if still unseen. */
  forcedWeek?: number;
  requires?: string[];
  excludes?: string[];
  /** Stat thresholds: Sachin's stat must be at least / at most these values. */
  minStats?: StatEffects;
  maxStats?: StatEffects;
  /** Goes before every other scene that is due, forced ones included. */
  first?: boolean;
  weight?: number;
  /** No clean way out: every answer sounds reasonable and even the best one costs something. */
  hard?: boolean;
  /** Plays when this stat reaches 100, once a season. */
  peak?: StatKey;
}

/* ------------------------------------------------------------------ *
 * Mail, jobs and history
 * ------------------------------------------------------------------ */

export type MailKind = 'invite' | 'offer' | 'rejection' | 'nolist' | 'flavor';

/** Lifecycle of invites and offers. An invite becomes "accepted" once the interview starts. */
export type OfferStatus = 'open' | 'accepted' | 'declined' | 'expired' | 'withdrawn';

export interface Mail {
  id: string;
  week: number;
  kind: MailKind;
  read: boolean;
  company?: CompanyId;
  flavorId?: string;
  /** Invites and offers lapse after this week. */
  expiresWeek?: number;
  referral?: boolean;
  /** Headhunted after a stat reached 100: a harder interview for a better package. */
  hard?: boolean;
  correct?: number;
  /** Rejected by HR despite a passing technical score. */
  vetoed?: boolean;
  /** Offered package in the company's pay unit. */
  pkg?: number;
  status?: OfferStatus;
  negotiated?: 'won' | 'lost';
}

export type CompanyStatus = 'open' | 'applied' | 'invited' | 'interviewed' | 'offer' | 'cooldown';

export interface CompanyRecord {
  status: CompanyStatus;
  /** For cooldown: the company can be applied to again from this week. */
  until?: number;
  interviews: number;
}

export interface InterviewRecord {
  weather?: Weather;
  company: CompanyId;
  week: number;
  correct: number;
  impression: number;
  hrScore: number;
  /** HR questions asked. Older saves had two. */
  hrTotal?: number;
  passed: boolean;
  /** The technical score was enough, but the HR round wasn't. */
  vetoed?: boolean;
  /** Results land in the inbox at the end of the week. */
  revealed: boolean;
  pkg?: number;
  deltas: StatEffects;
  xp: number;
  /** Highest nerves reached during the interview. */
  peakNerves?: number;
}

export interface DecisionRecord {
  scenarioId: string;
  week: number;
  choiceId: string | null;
  verdict: Verdict;
  tone: Tone | null;
  effects: StatEffects;
  /** Who he was seeing, for love-life scenes with someone from the app. */
  partner?: CastId;
}

export interface RecapLine {
  emoji: string;
  text: string;
  tone?: 'good' | 'bad' | 'neutral';
}

export interface WeekRecap {
  week: number;
  lines: RecapLine[];
  deltas: StatEffects;
}

export type EndingId =
  | 'burnout'
  | 'fired'
  | 'dream'
  | 'golden'
  | 'bigtech'
  | 'wallstreet'
  | 'rocket'
  | 'service'
  | 'telecom'
  | 'lala'
  | 'loyal'
  | 'founder'
  | 'influencer'
  | 'comfort';

export interface Ending {
  id: EndingId;
  emoji: string;
  title: string;
  tone: 'great' | 'good' | 'mixed' | 'bad';
  text: string;
  /** How to reach it — shown for locked endings in the gallery. */
  hint: string;
}

/* ------------------------------------------------------------------ *
 * Love life
 * ------------------------------------------------------------------ */

export interface DatingMatch {
  id: CastId;
  /** She unmatches after this week if there's still no first date. */
  expiresWeek: number;
  /** How well the opening line went. Missing until Sachin has said something. */
  opener?: 'best' | 'okay';
}

export interface DatingState {
  /** Week the current deck was dealt: one session per week. */
  week: number;
  /** Profiles still to look at, top card first. */
  deck: CastId[];
  likesLeft: number;
  matches: DatingMatch[];
  /** Profiles already shown, so a new deck starts with new faces. */
  seen: CastId[];
  /** Who Sachin is with (or was with last) from the app. Null means the love life is Riya's story. */
  partner: CastId | null;
}

export type RomanceOutcome = 'married' | 'engaged' | 'together' | 'split' | 'calledoff' | null;

export type AchievementId = 'just_married' | 'engaged' | 'called_off' | 'first_offer' | 'top_tier' | 'perfect_ten' | 'maxed_out';

export interface EndingState {
  id: EndingId;
  week: number;
  company?: CompanyId;
  pkg?: number;
  romance: RomanceOutcome;
}

/* ------------------------------------------------------------------ *
 * Save game
 * ------------------------------------------------------------------ */

export type Phase = 'intro' | 'hub' | 'interview' | 'reaction' | 'weekend' | 'ending';

export interface GameState {
  version: 2;
  phase: Phase;
  /** Fact/tip card ids for the opening deck. */
  facts: string[];
  background: BackgroundId | null;
  week: number;
  ap: number;
  stats: Stats;
  xp: number;
  level: number;
  perks: PerkId[];
  /** Non-empty while a level-up perk pick is waiting. */
  perkChoices: PerkId[];
  pendingPicks: number;
  flags: string[];
  companies: Partial<Record<CompanyId, CompanyRecord>>;
  applications: CompanyId[];
  mails: Mail[];
  opportunities: string[];
  takenOpps: string[];
  activities: ActivityId[];
  buffs: { mock: number; referrals: CompanyId[] };
  interview: InterviewSession | null;
  /** Index into history.interviews for the reaction screen. */
  lastInterview: number | null;
  weekend: { scenarioId: string | null; recap: WeekRecap | null } | null;
  /** Dating app and current partner. Missing in saves from before the app existed. */
  dating?: DatingState;
  /** The engagement, the wedding, or how long a broken one hurts. Missing in saves from before weddings. */
  love?: { engagedWeek?: number; marriedWeek?: number; heartbrokenUntil?: number };
  /** Won this season, oldest first. */
  achievements?: AchievementId[];
  /** Who turned down a date this week. Cleared every week. */
  saidNo?: CastId[];
  /** Set once Sachin accepts an offer: he serves notice before the ending. */
  notice: { company: CompanyId; pkg: number; weeksLeft: number } | null;
  ending: EndingState | null;
  history: {
    interviews: InterviewRecord[];
    decisions: DecisionRecord[];
    recaps: WeekRecap[];
    statLog: Stats[];
  };
  /**
   * Oldest first, and missing in saves from before each existed. missions: played mission ids;
   * stories: comics shown; mock: questions Ananya has asked; games: mini-game rounds played.
   */
  seen: { scenarios: string[]; questions: string[]; hr: string[]; opps: string[]; /** Weekly chances that have been on the table, taken or not. */ offered?: string[]; flavor: string[]; missions?: string[]; stories?: string[]; mock?: string[]; games?: string[] };
  startedAt: number;
}
