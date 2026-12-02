import React, { memo } from 'react';

/**
 * Full-bleed backdrops for the main menu, drawn in SVG so they stay crisp at
 * any size and ship inside the single-file build.
 */

const rng = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};

const Towers: React.FC<{ seed: number; base: number; minH: number; maxH: number; fill: string; lit: number; warm?: boolean }> = ({ seed, base, minH, maxH, fill, lit, warm }) => {
  const r = rng(seed);
  const out: React.ReactNode[] = [];
  for (let x = -20, i = 0; x < 1620; i++) {
    const w = 40 + r() * 90;
    const h = minH + r() * (maxH - minH);
    out.push(<rect key={`b${i}`} x={x} y={base - h} width={w} height={h} fill={fill} />);
    const cols = Math.floor((w - 10) / 12);
    const rows = Math.floor((h - 16) / 14);
    for (let k = 0; k < cols * rows; k++) {
      if (r() > lit) continue;
      out.push(
        <rect
          key={`w${i}-${k}`}
          x={x + 6 + (k % cols) * 12}
          y={base - h + 10 + Math.floor(k / cols) * 14}
          width="5"
          height="4"
          fill={warm && r() > 0.3 ? '#ffc870' : '#a9d4ff'}
          opacity={0.35 + r() * 0.5}
        />,
      );
    }
    x += w + 4 + r() * 10;
  }
  return <g>{out}</g>;
};

export const CampaignArt = memo(() => {
  const r = rng(42);
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="mm-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#04060c" />
          <stop offset="0.55" stopColor="#0d1626" />
          <stop offset="0.85" stopColor="#2a2131" />
          <stop offset="1" stopColor="#3b2a2a" />
        </linearGradient>
        <radialGradient id="mm-moon">
          <stop offset="0" stopColor="#f2e8cf" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f2e8cf" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mm-neon">
          <stop offset="0" stopColor="#ffb347" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mm-lamp" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mm-fog" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8a96b0" stopOpacity="0" />
          <stop offset="1" stopColor="#8a96b0" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#mm-sky)" />
      <circle cx="1240" cy="150" r="46" fill="#ece2c8" opacity="0.8" />
      <circle cx="1240" cy="150" r="160" fill="url(#mm-moon)" />
      <Towers seed={3} base={700} minH={120} maxH={330} fill="#0a1120" lit={0.12} />
      <rect y="560" width="1600" height="160" fill="url(#mm-fog)" />
      <Towers seed={9} base={760} minH={160} maxH={420} fill="#070b14" lit={0.16} warm />

      {/* The Infinite Loop tower, lights still on at midnight */}
      <rect x="610" y="150" width="250" height="620" fill="#0b111c" />
      {Array.from({ length: 16 * 38 }, (_, k) => {
        const col = k % 16;
        const row = Math.floor(k / 16);
        const on = r() < (row > 20 && row < 26 ? 0.75 : 0.22);
        return on ? <rect key={k} x={622 + col * 14.6} y={200 + row * 15} width="9" height="7" fill={r() > 0.25 ? '#ffd38a' : '#bfe0ff'} opacity={0.45 + r() * 0.45} /> : null;
      })}
      <ellipse cx="735" cy="170" rx="210" ry="70" fill="url(#mm-neon)" />
      <rect x="640" y="152" width="190" height="34" fill="#0a0d13" stroke="#ffb347" strokeWidth="2" />
      <text x="735" y="176" textAnchor="middle" fontFamily="'Barlow Condensed', 'Arial Narrow', sans-serif" fontWeight="800" fontSize="24" letterSpacing="5" fill="#ffc46b">
        INFINITE LOOP
      </text>

      {/* Street, wet with rain */}
      <rect y="770" width="1600" height="130" fill="#05070a" />
      {[700, 735, 770, 1180, 1215].map((x, i) => (
        <rect key={x} x={x} y="775" width="5" height={50 + (i % 3) * 30} fill={i < 3 ? '#ffb347' : '#ffd9a0'} opacity="0.12" />
      ))}
      <rect x="1196" y="430" width="8" height="345" fill="#0b0b0c" />
      <path d="M1176 430 L1224 430 L1214 414 L1186 414 Z" fill="#1d1b16" />
      <polygon points="1178,430 1222,430 1330,775 1070,775" fill="url(#mm-lamp)" />
      <ellipse cx="1200" cy="776" rx="150" ry="10" fill="#ffd9a0" opacity="0.12" />

      {/* A lone figure with a backpack, looking up */}
      <g fill="#020203">
        <ellipse cx="1262" cy="633" rx="15" ry="18" />
        <path d="M1236 778 L1240 700 C1240 670 1248 655 1262 652 C1277 655 1286 670 1286 700 L1290 778 L1274 778 L1268 718 L1258 718 L1252 778 Z" />
        <path d="M1280 664 C1296 666 1302 684 1300 712 L1284 712 Z" />
      </g>
      <path d="M1247 625 C1250 614 1258 610 1266 611" stroke="#ffd9a0" strokeOpacity="0.5" strokeWidth="2" fill="none" />

      {/* An auto-rickshaw waiting for a fare */}
      <g transform="translate(250 700)">
        <path d="M0 76 L4 30 C8 14 24 6 44 6 L104 6 C120 6 128 18 132 34 L136 76 Z" fill="#090b08" />
        <rect x="16" y="14" width="44" height="26" fill="#1a2219" opacity="0.8" />
        <circle cx="20" cy="78" r="11" fill="#020202" />
        <circle cx="118" cy="78" r="11" fill="#020202" />
        <circle cx="136" cy="56" r="5" fill="#fff4c2" opacity="0.9" />
        <ellipse cx="180" cy="62" rx="60" ry="14" fill="#fff4c2" opacity="0.08" />
      </g>
    </svg>
  );
});
CampaignArt.displayName = 'CampaignArt';

export const TrainingArt = memo(() => {
  const vx = 800;
  const vy = 470;
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="tr-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#020507" />
          <stop offset="0.5" stopColor="#06141a" />
          <stop offset="1" stopColor="#020405" />
        </linearGradient>
        <radialGradient id="tr-glow">
          <stop offset="0" stopColor="#22d3ee" stopOpacity="0.35" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tr-floor" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#22d3ee" stopOpacity="0" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#tr-bg)" />
      <ellipse cx={vx} cy={vy} rx="700" ry="260" fill="url(#tr-glow)" />

      {/* Perspective grid floor */}
      <g stroke="url(#tr-floor)" strokeWidth="1.4">
        {Array.from({ length: 25 }, (_, i) => {
          const x = -400 + i * 100;
          return <line key={`r${i}`} x1={vx} y1={vy} x2={x} y2="900" />;
        })}
        {Array.from({ length: 12 }, (_, i) => {
          const t = (i + 1) / 12;
          const y = vy + (900 - vy) * t * t;
          return <line key={`h${i}`} x1="0" y1={y} x2="1600" y2={y} strokeOpacity={0.3 + t * 0.7} />;
        })}
      </g>
      <line x1="0" y1={vy} x2="1600" y2={vy} stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="1.5" />

      {/* Holo panels with code */}
      {[
        { x: 170, y: 170, w: 330, h: 200, glyph: '{ }' },
        { x: 1110, y: 140, w: 320, h: 230, glyph: '</>' },
      ].map((p) => (
        <g key={p.x}>
          <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="10" fill="#22d3ee" fillOpacity="0.05" stroke="#22d3ee" strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x={p.x} y={p.y} width={p.w} height="26" rx="10" fill="#22d3ee" fillOpacity="0.12" />
          {[0, 1, 2, 3, 4, 5].map((l) => (
            <rect key={l} x={p.x + 22 + (l % 3) * 18} y={p.y + 50 + l * 22} width={70 + ((l * 53) % 150)} height="7" rx="3" fill={l === 2 ? '#a3e635' : '#67e8f9'} opacity="0.55" />
          ))}
          <text x={p.x + p.w - 26} y={p.y + p.h - 26} textAnchor="end" fontFamily="'JetBrains Mono', monospace" fontSize="44" fontWeight="700" fill="#67e8f9" opacity="0.6">
            {p.glyph}
          </text>
        </g>
      ))}

      {/* The target: a question in the crosshairs */}
      <g transform={`translate(${vx} 330)`} fill="none" stroke="#a3e635">
        <circle r="120" strokeOpacity="0.35" strokeWidth="2" />
        <circle r="84" strokeOpacity="0.55" strokeWidth="2" />
        <circle r="46" strokeOpacity="0.85" strokeWidth="3" />
        <path d="M-160 0 H-60 M60 0 H160 M0 -160 V-60 M0 60 V160" strokeOpacity="0.7" strokeWidth="2" />
        <text x="0" y="14" textAnchor="middle" fontFamily="'JetBrains Mono', monospace" fontSize="38" fontWeight="700" fill="#d9f99d" stroke="none">
          ?
        </text>
      </g>
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={(i * 397) % 1600} cy={(i * 211) % 460} r={1 + (i % 3)} fill="#67e8f9" opacity={0.2 + (i % 5) * 0.1} />
      ))}
    </svg>
  );
});
TrainingArt.displayName = 'TrainingArt';
