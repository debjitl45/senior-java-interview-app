import type { CastId, Persona } from '../types';
import type { Hair, Look, Outfit } from './Bust';

/** Sachin's look stays the same in every panel, so players recognise him at a glance. */
export const SACHIN_LOOK: Look = {
  skin: '#b07a55',
  hair: 'side',
  hairColor: '#1b1310',
  outfit: 'shirt',
  color: '#3f5f80',
  beard: 'stubble',
  lanyard: true,
};

export const CAST_LOOKS: Record<CastId, Look> = {
  rakesh: { skin: '#a8714c', hair: 'short', hairColor: '#2b2420', outfit: 'shirt', color: '#565a66', beard: 'beard', glasses: true, older: true },
  pooja: { skin: '#b98260', hair: 'bun', hairColor: '#1d1411', outfit: 'blazer', color: '#5c2742', soft: true, earrings: true },
  rohit: { skin: '#b37b56', hair: 'crop', hairColor: '#120d0b', outfit: 'polo', color: '#26282e', beard: 'stubble' },
  ananya: { skin: '#ad7653', hair: 'ponytail', hairColor: '#1a1210', outfit: 'shirt', color: '#2e5a4e', soft: true, glasses: true, lanyard: true },
  vikram: { skin: '#9c6847', hair: 'curly', hairColor: '#17110e', outfit: 'hoodie', color: '#584432', beard: 'stubble' },
  meera: { skin: '#b17b57', hair: 'wavy', hairColor: '#2a1f1a', outfit: 'blazer', color: '#23252c', soft: true, glasses: true, earrings: true },
  riya: { skin: '#b9825d', hair: 'wavy', hairColor: '#20150f', outfit: 'kurta', color: '#6d4d82', soft: true, earrings: true },
  neha: { skin: '#a97350', hair: 'long', hairColor: '#160f0c', outfit: 'shirt', color: '#48607a', soft: true, lanyard: true },
  tanmay: { skin: '#a16c49', hair: 'curly', hairColor: '#120c0a', outfit: 'hoodie', color: '#34466a' },
  shreya: { skin: '#b47d58', hair: 'bun', hairColor: '#1b1310', outfit: 'kurta', color: '#93662f', soft: true, bindi: true },
  karthik: { skin: '#8b5a3b', hair: 'crop', hairColor: '#0f0b09', outfit: 'shirt', color: '#3a3a44', beard: 'beard', glasses: true },
  sam: { skin: '#d39d77', hair: 'short', hairColor: '#7a5a3a', outfit: 'tee', color: '#56606f' },
  tanvi: { skin: '#e0b28f', hair: 'long', hairColor: '#2a1c14', outfit: 'shirt', color: '#8a8f99', soft: true },

  /* People on the dating app */
  kavya: { skin: '#b9825d', hair: 'wavy', hairColor: '#3a2318', outfit: 'tee', color: '#c96f4a', soft: true, glasses: true, earrings: true },
  isha: { skin: '#a97350', hair: 'ponytail', hairColor: '#17100d', outfit: 'polo', color: '#2f7a63', soft: true },
  naina: { skin: '#c08a64', hair: 'long', hairColor: '#1a1210', outfit: 'blazer', color: '#2a2540', soft: true, earrings: true },
  tara: { skin: '#9c6847', hair: 'wavy', hairColor: '#241510', outfit: 'hoodie', color: '#b98a1e', soft: true },
  zoya: { skin: '#d39d77', hair: 'wavy', hairColor: '#4a2c1c', outfit: 'shirt', color: '#2b7f92', soft: true, earrings: true },
  aditi: { skin: '#ad7653', hair: 'bun', hairColor: '#1b1310', outfit: 'tee', color: '#5f7f3a', soft: true, glasses: true },
  leela: { skin: '#8b5a3b', hair: 'bun', hairColor: '#120c0a', outfit: 'kurta', color: '#a8623a', soft: true, earrings: true, bindi: true },
  sana: { skin: '#e0b28f', hair: 'long', hairColor: '#2a1c14', outfit: 'shirt', color: '#a83d4a', soft: true },
  divya: { skin: '#a16c49', hair: 'long', hairColor: '#0f0b09', outfit: 'saree', color: '#b5532a', soft: true, earrings: true, bindi: true },
  anjali: { skin: '#b47d58', hair: 'ponytail', hairColor: '#1d1411', outfit: 'blazer', color: '#34506e', soft: true, glasses: true },
  farah: { skin: '#cf9a78', hair: 'bun', hairColor: '#3b2016', outfit: 'shirt', color: '#d8cfc4', soft: true, earrings: true },
  nikita: { skin: '#b07a55', hair: 'ponytail', hairColor: '#2a1a12', outfit: 'tee', color: '#5a4fa3', soft: true },
  match: { skin: '#b07a55', hair: 'long', hairColor: '#1a1210', outfit: 'kurta', color: '#7b2d5b', soft: true },
};

/* ------------------------------------------------------------------ *
 * Interviewers, HR and strangers: derived from their avatar emoji.
 * ------------------------------------------------------------------ */

const hash = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
const pick = <T,>(arr: readonly T[], h: number, salt = 0): T => arr[(h >>> salt) % arr.length];

const SKIN_TONES: [string, string][] = [
  ['\u{1F3FB}', '#e3b694'],
  ['\u{1F3FC}', '#d39d77'],
  ['\u{1F3FD}', '#b07a55'],
  ['\u{1F3FE}', '#8b5a3b'],
  ['\u{1F3FF}', '#5f3b27'],
];
const DEFAULT_SKINS = ['#b07a55', '#9f6b49', '#c08a64', '#8f5f40'];
const HAIR_COLORS = ['#15100d', '#1d1512', '#2a1e17', '#100c0a'];
const SUIT_COLORS = ['#23262e', '#2c3442', '#3b3f4a', '#1f2a36', '#40343a', '#2f3a33'];
const SHIRT_COLORS = ['#e2ddd2', '#9fb3c8', '#c9b8a0', '#7c8a9a', '#a7a1b5', '#5d6f86'];
const TIES = ['#7a1f2b', '#1f3a6b', '#3d3d3d', '#5a4a1a'];

export const lookFor = (key: string, avatar: string): Look => {
  const h = hash(key);
  const has = (cp: string) => avatar.includes(cp);
  const skin = SKIN_TONES.find(([m]) => has(m))?.[1] ?? pick(DEFAULT_SKINS, h);
  const woman = has('\u{1F469}') || has('\u{1F475}');
  const elder = has('\u{1F474}') || has('\u{1F475}') || has('\u{1F9B3}');
  const bald = has('\u{1F9B2}');
  const curly = has('\u{1F9B1}');
  const bearded = has('\u{1F9D4}');
  const suit = has('\u{1F4BC}') || has('⚖') || has('\u{1F935}');
  const techie = has('\u{1F4BB}') || has('\u{1F393}');

  const hairColor = elder ? pick(['#cfcac2', '#a9a49d', '#8d8780'], h, 3) : pick(HAIR_COLORS, h, 3);
  const hair: Hair = bald
    ? 'bald'
    : curly
      ? 'curly'
      : woman
        ? pick<Hair>(['bun', 'long', 'wavy', 'ponytail'], h, 5)
        : elder
          ? pick<Hair>(['short', 'bald', 'crop'], h, 5)
          : pick<Hair>(['short', 'side', 'crop', 'curly'], h, 5);

  const outfit: Outfit = suit ? 'blazer' : techie ? pick<Outfit>(['tee', 'hoodie', 'shirt', 'polo'], h, 7) : woman ? pick<Outfit>(['shirt', 'kurta', 'blazer', 'saree'], h, 7) : pick<Outfit>(['shirt', 'polo', 'shirt'], h, 7);
  const color = outfit === 'blazer' ? pick(SUIT_COLORS, h, 9) : outfit === 'kurta' || outfit === 'saree' ? pick(['#7b4f2e', '#5d3f6e', '#2f5a5a', '#8a3a3a'], h, 9) : pick(SHIRT_COLORS, h, 9);

  return {
    skin,
    hair,
    hairColor,
    outfit,
    color,
    soft: woman,
    older: elder,
    beard: bearded ? 'beard' : !woman && (h >>> 11) % 4 === 0 ? 'stubble' : !woman && (h >>> 11) % 7 === 1 ? 'mustache' : undefined,
    glasses: (h >>> 13) % 3 === 0 || elder,
    tie: outfit === 'blazer' && !woman && (h >>> 15) % 2 === 0 ? pick(TIES, h, 17) : undefined,
    earrings: woman && (h >>> 19) % 2 === 0,
    bindi: woman && (h >>> 21) % 4 === 0,
    lanyard: !suit && (h >>> 23) % 3 === 0,
  };
};

export const personaLook = (p: Persona): Look => lookFor(p.name, p.avatar);

/** Strangers in waiting rooms and lifts. */
export const strangerLook = (seed: string): Look => {
  const h = hash(seed);
  const woman = h % 2 === 0;
  return lookFor(seed, woman ? '\u{1F469}' : h % 3 === 0 ? '\u{1F9D4}' : '\u{1F468}\u{1F4BB}');
};
