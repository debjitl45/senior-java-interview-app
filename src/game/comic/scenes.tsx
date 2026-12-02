import React, { memo, useId } from 'react';

/**
 * Painted backdrops for comic panels. Everything is drawn on a 320×200
 * canvas and cropped to the panel ("slice"), lit like a night-time noir set:
 * mostly dark, with one or two warm or cold light sources.
 */

export type SceneKind =
  | 'office'
  | 'conference'
  | 'cabin'
  | 'pantry'
  | 'cafeteria'
  | 'call'
  | 'stage'
  | 'terrace'
  | 'home'
  | 'park'
  | 'street'
  | 'reception'
  | 'waiting'
  | 'interview'
  | 'lift';

export interface SceneOpts {
  /** Brand colour for signage on company exteriors and reception walls. */
  accent?: string;
  /** Short text: a company name, meeting-room name or call title. */
  label?: string;
  /** Names for the side tiles of a video call. */
  names?: string[];
  /** String lights for parties and offsites. */
  lights?: boolean;
}

/* ------------------------------------------------------------------ *
 * Building blocks
 * ------------------------------------------------------------------ */

const rng = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};

const Skyline: React.FC<{ y: number; seed: number; h?: number; fill?: string; lit?: number }> = ({ y, seed, h = 60, fill = '#0b1520', lit = 0.16 }) => {
  const r = rng(seed);
  const blocks: { x: number; w: number; bh: number }[] = [];
  for (let x = -6; x < 326; ) {
    const w = 14 + r() * 26;
    blocks.push({ x, w, bh: h * (0.35 + r() * 0.65) });
    x += w + 1 + r() * 3;
  }
  return (
    <g>
      {blocks.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={y - b.bh} width={b.w} height={b.bh} fill={fill} />
          {Array.from({ length: Math.floor((b.w - 4) / 5) * Math.floor((b.bh - 6) / 6) }, (_, k) => {
            const cols = Math.floor((b.w - 4) / 5);
            if (r() > lit) return null;
            return (
              <rect
                key={k}
                x={b.x + 3 + (k % cols) * 5}
                y={y - b.bh + 4 + Math.floor(k / cols) * 6}
                width="1.8"
                height="1.4"
                fill={r() > 0.25 ? '#ffcf7a' : '#bfe0ff'}
                opacity={0.45 + r() * 0.45}
              />
            );
          })}
        </g>
      ))}
    </g>
  );
};

const Blinds: React.FC<{ x: number; y: number; w: number; h: number; light?: string; gap?: number }> = ({ x, y, w, h, light = '#e2c995', gap = 5.5 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={light} />
    {Array.from({ length: Math.ceil(h / gap) }, (_, i) => (
      <rect key={i} x={x} y={y + i * gap} width={w} height={gap * 0.58} fill="#0b0b0d" opacity="0.88" />
    ))}
    <rect x={x - 2} y={y - 2} width={w + 4} height={h + 4} fill="none" stroke="#08080a" strokeWidth="4" />
  </g>
);

/** A background figure, anchored at its bottom centre. */
const Figure: React.FC<{ x: number; y: number; s?: number; fill?: string; rim?: string }> = ({ x, y, s = 1, fill = '#06070a', rim }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="0" cy="-31" rx="9" ry="10.5" fill={fill} stroke={rim} strokeWidth={rim ? 0.8 : 0} />
    <path d="M-21 0 C-20 -12 -11 -19 0 -19 C11 -19 20 -12 21 0 Z" fill={fill} stroke={rim} strokeWidth={rim ? 0.8 : 0} />
  </g>
);

const Monitor: React.FC<{ x: number; y: number; w: number; h: number; glow?: number; p: string }> = ({ x, y, w, h, glow = 0.6, p }) => (
  <g>
    <ellipse cx={x + w / 2} cy={y + h / 2} rx={w} ry={h} fill={`url(#${p}-cool)`} opacity={glow * 0.55} />
    <rect x={x} y={y} width={w} height={h} rx="1.5" fill="#0a0e14" />
    <rect x={x + 1.5} y={y + 1.5} width={w - 3} height={h - 3} fill="#4f8cc9" opacity={glow} />
    {[0.25, 0.43, 0.61, 0.79].map((t, i) => (
      <rect key={i} x={x + 4} y={y + h * t} width={(w - 8) * (0.35 + ((i * 37) % 55) / 100)} height="1.1" fill="#dceeff" opacity={glow * 0.75} />
    ))}
    <rect x={x + w / 2 - 2} y={y + h} width="4" height="4" fill="#0a0e14" />
  </g>
);

const Plant: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-38, -18, 0, 20, 40].map((a, i) => (
      <ellipse key={i} cx="0" cy="-26" rx="4.5" ry="15" fill={i % 2 ? '#0d1712' : '#111d16'} transform={`rotate(${a} 0 -12)`} />
    ))}
    <path d="M-9 0 L9 0 L7 -14 L-7 -14 Z" fill="#1d1a17" />
  </g>
);

const Lamp: React.FC<{ x: number; y: number; reach: number; spread: number; p: string; opacity?: number }> = ({ x, y, reach, spread, p, opacity = 0.5 }) => (
  <g>
    <line x1={x} y1="0" x2={x} y2={y - 10} stroke="#0b0b0b" strokeWidth="1.2" />
    <path d={`M${x - 12} ${y} L${x + 12} ${y} L${x + 6} ${y - 10} L${x - 6} ${y - 10} Z`} fill="#2a2620" />
    <polygon points={`${x - 12},${y} ${x + 12},${y} ${x + spread},${y + reach} ${x - spread},${y + reach}`} fill={`url(#${p}-beam)`} opacity={opacity} />
  </g>
);

const Defs: React.FC<{ p: string }> = ({ p }) => (
  <defs>
    <radialGradient id={`${p}-warm`}>
      <stop offset="0" stopColor="#ffcf8a" stopOpacity="0.9" />
      <stop offset="1" stopColor="#ffcf8a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`${p}-cool`}>
      <stop offset="0" stopColor="#8cc4ff" stopOpacity="0.8" />
      <stop offset="1" stopColor="#8cc4ff" stopOpacity="0" />
    </radialGradient>
    <linearGradient id={`${p}-floor`} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#141920" />
      <stop offset="1" stopColor="#040506" />
    </linearGradient>
    <linearGradient id={`${p}-beam`} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.75" />
      <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
    </linearGradient>
    <linearGradient id={`${p}-shaft`} x1="1" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.42" />
      <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
    </linearGradient>
    <linearGradient id={`${p}-night`} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#070a12" />
      <stop offset="0.7" stopColor="#141b2b" />
      <stop offset="1" stopColor="#2b2633" />
    </linearGradient>
    <linearGradient id={`${p}-dusk`} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#121a2c" />
      <stop offset="0.65" stopColor="#3a3346" />
      <stop offset="1" stopColor="#7a4e3c" />
    </linearGradient>
    <linearGradient id={`${p}-steel`} x1="0" x2="1">
      <stop offset="0" stopColor="#1a1e24" />
      <stop offset="0.35" stopColor="#3a414b" />
      <stop offset="0.5" stopColor="#262b32" />
      <stop offset="0.75" stopColor="#3a414b" />
      <stop offset="1" stopColor="#15181d" />
    </linearGradient>
  </defs>
);

/* ------------------------------------------------------------------ *
 * Scenes
 * ------------------------------------------------------------------ */

const Office: React.FC<{ p: string }> = ({ p }) => (
  <>
    <rect width="320" height="200" fill="#111923" />
    <rect x="0" y="8" width="320" height="94" fill="#08101b" />
    <Skyline y={102} seed={7} h={64} />
    {[0, 64, 128, 192, 256, 320].map((x) => (
      <rect key={x} x={x - 1.5} y="8" width="3" height="94" fill="#19222e" />
    ))}
    <rect x="0" y="100" width="320" height="4" fill="#19222e" />
    {[60, 160, 260].map((x) => (
      <g key={x}>
        <rect x={x - 30} y="1" width="60" height="3" fill="#dfeaff" opacity="0.5" />
        <ellipse cx={x} cy="8" rx="52" ry="11" fill={`url(#${p}-cool)`} opacity="0.3" />
      </g>
    ))}
    <rect x="0" y="104" width="320" height="96" fill={`url(#${p}-floor)`} />
    <rect x="8" y="121" width="304" height="5" fill="#1c222b" />
    {[26, 86, 146, 206, 266].map((x, i) => (
      <Monitor key={x} x={x} y={104} w={26} h={16} glow={i % 2 ? 0.32 : 0.6} p={p} />
    ))}
    <Figure x={99} y={125} s={0.55} />
    <Figure x={219} y={125} s={0.55} />
    <rect x="0" y="160" width="320" height="40" fill="#12171e" />
    <rect x="0" y="158" width="320" height="3" fill="#29313c" />
    <Monitor x={196} y={120} w={64} h={38} glow={0.8} p={p} />
    <Monitor x={264} y={124} w={50} h={34} glow={0.45} p={p} />
    <Plant x={24} y={160} s={1.1} />
  </>
);

const Conference: React.FC<{ p: string; label?: string }> = ({ p, label }) => (
  <>
    <rect width="320" height="200" fill="#1a1613" />
    <Blinds x={198} y={16} w={110} h={92} />
    <polygon points="198,16 308,16 236,200 30,200" fill={`url(#${p}-shaft)`} opacity="0.55" />
    <rect x="18" y="30" width="120" height="62" fill="#b9b6ad" />
    <rect x="18" y="30" width="120" height="62" fill="none" stroke="#24211d" strokeWidth="2.5" />
    <text x="27" y="42" fontSize="7" fill="#2c4f8a" fontFamily="Courier New, monospace" fontWeight="700">
      {label ?? 'Q3 PRIORITIES'}
    </text>
    <polyline points="28,58 46,50 60,62 78,52 92,56" stroke="#2c4f8a" strokeWidth="1.6" fill="none" />
    <rect x="98" y="48" width="30" height="18" fill="none" stroke="#8a2a2a" strokeWidth="1.4" />
    <path d="M28 74 H104 M28 82 H86" stroke="#3a3a3a" strokeWidth="1.2" />
    <path d="M30 150 L290 150 L334 200 L-14 200 Z" fill="#231912" />
    <path d="M30 150 L290 150" stroke="#5b4430" strokeWidth="1.6" />
    {[64, 112, 160, 208, 256].map((x) => (
      <rect key={x} x={x - 11} y="126" width="22" height="25" rx="6" fill="#0c0a09" />
    ))}
    <path d="M146 150 L178 150 L173 138 L151 138 Z" fill="#8b949e" opacity="0.5" />
    <rect x="98" y="143" width="5" height="7" fill="#d8d0c0" opacity="0.55" />
    <rect x="226" y="143" width="5" height="7" fill="#d8d0c0" opacity="0.4" />
  </>
);

const Cabin: React.FC<{ p: string; label?: string }> = ({ p, label }) => (
  <>
    <rect width="320" height="200" fill="#151920" />
    <Blinds x={104} y={14} w={118} h={86} light="#a7bccf" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <polygon key={i} points={`${i * 48 - 10},0 ${i * 48 + 8},0 ${i * 48 - 60},200 ${i * 48 - 78},200`} fill="#000" opacity="0.2" />
    ))}
    <rect x="30" y="36" width="40" height="30" fill="#cbbf9f" opacity="0.7" />
    <rect x="34" y="40" width="32" height="22" fill="none" stroke="#6b5d40" strokeWidth="1" />
    <path d="M272 150 L263 110" stroke="#2a2a2a" strokeWidth="3" />
    <path d="M247 103 L277 103 L269 91 L255 91 Z" fill="#3a3326" />
    <polygon points="248,103 276,103 304,152 218,152" fill={`url(#${p}-beam)`} opacity="0.6" />
    <rect x="0" y="150" width="320" height="50" fill="#1e1611" />
    <rect x="0" y="150" width="320" height="3" fill="#4a3525" />
    <rect x="148" y="114" width="56" height="36" rx="2" fill="#0a0c0f" />
    <rect x="172" y="150" width="8" height="3" fill="#0a0c0f" />
    <rect x="66" y="141" width="50" height="10" fill="#b29a60" />
    <text x="91" y="148.5" fontSize="5.5" textAnchor="middle" fill="#2a2215" fontFamily="Georgia, serif" fontWeight="700" letterSpacing="0.6">
      {label ?? 'MANAGER'}
    </text>
  </>
);

const Pantry: React.FC<{ p: string }> = ({ p }) => (
  <>
    <rect width="320" height="200" fill="#172120" />
    <g stroke="#213030" strokeWidth="0.8">
      {Array.from({ length: 10 }, (_, i) => (
        <line key={`h${i}`} x1="0" y1={10 + i * 12} x2="320" y2={10 + i * 12} />
      ))}
      {Array.from({ length: 21 }, (_, i) => (
        <line key={`v${i}`} x1={i * 16} y1="0" x2={i * 16} y2="122" />
      ))}
    </g>
    <rect x="16" y="38" width="60" height="130" rx="3" fill="#77807f" opacity="0.32" />
    <rect x="20" y="96" width="52" height="1.6" fill="#0b0e0e" />
    <rect x="64" y="56" width="2.6" height="28" fill="#0b0e0e" />
    <rect x="28" y="50" width="12" height="11" fill="#e8d36a" opacity="0.7" transform="rotate(-6 34 55)" />
    <rect x="44" y="64" width="11" height="10" fill="#e8a8a8" opacity="0.6" transform="rotate(5 49 69)" />
    <rect x="80" y="122" width="240" height="8" fill="#2c3032" />
    <rect x="80" y="130" width="240" height="70" fill="#111416" />
    {[140, 200, 260].map((x) => (
      <rect key={x} x={x} y="130" width="1.5" height="70" fill="#060707" />
    ))}
    <rect x="176" y="80" width="44" height="42" rx="3" fill="#0c0e0f" />
    <circle cx="211" cy="88" r="1.7" fill="#ff5a5a" />
    <rect x="193" y="100" width="10" height="5" fill="#2a2d2f" />
    <path d="M192 114 L204 114 L203 122 L193 122 Z" fill="#e7e1d4" opacity="0.8" />
    <path d="M110 114 L120 114 L119 122 L111 122 Z" fill="#b8443c" opacity="0.7" />
    <path d="M126 114 L136 114 L135 122 L127 122 Z" fill="#d8d0c0" opacity="0.6" />
    <Lamp x={142} y={44} reach={80} spread={56} p={p} opacity={0.45} />
    <rect x="244" y="36" width="46" height="32" fill="#e7e1d0" opacity="0.78" />
    <text x="267" y="49" fontSize="6.5" textAnchor="middle" fill="#3a2a1a" fontFamily="Courier New, monospace" fontWeight="700">
      WASH YOUR
    </text>
    <text x="267" y="58" fontSize="6.5" textAnchor="middle" fill="#3a2a1a" fontFamily="Courier New, monospace" fontWeight="700">
      OWN MUG
    </text>
  </>
);

const Cafeteria: React.FC<{ p: string }> = ({ p }) => (
  <>
    <rect width="320" height="200" fill="#1a1b19" />
    <rect x="8" y="12" width="304" height="82" fill="#46515a" opacity="0.55" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <ellipse key={i} cx={30 + i * 56} cy={70 + (i % 2) * 8} rx={26} ry={22} fill="#0f1612" opacity="0.8" />
    ))}
    {[8, 84, 160, 236, 312].map((x) => (
      <rect key={x} x={x - 1.5} y="12" width="3" height="82" fill="#121412" />
    ))}
    {[70, 160, 250].map((x) => (
      <g key={x}>
        <line x1={x} y1="0" x2={x} y2="20" stroke="#0a0a0a" strokeWidth="1" />
        <ellipse cx={x} cy="22" rx="9" ry="3" fill="#ffd9a0" opacity="0.75" />
        <ellipse cx={x} cy="40" rx="40" ry="24" fill={`url(#${p}-warm)`} opacity="0.25" />
      </g>
    ))}
    <rect x="0" y="108" width="320" height="92" fill={`url(#${p}-floor)`} />
    {[
      [70, 150],
      [170, 140],
      [268, 156],
    ].map(([x, y]) => (
      <g key={x}>
        <rect x={x - 2} y={y} width="4" height="32" fill="#0a0b0b" />
        <ellipse cx={x} cy={y} rx="34" ry="8" fill="#2b2620" />
        <rect x={x - 46} y={y - 8} width="12" height="34" rx="4" fill="#0d0d0d" />
        <rect x={x + 34} y={y - 8} width="12" height="34" rx="4" fill="#0d0d0d" />
      </g>
    ))}
    <rect x="228" y="20" width="76" height="46" fill="#0e110f" stroke="#3a2c1c" strokeWidth="3" />
    <text x="266" y="34" fontSize="7" textAnchor="middle" fill="#d9d4c4" fontFamily="Courier New, monospace" fontWeight="700">
      TODAY
    </text>
    <text x="266" y="46" fontSize="6.5" textAnchor="middle" fill="#d9d4c4" fontFamily="Courier New, monospace">
      RAJMA CHAWAL
    </text>
    <text x="266" y="56" fontSize="6.5" textAnchor="middle" fill="#d9d4c4" fontFamily="Courier New, monospace">
      CHAI ₹10
    </text>
  </>
);

const Call: React.FC<{ label?: string; names?: string[] }> = ({ label, names = [] }) => (
  <>
    <rect width="320" height="200" fill="#0a0c11" />
    <rect width="320" height="16" fill="#12151c" />
    <circle cx="10" cy="8" r="2.6" fill="#ff4d4d" />
    <text x="18" y="10.8" fontSize="7" fill="#9aa3b2" fontFamily="Inter, sans-serif">
      {label ?? 'Bridge call · 00:47:12'}
    </text>
    <rect x="8" y="22" width="198" height="152" rx="5" fill="#151a23" />
    {[22, 74, 126].map((y, i) => (
      <g key={y}>
        <rect x="212" y={y} width="100" height="48" rx="4" fill="#131821" />
        {i === 1 ? (
          <g>
            <circle cx="262" cy={y + 22} r="11" fill="#3b4a66" />
            <text x="262" y={y + 25.5} fontSize="9" textAnchor="middle" fill="#dfe7f5" fontFamily="Inter, sans-serif" fontWeight="700">
              {(names[i] ?? 'VK').slice(0, 2).toUpperCase()}
            </text>
          </g>
        ) : (
          <Figure x={262} y={y + 48} s={0.62} fill="#202733" />
        )}
        <text x="216" y={y + 44} fontSize="6" fill="#cfd6e2" fontFamily="Inter, sans-serif">
          {names[i] ?? ['Rakesh', 'Vikram', 'Karthik'][i]}
        </text>
      </g>
    ))}
    <rect x="0" y="180" width="320" height="20" fill="#12151c" />
    {[124, 144, 164].map((x) => (
      <circle key={x} cx={x} cy="190" r="6" fill="#262b35" />
    ))}
    <rect x="178" y="184" width="24" height="12" rx="6" fill="#d33b3b" />
  </>
);

const Stage: React.FC<{ p: string; label?: string }> = ({ p, label }) => (
  <>
    <rect width="320" height="200" fill="#090a0e" />
    <polygon points="160,200 70,16 250,16" fill={`url(#${p}-cool)`} opacity="0.12" />
    <rect x="70" y="16" width="180" height="96" fill="#cdd6e0" opacity="0.88" />
    <text x="160" y="42" fontSize="12" textAnchor="middle" fill="#1d2836" fontFamily="Inter, sans-serif" fontWeight="800" letterSpacing="1">
      {label ?? 'ALL HANDS'}
    </text>
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={112 + i * 20} y={96 - (i * 13 + 10)} width="12" height={i * 13 + 10} fill={i === 4 ? '#b8443c' : '#3a5f8a'} opacity="0.85" />
    ))}
    <rect x="0" y="126" width="320" height="4" fill="#262b33" />
    <path d="M36 126 L62 126 L58 94 L40 94 Z" fill="#12151a" />
    <Figure x={49} y={100} s={0.5} fill="#0a0b0e" />
    {[200, 184, 168].map((y, row) =>
      Array.from({ length: 9 + row }, (_, i) => (
        <g key={`${row}-${i}`}>
          <ellipse cx={-6 + i * (330 / (8 + row)) + (row % 2) * 12} cy={y - 8} rx="10" ry="12" fill="#040507" stroke="rgba(200,220,255,0.16)" strokeWidth="0.8" />
          <rect x={-18 + i * (330 / (8 + row)) + (row % 2) * 12} y={y - 2} width="24" height="10" fill="#040507" />
        </g>
      )),
    )}
  </>
);

const Terrace: React.FC<{ p: string }> = ({ p }) => (
  <>
    <rect width="320" height="200" fill={`url(#${p}-dusk)`} />
    <circle cx="262" cy="34" r="12" fill="#efe6cf" opacity="0.85" />
    <circle cx="262" cy="34" r="30" fill={`url(#${p}-warm)`} opacity="0.25" />
    <Skyline y={152} seed={11} h={74} fill="#0c111a" lit={0.2} />
    <path d="M286 152 L286 70 L292 70 L292 152 M262 76 L318 76" stroke="#0b0e14" strokeWidth="2" fill="none" />
    <rect x="14" y="96" width="44" height="56" fill="#141820" />
    <ellipse cx="36" cy="96" rx="22" ry="5" fill="#1c212b" />
    <rect x="0" y="152" width="320" height="48" fill="#0d0f13" />
    {[160, 176].map((y) => (
      <rect key={y} x="0" y={y} width="320" height="2.4" fill="#2a2f38" />
    ))}
    {Array.from({ length: 17 }, (_, i) => (
      <rect key={i} x={i * 20} y="158" width="2" height="28" fill="#232831" />
    ))}
  </>
);

const Home: React.FC<{ p: string }> = ({ p }) => (
  <>
    <rect width="320" height="200" fill="#0a0c12" />
    <rect x="18" y="18" width="100" height="88" fill="#09121f" />
    <Skyline y={106} seed={21} h={52} lit={0.22} />
    {Array.from({ length: 13 }, (_, i) => (
      <rect key={i} x="18" y={18 + i * 6.8} width="100" height="3.2" fill="#07080b" opacity="0.8" />
    ))}
    <rect x="16" y="16" width="104" height="92" fill="none" stroke="#06070a" strokeWidth="4" />
    {[0, 1, 2, 3].map((i) => (
      <polygon key={i} points={`${130 + i * 10},${30 + i * 18} ${300},${60 + i * 18} ${300},${66 + i * 18} ${130 + i * 10},${34 + i * 18}`} fill="#9bb8e0" opacity="0.06" />
    ))}
    <path d="M0 150 L160 150 L160 200 L0 200 Z" fill="#0f1118" />
    <ellipse cx="44" cy="148" rx="30" ry="8" fill="#1a1d26" />
    <rect x="186" y="146" width="134" height="6" fill="#181b22" />
    <ellipse cx="258" cy="128" rx="54" ry="36" fill={`url(#${p}-cool)`} opacity="0.55" />
    <path d="M236 146 L284 146 L281 118 L239 118 Z" fill="#0b0d12" />
    <rect x="242" y="121" width="36" height="22" fill="#5f97d0" opacity="0.65" />
    <rect x="292" y="136" width="9" height="10" fill="#d8d0c0" opacity="0.4" />
    <rect x="206" y="142" width="12" height="4" rx="1" fill="#9fc2ea" opacity="0.6" />
  </>
);

const Park: React.FC<{ p: string; lights?: boolean }> = ({ p, lights }) => (
  <>
    <rect width="320" height="200" fill={`url(#${p}-night)`} />
    {[
      [20, 90, 50],
      [70, 70, 42],
      [250, 80, 52],
      [300, 96, 44],
    ].map(([x, y, r], i) => (
      <g key={i}>
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.8} fill="#0a110d" />
        <rect x={x - 3} y={y} width="6" height={150 - y} fill="#080b09" />
      </g>
    ))}
    {lights &&
      [0, 1].map((row) => (
        <g key={row}>
          <path d={`M0 ${40 + row * 16} Q160 ${80 + row * 16} 320 ${40 + row * 16}`} fill="none" stroke="#1a1a1a" strokeWidth="0.8" />
          {Array.from({ length: 16 }, (_, i) => {
            const t = i / 15;
            const x = t * 320;
            const y = (1 - t) * (1 - t) * (40 + row * 16) + 2 * (1 - t) * t * (80 + row * 16) + t * t * (40 + row * 16);
            return <circle key={i} cx={x} cy={y + 2} r="1.8" fill="#ffd27a" opacity="0.9" />;
          })}
        </g>
      ))}
    <rect x="0" y="150" width="320" height="50" fill="#07090a" />
    <ellipse cx="160" cy="176" rx="150" ry="16" fill="#12151b" />
    <rect x="198" y="70" width="3" height="80" fill="#0c0c0c" />
    <path d="M192 70 L207 70 L204 62 L195 62 Z" fill="#1d1b17" />
    <circle cx="199.5" cy="74" r="38" fill={`url(#${p}-warm)`} opacity="0.4" />
    <path d="M110 150 L176 150 L176 144 L110 144 Z M114 150 L114 160 M172 150 L172 160 M110 138 L176 138" stroke="#0e0f12" strokeWidth="3" fill="#0e0f12" />
  </>
);

const Street: React.FC<{ p: string; accent?: string; label?: string }> = ({ p, accent = '#3b82f6', label }) => {
  const r = rng(5);
  return (
    <>
      <rect width="320" height="200" fill={`url(#${p}-night)`} />
      <rect x="10" y="60" width="70" height="110" fill="#0a0e15" />
      <rect x="240" y="44" width="76" height="126" fill="#0a0e15" />
      <rect x="96" y="30" width="128" height="140" fill="#0e141d" />
      {Array.from({ length: 12 * 17 }, (_, k) => {
        const col = k % 12;
        const row = Math.floor(k / 12);
        const on = r() < 0.32;
        return (
          <rect
            key={k}
            x={100 + col * 10.2}
            y={70 + row * 5.8}
            width="7"
            height="3.6"
            fill={on ? (r() > 0.3 ? '#bfe0ff' : '#ffd27a') : '#141b26'}
            opacity={on ? 0.5 + r() * 0.4 : 1}
          />
        );
      })}
      {/* Backlit letters on a dark fascia, in the brand colour */}
      <ellipse cx="160" cy="54" rx="74" ry="26" fill={accent} opacity="0.2" />
      <rect x="112" y="42" width="96" height="24" fill="#0a0d13" stroke={accent} strokeWidth="1" />
      <text x="160" y="58.5" fontSize="12" textAnchor="middle" fill={accent} fontFamily="Inter, sans-serif" fontWeight="800">
        {label ?? 'TECH PARK'}
      </text>
      <rect x="0" y="168" width="320" height="32" fill="#07090c" />
      {[130, 150, 172, 190].map((x, i) => (
        <rect key={x} x={x} y="170" width="2" height={14 + i * 3} fill={accent} opacity="0.14" />
      ))}
      <rect x="36" y="64" width="3" height="106" fill="#0b0b0c" />
      <path d="M30 64 L46 64 L42 58 L34 58 Z" fill="#1a1915" />
      <polygon points="30,64 46,64 72,170 4,170" fill={`url(#${p}-beam)`} opacity="0.4" />
      <path d="M232 186 L234 166 C236 160 244 156 254 156 L282 156 C290 156 294 162 296 170 L298 186 Z" fill="#0d0f0c" />
      <rect x="240" y="160" width="22" height="12" fill="#1c241e" opacity="0.8" />
      <circle cx="244" cy="187" r="5" fill="#050505" />
      <circle cx="290" cy="187" r="5" fill="#050505" />
      <circle cx="297" cy="176" r="2.4" fill="#fff4c2" opacity="0.9" />
    </>
  );
};

const Reception: React.FC<{ p: string; accent?: string; label?: string }> = ({ p, accent = '#3b82f6', label }) => (
  <>
    <rect width="320" height="200" fill="#14171d" />
    <rect x="80" y="20" width="160" height="74" fill="#0d1015" />
    <ellipse cx="160" cy="56" rx="90" ry="40" fill={accent} opacity="0.12" />
    <text x="160" y="64" fontSize="22" textAnchor="middle" fill={accent} fontFamily="Inter, sans-serif" fontWeight="800" opacity="0.95">
      {label ?? 'WELCOME'}
    </text>
    <rect x="0" y="120" width="320" height="80" fill={`url(#${p}-floor)`} />
    <Figure x={160} y={124} s={0.7} />
    <path d="M70 124 C110 116 210 116 250 124 L250 168 C210 160 110 160 70 168 Z" fill="#1d2028" />
    <path d="M70 124 C110 116 210 116 250 124" stroke="#4b5260" strokeWidth="1.5" fill="none" />
    <rect x="8" y="128" width="54" height="22" rx="6" fill="#20232b" />
    <rect x="8" y="118" width="54" height="14" rx="6" fill="#272b34" />
    <Plant x={286} y={168} s={1.3} />
    <rect x="262" y="36" width="40" height="22" fill="#e6e1d3" opacity="0.7" />
    <text x="282" y="46" fontSize="5" textAnchor="middle" fill="#2a2a2a" fontFamily="Inter, sans-serif" fontWeight="700">
      VISITORS
    </text>
    <text x="282" y="53" fontSize="4.5" textAnchor="middle" fill="#2a2a2a" fontFamily="Inter, sans-serif">
      PLEASE SIGN IN
    </text>
  </>
);

const Waiting: React.FC<{ p: string }> = ({ p }) => (
  <>
    <rect width="320" height="200" fill="#16191e" />
    <circle cx="250" cy="40" r="15" fill="#e3ddd0" opacity="0.85" />
    <circle cx="250" cy="40" r="15" fill="none" stroke="#1a1a1a" strokeWidth="2" />
    <path d="M250 40 L250 30 M250 40 L257 44" stroke="#1a1a1a" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="276" y="66" width="40" height="104" fill="#8d99a3" opacity="0.25" />
    <text x="296" y="84" fontSize="4.6" textAnchor="middle" fill="#cfd6dd" fontFamily="Inter, sans-serif" fontWeight="700">
      INTERVIEW
    </text>
    <text x="296" y="91" fontSize="4.6" textAnchor="middle" fill="#cfd6dd" fontFamily="Inter, sans-serif" fontWeight="700">
      ROOM 3
    </text>
    <rect x="0" y="140" width="320" height="60" fill={`url(#${p}-floor)`} />
    {[30, 74, 118, 162, 206].map((x, i) => (
      <g key={x}>
        <rect x={x - 16} y="118" width="32" height="26" rx="4" fill="#23262d" />
        <rect x={x - 16} y="140" width="32" height="6" rx="2" fill="#2c3038" />
        {(i === 1 || i === 3) && <Figure x={x} y={140} s={0.78} fill="#08090c" rim="rgba(190,210,235,0.14)" />}
      </g>
    ))}
    <rect x="232" y="104" width="22" height="42" rx="3" fill="#cfd6dd" opacity="0.3" />
    <rect x="236" y="92" width="14" height="14" rx="4" fill="#9cc6e6" opacity="0.35" />
    <ellipse cx="120" cy="10" rx="120" ry="18" fill={`url(#${p}-cool)`} opacity="0.18" />
  </>
);

const Interview: React.FC<{ p: string }> = ({ p }) => (
  <>
    <rect width="320" height="200" fill="#16191f" />
    <Blinds x={150} y={14} w={150} h={88} light="#b4c4d2" />
    <polygon points="150,14 300,14 270,200 40,200" fill={`url(#${p}-shaft)`} opacity="0.32" />
    <rect x="18" y="26" width="104" height="58" fill="#aeaca5" opacity="0.6" />
    <g stroke="#3d4b5f" strokeWidth="1.1" fill="none" opacity="0.55">
      <rect x="28" y="38" width="22" height="12" />
      <rect x="74" y="38" width="22" height="12" />
      <path d="M50 44 L74 44 M39 50 L39 68 L85 68 L85 50" />
    </g>
    <rect x="0" y="160" width="320" height="40" fill="#1b1611" />
    <rect x="0" y="158" width="320" height="3" fill="#4b3a2a" />
    <path d="M202 158 L262 158 L258 132 L206 132 Z" fill="#9aa2ab" opacity="0.55" />
    <circle cx="232" cy="145" r="2.2" fill="#e8eef5" opacity="0.7" />
    <rect x="70" y="148" width="7" height="11" fill="#cfe2f2" opacity="0.35" />
    <path d="M110 156 L150 152 L152 158 L112 162 Z" fill="#e9e5da" opacity="0.6" />
  </>
);

const Lift: React.FC<{ p: string; label?: string }> = ({ p, label }) => (
  <>
    <rect width="320" height="200" fill={`url(#${p}-steel)`} />
    <rect x="96" y="20" width="128" height="180" fill="#252a31" />
    <rect x="159" y="20" width="2" height="180" fill="#0d0f12" />
    <rect x="96" y="20" width="128" height="180" fill="none" stroke="#0d0f12" strokeWidth="3" />
    <rect x="136" y="4" width="48" height="12" rx="2" fill="#0b0b0d" />
    <text x="160" y="13" fontSize="8" textAnchor="middle" fill="#ff7a4d" fontFamily="Courier New, monospace" fontWeight="700">
      {label ?? '▼ G'}
    </text>
    <ellipse cx="160" cy="0" rx="120" ry="30" fill={`url(#${p}-cool)`} opacity="0.45" />
    <rect x="0" y="120" width="96" height="3" fill="#4a525d" />
    <rect x="224" y="120" width="96" height="3" fill="#4a525d" />
    <rect x="244" y="60" width="16" height="40" rx="2" fill="#15181d" />
    {[66, 74, 82, 90].map((y) => (
      <circle key={y} cx="252" cy={y} r="2" fill={y === 90 ? '#ffb27a' : '#3a414b'} />
    ))}
  </>
);

/* ------------------------------------------------------------------ */

export const SceneArt = memo<{ kind: SceneKind; opts?: SceneOpts }>(({ kind, opts = {} }) => {
  const p = `s${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const body = (() => {
    switch (kind) {
      case 'office':
        return <Office p={p} />;
      case 'conference':
        return <Conference p={p} label={opts.label} />;
      case 'cabin':
        return <Cabin p={p} label={opts.label} />;
      case 'pantry':
        return <Pantry p={p} />;
      case 'cafeteria':
        return <Cafeteria p={p} />;
      case 'call':
        return <Call label={opts.label} names={opts.names} />;
      case 'stage':
        return <Stage p={p} label={opts.label} />;
      case 'terrace':
        return <Terrace p={p} />;
      case 'home':
        return <Home p={p} />;
      case 'park':
        return <Park p={p} lights={opts.lights} />;
      case 'street':
        return <Street p={p} accent={opts.accent} label={opts.label} />;
      case 'reception':
        return <Reception p={p} accent={opts.accent} label={opts.label} />;
      case 'waiting':
        return <Waiting p={p} />;
      case 'interview':
        return <Interview p={p} />;
      case 'lift':
        return <Lift p={p} label={opts.label} />;
    }
  })();
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <Defs p={p} />
      {body}
    </svg>
  );
});
SceneArt.displayName = 'SceneArt';
