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

const BAR_RAISER: Shot[] = ['cold', 'smile', 'disappointed', 'stern'];
const BAR_RAISERS = new Set([
  'manpreet-bedi', 'karma-bhutia', 'sebastian-kurian', 'ira-wadia', 'subroto-ghosh', 'shalini-nambiar', 'vasudha-seshadri', 'zubin-kapadia',
  'gayatri-phadke', 'shrikant-gokhale', 'philippa-castellino', 'suresh-gowda', 'jahnavi-hegde', 'girija-natarajan', 'charlotte-dias', 'jignesh-zaveri',
]);

/* Recruiters who only ever do the last round have the three faces it needs. */
const RECRUITER: Shot[] = ['cold', 'smile', 'disappointed'];
const RECRUITERS = new Set([
  'joel-varghese', 'rhea-contractor', 'mallika-dasgupta', 'cyrus-daruwala', 'tejal-oswal', 'irfan-shaikh', 'clement-rozario', 'kiara-sequeira', 'percy-dubash', 'neil-rebello',
  'revati-bhosale', 'aniruddha-deo', 'florence-lobo', 'tushar-wagle', 'simran-chawla', 'murugan-selvam', 'basavaraj-hiremath', 'abhinav-tandon', 'komal-vaghela',
]);

/* People he meets at events. */
const GUEST: Shot[] = ['cold', 'smile'];
const GUESTS = new Set([
  'ganesh-pai', 'mehul-trivedi', 'lalita-kamat', 'harish-poojary', 'om-prakash-dhingra', 'rocky-malhotra', 'saraswathi-raman', 'zeenat-merchant', 'atharva-joglekar', 'kunal-bajwa',
  'yusuf-ansari', 'deepa-nair',
]);

export const personaLook = (p: Pick<Persona, 'name'>): Look => {
  const photo = photoStem(p.name);
  return { photo, shots: GUESTS.has(photo) ? GUEST : RECRUITERS.has(photo) ? RECRUITER : BAR_RAISERS.has(photo) ? BAR_RAISER : PANEL };
};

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
