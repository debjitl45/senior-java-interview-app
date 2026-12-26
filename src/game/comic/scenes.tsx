import React, { memo } from 'react';
import type { CompanyId } from '../types';
import { noirAsset, shotFor, type Look } from './Bust';
import { placeOf } from '../data/places';
import { CAST_LOOKS, SACHIN_LOOK, hash } from './people';

/**
 * Photographic backdrops for comic panels, all framed 16:10 and cropped to the panel ("slice").
 * Lettering that belongs to the set (a nameplate, the projector screen, a company sign) is laid
 * over the photo in the same 320×200 space, so it stays put however the panel is cropped.
 */

export type SceneKind =
  | 'office'
  | 'desk'
  | 'conference'
  | 'cabin'
  | 'pantry'
  | 'cafeteria'
  | 'call'
  | 'stage'
  | 'terrace'
  | 'restaurant'
  | 'home'
  | 'park'
  | 'hills'
  | 'party'
  | 'city'
  | 'street'
  | 'outside'
  | 'reception'
  | 'waiting'
  | 'interview'
  | 'lift'
  // Out of the office: dates, days off and bad evenings.
  | 'cafe'
  | 'bookshop'
  | 'foodstreet'
  | 'gig'
  | 'comedy'
  | 'busstop'
  | 'noodles'
  | 'bed'
  | 'gym'
  | 'cricket'
  | 'beach'
  | 'balcony'
  | 'tapri'
  | 'hackathon'
  | 'bowling'
  | 'arcade'
  | 'mall'
  | 'cinema'
  | 'movienight'
  | 'expo'
  // The ring, the wedding, and the wedding that wasn't.
  | 'engagement'
  | 'wedding'
  | 'pheras'
  | 'emptymandap'
  | 'familyhome'
  // Seen from behind: the two of them, and just him.
  | 'together'
  | 'skyline'
  | 'alone';

export interface SceneOpts {
  /** The company whose building ("street") or lobby ("reception") this is. */
  company?: CompanyId;
  /** Short text: a meeting-room heading, a nameplate or a call title. */
  label?: string;
  /** Rooms with several photos pick one by this, so a story stays in the same room throughout. */
  seed?: string;
  /** After hours: the lights are off and most people have gone home. */
  late?: boolean;
  /** Names for the side tiles of a video call. */
  names?: string[];
}

/* ------------------------------------------------------------------ *
 * Video calls: a drawn app window with photographic tiles
 * ------------------------------------------------------------------ */

const EVERYONE: Record<string, Look> = { sachin: SACHIN_LOOK, you: SACHIN_LOOK, ...CAST_LOOKS };
const lookNamed = (name: string): Look | undefined => EVERYONE[name.split(' ')[0].toLowerCase()];

const Call: React.FC<{ label?: string; names?: string[] }> = ({ label, names = [] }) => (
  <>
    <rect width="320" height="200" fill="#0a0c11" />
    <rect width="320" height="16" fill="#12151c" />
    <circle cx="10" cy="8" r="2.6" fill="#ff4d4d" />
    <text x="18" y="10.8" fontSize="7" fill="#9aa3b2" fontFamily="Inter, sans-serif">
      {label ?? 'Bridge call · 00:47:12'}
    </text>
    <rect x="8" y="22" width="198" height="152" rx="5" fill="#151a23" />
    {[22, 74, 126].map((y, i) => {
      const name = names[i] ?? ['Rakesh', 'Vikram', 'Karthik'][i];
      const look = lookNamed(name);
      return (
        <svg key={y} x="212" y={y} width="100" height="48" viewBox="0 0 100 48">
          <rect width="100" height="48" fill="#131821" />
          {/* The middle tile always has its camera off. */}
          {i === 1 || !look ? (
            <g>
              <circle cx="50" cy="22" r="11" fill="#3b4a66" />
              <text x="50" y="25.5" fontSize="9" textAnchor="middle" fill="#dfe7f5" fontFamily="Inter, sans-serif" fontWeight="700">
                {name.slice(0, 2).toUpperCase()}
              </text>
            </g>
          ) : (
            <image href={noirAsset(`people/${look.photo}.${shotFor(look, 'neutral')}.webp`)} x="24" y="-6" width="52" height="60.7" />
          )}
          <text x="4" y="44" fontSize="6" fill="#cfd6e2" fontFamily="Inter, sans-serif">
            {name}
          </text>
        </svg>
      );
    })}
    <rect x="0" y="180" width="320" height="20" fill="#12151c" />
    {[124, 144, 164].map((x) => (
      <circle key={x} cx={x} cy="190" r="6" fill="#262b35" />
    ))}
    <rect x="178" y="184" width="24" height="12" rx="6" fill="#d33b3b" />
  </>
);

/* ------------------------------------------------------------------ *
 * Lettering on the set
 * ------------------------------------------------------------------ */

const MONO = "'Courier Prime', 'Courier New', monospace";

const SetLettering: React.FC<{ kind: SceneKind; opts: SceneOpts }> = ({ kind, opts }) => {
  const { label, company } = opts;
  if (kind === 'reception' && company) return <image href={noirAsset(`signs/${company}.webp`)} x="36" y="36" width="160" height="50" />;
  if (!label) return null;
  switch (kind) {
    case 'conference':
      return (
        <text x="18" y="60" fontSize="7.6" fill="#0f1d3d" fontFamily={MONO} fontWeight="700" opacity="0.92">
          {label}
        </text>
      );
    case 'stage':
      return (
        <text x="160" y="72" fontSize="17" textAnchor="middle" fill="#1d2836" fontFamily="Inter, sans-serif" fontWeight="800" letterSpacing="1" opacity="0.9">
          {label}
        </text>
      );
    case 'cabin':
      return (
        <g transform="translate(43 26) rotate(-6.5 160 145)">
          <rect x="128" y="139" width="64" height="12" rx="1" fill="#15120d" stroke="#a98f55" strokeWidth="0.8" />
          <text x="160" y="147.6" fontSize="6.6" textAnchor="middle" fill="#d9c48d" fontFamily="Georgia, serif" fontWeight="700" letterSpacing="0.6">
            {label}
          </text>
        </g>
      );
    case 'lift':
      return (
        <g>
          <rect x="138" y="28" width="44" height="13" rx="2" fill="#0b0b0d" />
          <text x="160" y="37.6" fontSize="9" textAnchor="middle" fill="#ff7a4d" fontFamily={MONO} fontWeight="700">
            {label}
          </text>
        </g>
      );
    default:
      return null;
  }
};

/* ------------------------------------------------------------------ */

/** Rooms with more than one photo, and which of them suit office hours or a late night. */
const ROOMS: Partial<Record<SceneKind, { day: number[]; late: number[] }>> = {
  office: { day: [1, 3, 4, 5], late: [2, 6] },
  desk: { day: [1, 2], late: [1, 2] },
  conference: { day: [1, 2], late: [2] },
  pantry: { day: [1], late: [2] },
  // In step with OUTSIDE in data/places.ts.
  outside: { day: [1, 2, 3], late: [4, 5, 6] },
};

/** Which of a scene's photos to use, counting from 1. */
export const roomNumber = (kind: SceneKind, opts: SceneOpts = {}): number => {
  const pool = ROOMS[kind]?.[opts.late ? 'late' : 'day'] ?? [1];
  return pool[hash(opts.seed ?? '') % pool.length];
};

/** Where the photo for a scene lives. A street scene with a company is that company's own building. */
export const scenePhoto = (kind: Exclude<SceneKind, 'call'>, opts: SceneOpts = {}): string => {
  if (kind === 'street' && opts.company) return noirAsset(`companies/${opts.company}.webp`);
  return noirAsset(ROOMS[kind] ? `places/${kind}-${roomNumber(kind, opts)}.webp` : `places/${kind}.webp`);
};

/** Which side of the photo to keep when a panel is narrower than it: the side with the company's sign. */
const keepSide = (kind: SceneKind, { company }: SceneOpts): string => {
  const x = kind === 'street' && company ? placeOf(company).sign[0] : 50;
  return x < 35 ? 'xMinYMid slice' : x > 65 ? 'xMaxYMid slice' : 'xMidYMid slice';
};

export const SceneArt = memo<{ kind: SceneKind; opts?: SceneOpts }>(({ kind, opts = {} }) => (
  <svg viewBox="0 0 320 200" preserveAspectRatio={keepSide(kind, opts)} aria-hidden>
    {kind === 'call' ? (
      <Call label={opts.label} names={opts.names} />
    ) : (
      <>
        <image href={scenePhoto(kind, opts)} width="320" height="200" preserveAspectRatio="xMidYMid slice" />
        <SetLettering kind={kind} opts={opts} />
      </>
    )}
  </svg>
));
SceneArt.displayName = 'SceneArt';
