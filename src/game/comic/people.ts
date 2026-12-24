import type { CastId, Persona } from '../types';
import type { Look, Shot } from './Bust';

/* Which photographs exist for each group: <name>.<shot>.webp in public/noir/people. */
const PLAYER: Shot[] = ['neutral', 'cold', 'stern', 'smile', 'smirk', 'talk', 'worried', 'surprised', 'panic', 'sweat'];
const COLLEAGUE: Shot[] = ['neutral', 'smile', 'smirk', 'stern', 'talk', 'worried', 'disappointed', 'surprised'];
const DATE: Shot[] = ['smile', 'disappointed'];
const PANEL: Shot[] = ['cold', 'smile', 'smirk', 'talk', 'disappointed', 'stern'];

/** Sachin's face stays the same in every panel, so players recognise him at a glance. */
export const SACHIN_LOOK: Look = { photo: 'sachin', shots: PLAYER };

const COLLEAGUES = ['rakesh', 'pooja', 'rohit', 'ananya', 'vikram', 'meera', 'riya', 'neha', 'tanmay', 'shreya', 'karthik', 'sam', 'tanvi'] as const;
type Colleague = (typeof COLLEAGUES)[number];
const DATES: Exclude<CastId, Colleague>[] = ['kavya', 'isha', 'naina', 'tara', 'zoya', 'aditi', 'leela', 'sana', 'divya', 'anjali', 'farah', 'nikita', 'match'];

export const CAST_LOOKS = Object.fromEntries([
  ...COLLEAGUES.map((id) => [id, { photo: id, shots: COLLEAGUE }]),
  ...DATES.map((id) => [id, { photo: id, shots: DATE }]),
]) as Record<CastId, Look>;

/* ------------------------------------------------------------------ *
 * Interviewers and HR: one face per person, found by name
 * ------------------------------------------------------------------ */

/** "Oliver D’Mello" → "oliver-dmello", "Mr. Jha (Jha ji)" → "mr-jha". */
export const photoStem = (name: string): string =>
  name
    .replace(/\(.*?\)/g, '')
    .replace(/^Dr\.\s*/, '')
    .replace(/[’'.]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z]+/g, '-');

export const personaLook = (p: Persona): Look => ({ photo: photoStem(p.name), shots: PANEL });

/* ------------------------------------------------------------------ *
 * Strangers in waiting rooms, and the director who sits in
 * ------------------------------------------------------------------ */

export const hash = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
const pick = <T,>(arr: readonly T[], seed: string): T => arr[hash(seed) % arr.length];

const RIVALS = ['rival-1', 'rival-2', 'rival-3', 'rival-4', 'rival-5', 'rival-6'];
const DIRECTORS = ['director', 'directress'];

export const strangerLook = (seed: string): Look => ({ photo: pick(RIVALS, seed), shots: ['smirk'] });
export const directorLook = (seed: string): Look => ({ photo: pick(DIRECTORS, seed), shots: ['cold'] });
