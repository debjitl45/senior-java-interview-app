import React, { useId } from 'react';

/**
 * A noir-lit, head-and-shoulders portrait drawn in SVG. One key light from
 * the left and a hard shadow on the right give every character the same
 * graphic-novel look, whoever they are.
 */

export type Expression = 'neutral' | 'smile' | 'smirk' | 'frown' | 'angry' | 'worried' | 'surprised' | 'talk' | 'cold' | 'panic';
export type Hair = 'short' | 'side' | 'crop' | 'curly' | 'bald' | 'long' | 'wavy' | 'bun' | 'ponytail';
export type Outfit = 'shirt' | 'blazer' | 'tee' | 'polo' | 'kurta' | 'hoodie' | 'saree';

export interface Look {
  skin: string;
  hair: Hair;
  hairColor: string;
  outfit: Outfit;
  /** Main clothing colour. */
  color: string;
  beard?: 'stubble' | 'beard' | 'mustache';
  glasses?: boolean;
  tie?: string;
  bindi?: boolean;
  earrings?: boolean;
  lanyard?: boolean;
  older?: boolean;
  /** Softer jaw, tinted lips and lashes. */
  soft?: boolean;
}

/* ------------------------------------------------------------------ *
 * Colour helpers
 * ------------------------------------------------------------------ */

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (v: number[]) => `#${v.map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('')}`;

/** Positive `amount` darkens toward black, negative lightens toward white. */
export const shade = (hex: string, amount: number): string => {
  const target = amount > 0 ? 0 : 255;
  const t = Math.abs(amount);
  return toHex(toRgb(hex).map((c) => c + (target - c) * t));
};

/* ------------------------------------------------------------------ *
 * Shapes (viewBox 0 0 120 140)
 * ------------------------------------------------------------------ */

const FACE = 'M39 54 C39 33 48 25 60 25 C72 25 81 33 81 54 C81 70 77 80 69 86 C66 88.5 63 90 60 90 C57 90 54 88.5 51 86 C43 80 39 70 39 54 Z';
const FACE_SOFT = 'M40 54 C40 33 49 25 60 25 C71 25 80 33 80 54 C80 69 76.5 78 68.5 85 C65.5 87.5 62.8 89 60 89 C57.2 89 54.5 87.5 51.5 85 C43.5 78 40 69 40 54 Z';
const TORSO = 'M8 140 C10 115 25 103 46 98.5 C51 97.5 55 97 60 97 C65 97 69 97.5 74 98.5 C95 103 110 115 112 140 Z';
const NECK = 'M52 80 L52 100 C55 103.5 65 103.5 68 100 L68 80 Z';
const BEARD = 'M40 60 C41 79 50 94 60 94 C70 94 79 79 80 60 C78 70 74 76 69 78.5 C66 80.5 63 81.5 60 81.5 C57 81.5 54 80.5 51 78.5 C46 76 42 70 40 60 Z';
const MUSTACHE = 'M52.5 73.6 C55.5 71.2 64.5 71.2 67.5 73.6 C64 74.8 61.6 74.2 60 73.3 C58.4 74.2 56 74.8 52.5 73.6 Z';

const HAIR_FRONT: Record<Hair, string> = {
  short: 'M37 56 C34 34 45 19 60 19 C76 19 87 33 83 56 C82 47 79 39 72 35 C64 32 55 33 48 36 C42 40 39 47 37 56 Z',
  side: 'M37 57 C33 33 46 17 62 17 C78 17 88 31 83 56 C83 46 80 38 75 34 C68 31 57 37 47 31 C43 38 40 46 37 57 Z',
  crop: 'M39 50 C39 31 48 23 60 23 C72 23 81 31 81 50 C78 40 70 33.5 60 33.5 C50 33.5 42 40 39 50 Z',
  curly: 'M36 56 C31 46 33 34 40 28 C41 21 49 16 56 18 C61 13 70 15 73 20 C80 19 87 27 85 35 C89 42 87 50 84 56 C83 47 79 40 72 37 C64 34 55 35 48 38 C42 42 38 48 36 56 Z',
  bald: 'M37.5 54 C36.5 47 38 42.5 41.5 40 L42.5 54 Z M82.5 54 C83.5 47 82 42.5 78.5 40 L77.5 54 Z',
  long: 'M38 55 C37 33 47 20 60 20 C73 20 83 33 82 55 C79 41 72 33 62.5 31 C57 37.5 47.5 41.5 38 55 Z',
  wavy: 'M38 55 C37 33 47 20 60 20 C73 20 83 33 82 55 C79 42 73 34 64 32 C58 38 48 42 38 55 Z',
  bun: 'M38 55 C37 32 47 22 60 22 C73 22 83 32 82 55 C80 43 74 34 61.2 31.5 L60 27.5 L58.8 31.5 C46 34 40 43 38 55 Z',
  ponytail: 'M38 55 C37 32 47 22 60 22 C73 22 83 32 82 55 C80 43 74 34 61.2 31.5 L60 27.5 L58.8 31.5 C46 34 40 43 38 55 Z',
};

const HAIR_BACK: Partial<Record<Hair, string>> = {
  long: 'M35 52 C32 26 45 14 60 14 C75 14 88 26 85 52 C88 72 92 92 97 110 C86 114 76 110 70 101 L50 101 C44 110 34 114 23 110 C28 92 32 72 35 52 Z',
  wavy: 'M35 52 C32 27 45 15 60 15 C75 15 88 27 85 52 C87 66 90 80 91 93 C83 98 77 95 72 90 L48 90 C43 95 37 98 29 93 C30 80 33 66 35 52 Z',
  bun: 'M44 18 C44 9 52 4 60 4 C68 4 76 9 76 18 C76 25 70 29 60 29 C50 29 44 25 44 18 Z',
  ponytail: 'M77 29 C93 33 98 58 91 88 C87 73 85 57 76 44 Z',
};

type Brow = [number, number, number, number]; // outer-left, inner-left, inner-right, outer-right offsets

const BROWS: Record<Expression, Brow> = {
  neutral: [0, -0.5, -0.5, 0],
  smile: [-0.5, -1, -1, -0.5],
  smirk: [0, -0.3, -2.2, -3.2],
  frown: [-0.5, 1.8, 1.8, -0.5],
  angry: [-1.8, 3, 3, -1.8],
  worried: [1.5, -2.6, -2.6, 1.5],
  surprised: [-3, -3.4, -3.4, -3],
  talk: [0, -0.8, -0.8, 0],
  cold: [1, 1.2, 1.2, 1],
  panic: [0.8, -3.8, -3.8, 0.8],
};

const EYE_OPEN: Record<Expression, number> = {
  neutral: 2,
  smile: 1.4,
  smirk: 1.7,
  frown: 1.6,
  angry: 1.5,
  worried: 2.2,
  surprised: 2.9,
  talk: 2,
  cold: 1.15,
  panic: 3,
};

const MOUTH: Record<Expression, { d: string; fill?: boolean }> = {
  neutral: { d: 'M54.5 77 Q60 78 65.5 77' },
  smile: { d: 'M53.5 75.6 Q60 81.2 66.5 75.6' },
  smirk: { d: 'M54.5 77.6 Q61 78.6 66.6 74.4' },
  frown: { d: 'M54.5 78.6 Q60 75 65.5 78.6' },
  angry: { d: 'M54 78.2 Q60 76.8 66 78.2' },
  worried: { d: 'M54.5 78 Q57.4 76.4 60 78 Q62.6 79.6 65.5 77.4' },
  surprised: { d: 'M57 78 C57 74.5 63 74.5 63 78 C63 82 57 82 57 78 Z', fill: true },
  talk: { d: 'M55 76.6 Q60 81.6 65 76.6 Q60 78.6 55 76.6 Z', fill: true },
  cold: { d: 'M55.5 77.6 L64.5 77.6' },
  panic: { d: 'M55.5 78.5 C55.5 75 64.5 75 64.5 78.5 C64.5 81.5 55.5 81.5 55.5 78.5 Z', fill: true },
};

/* ------------------------------------------------------------------ *
 * Outfit
 * ------------------------------------------------------------------ */

const OutfitDetails: React.FC<{ look: Look }> = ({ look }) => {
  const c = look.color;
  const dark = shade(c, 0.35);
  const light = shade(c, -0.18);
  const shirt = '#d9d4c9';
  switch (look.outfit) {
    case 'blazer':
      return (
        <g>
          <path d="M49 98 L60 124 L71 98 Z" fill={shirt} />
          {look.tie && <path d="M57.8 101 L62.2 101 L63.4 107 L60 125 L56.6 107 Z" fill={look.tie} />}
          <path d="M49 98 L60 124 L54 128 L43 104 Z" fill={light} />
          <path d="M71 98 L60 124 L66 128 L77 104 Z" fill={dark} />
        </g>
      );
    case 'tee':
      return <path d="M49.5 98.5 C53 105 67 105 70.5 98.5" fill="none" stroke={dark} strokeWidth="2" />;
    case 'polo':
      return (
        <g>
          <path d="M51 97.5 L60 105 L55 109 L47 100 Z" fill={light} />
          <path d="M69 97.5 L60 105 L65 109 L73 100 Z" fill={light} />
          <path d="M60 105 L60 118" stroke={dark} strokeWidth="1.2" />
          <circle cx="60" cy="110" r="0.9" fill={dark} />
          <circle cx="60" cy="115" r="0.9" fill={dark} />
        </g>
      );
    case 'kurta':
      return (
        <g>
          <path d="M51.5 98 C55 101.5 65 101.5 68.5 98" fill="none" stroke={dark} strokeWidth="2.2" />
          <path d="M60 100.5 L60 126" stroke={dark} strokeWidth="1.2" />
          {[106, 112, 118].map((y) => (
            <circle key={y} cx="60" cy={y} r="0.9" fill={shade(c, -0.5)} />
          ))}
        </g>
      );
    case 'hoodie':
      return (
        <g>
          <path d="M42 101 C44 91 76 91 78 101 C71 96 49 96 42 101 Z" fill={dark} />
          <path d="M55 103 L54 120 M65 103 L66 120" stroke={shade(c, -0.35)} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    case 'saree':
      return (
        <g>
          <path d="M64 97.5 C80 100 97 111 105 140 L80 140 C76 121 70 108 60 100 Z" fill={light} />
          <path d="M64 97.5 C80 100 97 111 105 140" fill="none" stroke="#c9a24a" strokeWidth="2" />
          <path d="M51.5 98.5 C55 102 61 102 63 100" fill="none" stroke={dark} strokeWidth="1.6" />
        </g>
      );
    case 'shirt':
    default:
      return (
        <g>
          <path d="M51.5 97 L60 108.5 L54 112.5 L46.5 100 Z" fill={light} />
          <path d="M68.5 97 L60 108.5 L66 112.5 L73.5 100 Z" fill={light} />
          {look.tie ? (
            <path d="M57.8 106.5 L62.2 106.5 L63.6 112 L60 132 L56.4 112 Z" fill={look.tie} />
          ) : (
            <path d="M60 109 L60 140" stroke={dark} strokeWidth="1" />
          )}
        </g>
      );
  }
};

/* ------------------------------------------------------------------ */

interface BustProps {
  look: Look;
  expression?: Expression;
  /** Back of the head, for over-the-shoulder shots. */
  back?: boolean;
  sweat?: boolean;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}

export const Bust: React.FC<BustProps> = ({ look, expression = 'neutral', back, sweat, className, style, title }) => {
  // React's ids contain punctuation that isn't safe inside url(#…) references.
  const uid = `b${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const id = (k: string) => `${uid}-${k}`;
  const face = look.soft ? FACE_SOFT : FACE;
  const ink = '#140d0a';
  const hairDark = shade(look.hairColor, 0.35);
  const skinLight = shade(look.skin, -0.12);
  const skinDark = shade(look.skin, 0.5);
  const back_ = HAIR_BACK[look.hair];

  if (back) {
    // Over-the-shoulder: a dark silhouette with a thin rim of light.
    const sil = '#07080b';
    return (
      <svg viewBox="0 0 120 140" className={className} style={style} aria-hidden>
        <path d={TORSO} fill={sil} />
        {back_ && <path d={back_} fill={sil} />}
        <path d={face} fill={sil} />
        <path d={HAIR_FRONT[look.hair === 'bald' ? 'crop' : look.hair]} fill={sil} />
        <ellipse cx="38.5" cy="57" rx="3.6" ry="6.5" fill={sil} />
        <ellipse cx="81.5" cy="57" rx="3.6" ry="6.5" fill={sil} />
        <path d="M41 54 C38 34 47 20 60 19" fill="none" stroke="rgba(255,230,190,0.45)" strokeWidth="1.4" />
        <path d="M12 138 C14 118 27 105 46 100" fill="none" stroke="rgba(255,230,190,0.28)" strokeWidth="1.4" />
      </svg>
    );
  }

  const [oL, iL, iR, oR] = BROWS[expression];
  const browY = expression === 'panic' ? 47.5 : 48.5;
  const brow = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 1.6} ${x2} ${y2}`;
  const open = EYE_OPEN[expression];
  const pupil = expression === 'panic' ? 1.05 : expression === 'surprised' ? 1.3 : 1.65;
  const mouth = MOUTH[expression];
  const lip = look.soft ? '#7d3b3f' : ink;

  return (
    <svg viewBox="0 0 120 140" className={className} style={style} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={id('skin')} x1="0" x2="1" y1="0" y2="0.25">
          <stop offset="0" stopColor={skinLight} />
          <stop offset="0.48" stopColor={look.skin} />
          <stop offset="1" stopColor={skinDark} />
        </linearGradient>
        <linearGradient id={id('hair')} x1="0" x2="1">
          <stop offset="0" stopColor={shade(look.hairColor, -0.25)} />
          <stop offset="0.55" stopColor={look.hairColor} />
          <stop offset="1" stopColor={hairDark} />
        </linearGradient>
        <linearGradient id={id('cloth')} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0" stopColor={shade(look.color, -0.15)} />
          <stop offset="0.5" stopColor={look.color} />
          <stop offset="1" stopColor={shade(look.color, 0.55)} />
        </linearGradient>
        {/* Hard noir shadow across the right side */}
        <linearGradient id={id('shadow')} x1="0" x2="1">
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="0.62" stopColor="#000" stopOpacity="0.38" />
          <stop offset="1" stopColor="#000" stopOpacity="0.62" />
        </linearGradient>
        <clipPath id={id('face')}>
          <path d={face} />
        </clipPath>
      </defs>

      {back_ && <path d={back_} fill={`url(#${id('hair')})`} />}

      <path d={TORSO} fill={`url(#${id('cloth')})`} />
      <OutfitDetails look={look} />
      {look.lanyard && (
        <g>
          <path d="M50 99 L56 124 M70 99 L64 124" stroke="#2f5fa8" strokeWidth="1.6" fill="none" />
          <rect x="53.5" y="122" width="13" height="16" rx="1.5" fill="#e7e5df" />
          <rect x="53.5" y="122" width="13" height="4" rx="1.2" fill="#2f5fa8" />
        </g>
      )}
      <path d={TORSO} fill={`url(#${id('shadow')})`} />

      <path d={NECK} fill={skinDark} />
      <ellipse cx="38.5" cy="57" rx="3.6" ry="6.5" fill={look.skin} />
      <ellipse cx="81.5" cy="57" rx="3.6" ry="6.5" fill={skinDark} />
      <path d={face} fill={`url(#${id('skin')})`} />

      <g clipPath={`url(#${id('face')})`}>
        {look.beard === 'beard' && <path d={BEARD} fill={look.hairColor} />}
        {look.beard === 'stubble' && <path d={BEARD} fill={look.hairColor} opacity="0.3" />}
        {look.older && (
          <g stroke={skinDark} strokeWidth="0.8" fill="none" opacity="0.55">
            <path d="M50 40 Q60 38 70 40" />
            <path d="M51 43.5 Q60 42 69 43.5" />
            <path d="M44.5 60 L42.5 61.5 M75.5 60 L77.5 61.5" />
          </g>
        )}
        <rect x="0" y="0" width="120" height="140" fill={`url(#${id('shadow')})`} />
      </g>

      {/* Brows, eyes, nose, mouth */}
      <g fill="none" stroke={hairDark} strokeWidth="2.2" strokeLinecap="round">
        <path d={brow(44, browY + oL, 55, browY + iL)} />
        <path d={brow(65, browY + iR, 76, browY + oR)} />
      </g>
      {[50, 70].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="56" rx="4.2" ry={open} fill="#e8dfd1" opacity="0.82" />
          <circle cx={cx + 0.3} cy="56.1" r={Math.min(pupil, open)} fill="#1a110c" />
          <circle cx={cx - 0.6} cy="55.4" r="0.45" fill="#fff" opacity="0.9" />
          <path
            d={`M${cx - 4.6} ${56 - open * 0.15} Q${cx} ${56 - open - 1.1} ${cx + 4.6} ${56 - open * 0.15}`}
            fill="none"
            stroke={ink}
            strokeWidth={look.soft ? 1.6 : 1.2}
            strokeLinecap="round"
          />
        </g>
      ))}
      <path d="M60 58 C59 64 58 67 60.5 69 C62 69.5 63.5 68.8 64.2 67.8" fill="none" stroke={skinDark} strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
      {(look.beard === 'beard' || look.beard === 'mustache') && <path d={MUSTACHE} fill={look.hairColor} />}
      {look.beard === 'stubble' && <path d={MUSTACHE} fill={look.hairColor} opacity="0.35" />}
      <path
        d={mouth.d}
        fill={mouth.fill ? '#2a1411' : 'none'}
        stroke={lip}
        strokeWidth={expression === 'angry' ? 1.9 : 1.45}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path d={HAIR_FRONT[look.hair]} fill={`url(#${id('hair')})`} />
      {look.hair === 'side' && <path d="M47 31 C52 27 58 25 64 24" fill="none" stroke={shade(look.hairColor, -0.35)} strokeWidth="0.9" opacity="0.7" />}
      {look.hair === 'bald' && <ellipse cx="52" cy="32" rx="7" ry="3.2" fill="#fff" opacity="0.12" />}

      {look.glasses && (
        <g fill="rgba(190,210,235,0.1)" stroke="#0b0b0b" strokeWidth="1.5">
          <rect x="43.5" y="51.5" width="13" height="9.5" rx="3" />
          <rect x="63.5" y="51.5" width="13" height="9.5" rx="3" />
          <path d="M56.5 55 Q60 53.4 63.5 55 M43.5 55 L39.5 54 M76.5 55 L80.5 54" fill="none" />
          <path d="M46 53.4 L49.5 52.6" stroke="#fff" strokeWidth="0.6" opacity="0.6" />
        </g>
      )}
      {look.bindi && <circle cx="60" cy="46.6" r="1.15" fill="#9e1f2a" />}
      {look.earrings && (
        <g fill="#c9a24a">
          <circle cx="38.6" cy="64.5" r="1.4" />
          <circle cx="81.4" cy="64.5" r="1.4" />
        </g>
      )}
      {(sweat || expression === 'panic') && (
        <g>
          <path d="M84.5 41 C82.4 45.4 82.4 48.6 84.5 48.6 C86.6 48.6 86.6 45.4 84.5 41 Z" fill="#cfe8ff" opacity="0.9" />
          <path d="M33.6 47 C32.2 50 32.2 52.2 33.6 52.2 C35 52.2 35 50 33.6 47 Z" fill="#cfe8ff" opacity="0.7" />
        </g>
      )}

      {/* Rim light from the key light */}
      <path d="M41.5 53 C40 37 48 27.5 58 25.5" fill="none" stroke="rgba(255,232,195,0.55)" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M12 138 C14 118 27 105.5 46 100" fill="none" stroke="rgba(255,232,195,0.22)" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
};
