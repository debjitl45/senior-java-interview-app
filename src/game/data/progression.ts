import type { Activity, ActivityId, ActivityPlan, Background, BackgroundId, Perk, PerkId, StatEffects } from '../types';

/* ------------------------------------------------------------------ *
 * Backgrounds — the character-creation pick. Same Sachin, different build.
 * ------------------------------------------------------------------ */

export const BACKGROUNDS: Record<BackgroundId, Background> = {
  topper: {
    id: 'topper',
    emoji: '\u{1F393}',
    name: 'The Topper',
    tagline: 'NIT gold medallist. Can invert a binary tree blindfolded.',
    desc: 'Strong technical base, average people skills. Interviews feel easier; office politics does not.',
    stats: { skill: 58, charisma: 32, energy: 70, sanity: 55, reputation: 50, network: 40, romance: 0, money: 55 },
  },
  fighter: {
    id: 'fighter',
    emoji: '\u{1F94A}',
    name: 'Tier-3 Fighter',
    tagline: 'Self-taught from YouTube at 2x speed. Never gives up.',
    desc: 'Balanced and resilient: more energy and sanity, less money. The underdog build.',
    stats: { skill: 45, charisma: 42, energy: 82, sanity: 68, reputation: 55, network: 32, romance: 0, money: 15 },
  },
  talker: {
    id: 'talker',
    emoji: '\u{1F3A4}',
    name: 'The Smooth Talker',
    tagline: 'Won every college debate. Also the fest anchor.',
    desc: 'Great at HR rounds, negotiation and politics. Needs to grind for the technical rounds.',
    stats: { skill: 36, charisma: 62, energy: 72, sanity: 60, reputation: 52, network: 55, romance: 0, money: 25 },
  },
  nepo: {
    id: 'nepo',
    emoji: '\u{1F48E}',
    name: 'The Nepo Kid',
    tagline: 'Papa knows a guy. Papa knows every guy.',
    desc: 'Big savings and a huge network, but skills and grit are... a work in progress.',
    stats: { skill: 34, charisma: 46, energy: 75, sanity: 72, reputation: 45, network: 68, romance: 0, money: 80 },
  },
};

export const BACKGROUND_IDS: BackgroundId[] = ['topper', 'fighter', 'talker', 'nepo'];

/* ------------------------------------------------------------------ *
 * Perks — one pick from three at every level-up.
 * ------------------------------------------------------------------ */

export const PERKS: Record<PerkId, Perk> = {
  night_owl: { id: 'night_owl', emoji: '\u{1F989}', name: 'Night Owl', desc: '+1 action point every week.' },
  zen: { id: 'zen', emoji: '\u{1F9D8}', name: 'Zen Mode', desc: 'Sanity losses are 30% smaller.' },
  chai: { id: 'chai', emoji: '☕', name: 'Chai Powered', desc: '+10 extra energy at the start of every week.' },
  monk: { id: 'monk', emoji: '\u{1F4DA}', name: 'LeetCode Monk', desc: 'Grinding gives +2 extra skill.' },
  silver: { id: 'silver', emoji: '\u{1F5E3}️', name: 'Silver Tongue', desc: '+25% negotiation success and warmer HR rounds.' },
  connector: { id: 'connector', emoji: '\u{1F578}️', name: 'Super Connector', desc: 'Recruiters reach out more; networking gives +3 extra.' },
  hoarder: { id: 'hoarder', emoji: '\u{1F6DF}', name: 'Lifeline Hoarder', desc: 'An extra 50:50 in every interview.' },
  teflon: { id: 'teflon', emoji: '\u{1F6E1}️', name: 'Teflon', desc: 'Reputation losses are 30% smaller.' },
  frugal: { id: 'frugal', emoji: '\u{1F4B8}', name: 'Frugal', desc: 'Spending costs half; +₹5k every payday.' },
  clutch: { id: 'clutch', emoji: '\u{1F3AF}', name: 'Clutch Player', desc: '+10 seconds on every interview clock.' },
};

export const PERK_IDS = Object.keys(PERKS) as PerkId[];

/** Cumulative XP needed for each level; index 0 is level 1. */
export const LEVEL_XP = [0, 150, 400, 750, 1200, 1750, 2400, 3200, 4100, 5100];

/* ------------------------------------------------------------------ *
 * Weekly activities — each costs one action point.
 * ------------------------------------------------------------------ */

/** Date night, by budget. Cheapest first. */
const DATE_PLANS: ActivityPlan[] = [
  {
    id: 'home',
    emoji: '\u{1F37F}',
    name: 'Netflux & chill at the flat',
    desc: 'One blanket, two mugs, and forty minutes of choosing what to watch.',
    cost: 1,
    effects: { romance: 6, sanity: 8 },
    xp: 6,
    notFirst: true,
  },
  {
    id: 'cafe',
    emoji: '☕',
    name: 'Café and a long walk',
    desc: 'Filter coffee, no hurry, and nobody says the word “sprint”.',
    cost: 3,
    effects: { romance: 8, sanity: 6 },
    xp: 8,
  },
  {
    id: 'movie',
    emoji: '\u{1F3AC}',
    name: 'A film at JVM Cinemas',
    desc: '“Write once, watch anywhere.” The tickets are cheap. The popcorn isn’t.',
    cost: 3,
    effects: { romance: 7, sanity: 8 },
    xp: 8,
  },
  {
    id: 'arcade',
    emoji: '\u{1F3B3}',
    name: 'Bowling and the arcade',
    desc: 'Rented shoes, neon lights, and a claw machine that has never let anyone win.',
    cost: 4,
    effects: { romance: 11, sanity: 8, energy: -4 },
    xp: 10,
  },
  {
    id: 'rooftop',
    emoji: '\u{1F303}',
    name: 'Rooftop dinner',
    desc: 'Fairy lights, live music, and a bill that needs its own design review.',
    cost: 5,
    effects: { romance: 12, sanity: 8 },
    xp: 12,
  },
  {
    id: 'mall',
    emoji: '\u{1F6CD}️',
    name: 'Shopping at the mall',
    desc: 'You’re only going for socks. Four bags later, you’re still going for socks.',
    cost: 6,
    effects: { romance: 14, sanity: 6 },
    xp: 12,
  },
];

/** A first date is somewhere with other people in it. */
export const FIRST_DATE_PLANS = DATE_PLANS.filter((p) => !p.notFirst);

export type WeddingKind = 'big' | 'court';

/** Two ways to get married. What they do is the same in the scene and on the Home tab. */
export const WEDDINGS: Record<WeddingKind, { name: string; cost: number; effects: StatEffects }> = {
  big: { name: 'The big wedding', cost: 30, effects: { sanity: 20, reputation: 6, network: 6, energy: -10 } },
  court: { name: 'A court wedding', cost: 0, effects: { sanity: 18, reputation: 2 } },
};

export const ACTIVITIES: Record<ActivityId, Activity> = {
  grind: {
    id: 'grind',
    emoji: '\u{1F4DA}',
    name: 'Grind LeetCode',
    desc: 'Solve a classic interview problem: pick the approach, build the code, dry-run it.',
    effects: { skill: 4, energy: -12, sanity: -2 },
    xp: 10,
  },
  recharge: {
    id: 'recharge',
    emoji: '\u{1F9D8}',
    name: 'Recharge',
    desc: 'No tasks, no puzzles. Sleep in, gym, mom’s phone call. Touch grass.',
    effects: { energy: 22, sanity: 8 },
    xp: 6,
  },
  network: {
    id: 'network',
    emoji: '\u{1F91D}',
    name: 'Network',
    desc: 'Meet somebody interesting near the snacks. No clock, no pitch, no wrong answers.',
    effects: { network: 5, charisma: 2, energy: -4, sanity: 2 },
    xp: 10,
  },
  impress: {
    id: 'impress',
    emoji: '\u{1F4BC}',
    name: 'Impress at work',
    desc: 'Take the ticket nobody wants: a prod bug, a broken deploy, an incident.',
    effects: { reputation: 6, skill: 1, energy: -10, sanity: -2 },
    xp: 10,
  },
  present: {
    id: 'present',
    emoji: '\u{1F3A4}',
    name: 'Demo day',
    desc: 'Show the office something silly that you built. Whatever breaks, they’ll clap.',
    effects: { charisma: 4, reputation: 2, energy: -4, sanity: 2 },
    xp: 10,
  },
  date: {
    id: 'date',
    emoji: '❤️',
    name: 'Date night',
    desc: 'An evening with {her}. Phone face-down. Mostly. Pick a plan your wallet can survive.',
    effects: DATE_PLANS[0].effects,
    xp: DATE_PLANS[0].xp,
    requires: 'romance',
    plans: DATE_PLANS,
  },
};

export const ACTIVITY_IDS: ActivityId[] = ['grind', 'recharge', 'network', 'impress', 'present', 'date'];
