import { memo } from 'react';
import { noirAsset } from '../../game/comic/Bust';

/** Full-bleed backdrops for the main menu: a photograph for the story, a drawing for training. */

/** HITEC City at night with Infinite Loop's sign on the tower, and Sachin looking up at it. */
export const CampaignArt = memo(() => (
  <svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
    {/* The tower stands clear of the menu, so its facade carries on, mirrored, underneath. */}
    <image href={noirAsset('places/outside-4.webp')} x="430" width="1280" height="800" transform="translate(860 0) scale(-1 1)" />
    {/* Night over the mirrored sign. */}
    <rect x="-120" y="-20" width="370" height="185" fill="#0c0f17" style={{ filter: 'blur(12px)' }} />
    <image href={noirAsset('places/outside-4.webp')} x="430" width="1280" height="800" />
    <image href={noirAsset('people/sachin.back.webp')} x="590" y="470" width="300" height="350" />
  </svg>
));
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
