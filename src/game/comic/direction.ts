import type { CastId, ScenarioCategory, Tone, Verdict } from '../types';
import type { Expression } from './Bust';
import type { ChatApp } from './Panel';
import type { SceneKind } from './scenes';

/* ------------------------------------------------------------------ *
 * Where a scene happens
 * ------------------------------------------------------------------ */

export interface Staging {
  scene: SceneKind;
  /** Set when the whole scene plays out on a screen. */
  chat?: ChatApp;
}

// Order matters: the first match wins.
const PLACES: [RegExp, Staging][] = [
  [/whatsapp/i, { scene: 'home', chat: 'whatsapp' }],
  [/slack|^#|\bdms?\b|message/i, { scene: 'desk', chat: 'slack' }],
  [/jira|pull request|ticket|team board|alerts/i, { scene: 'desk', chat: 'ticket' }],
  [/inbox|e-?mail|distribution list|newsletter|calendar|outlook|portal|hackathon announcement/i, { scene: 'desk', chat: 'email' }],
  [/auditorium|all-hands|town hall|demo day/i, { scene: 'stage' }],
  [/bridge call|teams call|team call|on the call|video/i, { scene: 'call' }],
  [/cafeteria|café|cafe|canteen/i, { scene: 'cafeteria' }],
  [/pantry|coffee/i, { scene: 'pantry' }],
  [/cabin|casual chat|1:1/i, { scene: 'cabin' }],
  [/rooftop/i, { scene: 'restaurant' }],
  [/terrace/i, { scene: 'terrace' }],
  // Hers, with the good plates out. His own flat is just "Home".
  [/parents’ home|\{her\}’s home/i, { scene: 'familyhome' }],
  [/bedroom|laptop|phone call|home/i, { scene: 'home' }],
  [/bowling/i, { scene: 'bowling' }],
  [/offsite|lawn|outing/i, { scene: 'party' }],
  [/hills/i, { scene: 'hills' }],
  [/park/i, { scene: 'park' }],
  [/meeting room|conference|war room|review|planning|committee|stand-up|room for/i, { scene: 'conference' }],
];

export const stagingFor = (location: string): Staging => PLACES.find(([re]) => re.test(location))?.[1] ?? { scene: 'office' };

/** "War room · Release review, 9:40 PM" and "Release channel · 21:05 IST" are both after hours. */
export const isLate = (location: string): boolean => /\b(?:8|9|10|11):\d\d PM|\b[1-4]:\d\d AM|\b2[0-3]:\d\d\b/.test(location);

/** Set dressing written into the backdrop: a nameplate, a whiteboard heading or a call title. */
export const setLabel = (location: string, scene: SceneKind): string | undefined => {
  const l = location.toLowerCase();
  switch (scene) {
    case 'cabin':
      return l.includes('meera') ? 'DIRECTOR' : l.includes('rakesh') ? 'ENG. MANAGER' : l.includes('hr') ? 'HR' : undefined;
    case 'conference':
      if (l.includes('war room')) return 'RELEASE 4.2 · GO / NO-GO';
      if (l.includes('planning')) return 'SPRINT 15 PLAN';
      if (l.includes('review')) return l.includes('architecture') ? 'ARCH REVIEW' : 'SPRINT REVIEW';
      if (l.includes('committee')) return 'CONFIDENTIAL';
      if (l.includes('stand-up')) return 'STAND-UP';
      if (l.includes('appraisal')) return 'APPRAISALS 2026';
      return undefined;
    case 'stage':
      return l.includes('demo') ? 'DEMO DAY' : l.includes('town hall') ? 'TOWN HALL' : 'ALL HANDS';
    case 'call':
      return location.split('·')[0].trim();
    default:
      return undefined;
  }
};

/* ------------------------------------------------------------------ *
 * How a line is delivered
 * ------------------------------------------------------------------ */

export interface Delivery {
  text: string;
  /** Typed into a chat app instead of spoken. */
  app?: ChatApp;
  /** The stage direction it came with, e.g. "incident channel". */
  marker?: string;
  whisper?: boolean;
  video?: boolean;
  /** Stage direction to show as a small caption, e.g. "walking past". */
  direction?: string;
}

const CHAT_MARKERS: [RegExp, ChatApp][] = [
  [/^(email)$/i, 'email'],
  [/^(text|private message|in the group|forwards meme)$/i, 'whatsapp'],
  [/^(on chat|chat|incident channel|typing\.\.\.)$/i, 'slack'],
];

export const deliveryOf = (line: string): Delivery => {
  const m = line.match(/^\(([^)]+)\)\s*/);
  if (!m) return { text: line };
  const marker = m[1].trim();
  const text = line.slice(m[0].length) || '…';
  const app = CHAT_MARKERS.find(([re]) => re.test(marker))?.[1];
  if (app) return { text, app, marker };
  if (/whisper/i.test(marker)) return { text, whisper: true };
  if (/video/i.test(marker)) return { text, video: true };
  return { text, direction: marker };
};

/* ------------------------------------------------------------------ *
 * Faces
 * ------------------------------------------------------------------ */

/** Each regular has a resting face; lines push it around a little. */
const TEMPERAMENT: Record<CastId, Expression> = {
  rakesh: 'frown',
  pooja: 'neutral',
  rohit: 'smirk',
  ananya: 'neutral',
  vikram: 'smile',
  meera: 'cold',
  riya: 'smile',
  neha: 'worried',
  tanmay: 'worried',
  shreya: 'talk',
  karthik: 'cold',
  sam: 'smile',
  tanvi: 'worried',
  kavya: 'smile',
  isha: 'smile',
  naina: 'smile',
  tara: 'smile',
  zoya: 'smile',
  aditi: 'smile',
  leela: 'smile',
  sana: 'smile',
  divya: 'smile',
  anjali: 'smile',
  farah: 'smile',
  nikita: 'smile',
  match: 'smile',
};

export const speakerFace = (who: CastId, line: string, aside?: boolean): Expression => {
  if (aside) return who === 'rohit' || who === 'vikram' ? 'smirk' : 'talk';
  const rest = TEMPERAMENT[who];
  if (/\?!|!\?/.test(line)) return 'surprised';
  if (/!/.test(line) && (rest === 'frown' || rest === 'cold')) return 'angry';
  if (/\?\s*$/.test(line) && rest !== 'smirk') return 'talk';
  return rest;
};

/** Sachin's face while he decides. */
export const decisionFace: Record<ScenarioCategory, Expression> = {
  conflict: 'frown',
  impact: 'cold',
  comms: 'worried',
  romance: 'surprised',
  posh: 'worried',
  wfo: 'frown',
  politics: 'cold',
  career: 'worried',
};

export const toneFace: Record<Tone, Expression> = {
  Diplomatic: 'neutral',
  Assertive: 'angry',
  Honest: 'talk',
  Strategic: 'smirk',
  Passive: 'worried',
  Emotional: 'frown',
  Evasive: 'worried',
  Savage: 'smirk',
};

/** How the other person takes it. The bosses get angry; everyone else is let down. */
export const outcomeFace = (who: CastId, verdict: Verdict): Expression => {
  if (verdict === 'best') return 'smile';
  if (verdict === 'okay') return 'neutral';
  return who === 'rakesh' || who === 'meera' || who === 'karthik' ? 'angry' : 'disappointed';
};

/* ------------------------------------------------------------------ *
 * Chapters
 * ------------------------------------------------------------------ */

export const partFor = (week: number): string =>
  week <= 10 ? 'Part I · The Indian Dream' : week <= 20 ? 'Part II · A Cold Day in Appraisal Season' : 'Part III · Night Shift Birds';

export const chapterTitle = (codename: string): string => {
  const t = codename.replace(/^OPERATION:\s*/i, '').toLowerCase();
  return t.replace(/(^|[\s-])\S/g, (c) => c.toUpperCase());
};
