import React from 'react';
import type { Company, CompanyKind, Persona } from '../../types';
import type { Ping } from '../../data/pressure';
import { bpm, nervesLabel } from '../../engine';
import { Typewriter } from '../../kit';
import { Bust, type Expression } from '../../comic/Bust';
import { Panel } from '../../comic/Panel';
import { scenePhoto } from '../../comic/scenes';
import { placeOf } from '../../data/places';
import { SACHIN_LOOK, directorLook, personaLook } from '../../comic/people';

/** How each kind of panel looks at you when nothing is happening. */
export const RESTING_FACE: Record<CompanyKind, Expression> = {
  product: 'cold',
  bank: 'cold',
  service: 'neutral',
  startup: 'smirk',
  telecom: 'neutral',
  lala: 'smirk',
};

const cssVars = (vars: Record<string, string>) => vars as React.CSSProperties;

/* ------------------------------------------------------------------ */

const ECG = Array.from({ length: 3 }, (_, k) => {
  const x = k * 40;
  return `M${x} 10 L${x + 10} 10 L${x + 13} 6.5 L${x + 16} 10 L${x + 18} 10 L${x + 20} 1.5 L${x + 23} 18.5 L${x + 26} 10 L${x + 40} 10`;
}).join(' ');

export const nervesColor = (n: number) => (n < 30 ? '#34d399' : n < 55 ? '#a3e635' : n < 75 ? '#fbbf24' : '#fb7185');

export const NervesMeter: React.FC<{ nerves: number }> = ({ nerves }) => {
  const rate = bpm(nerves);
  const color = nervesColor(nerves);
  return (
    <div className="w-[128px] shrink-0" title="Sachin’s heart rate. High nerves shorten the clock; a deep breath brings them down.">
      <div className="flex items-center justify-between text-[10px] font-bold text-[var(--dim)]">
        <span>Heart rate</span>
        <span style={{ color }}>{nervesLabel(nerves)}</span>
      </div>
      <div className="mt-0.5 flex items-center gap-1.5">
        <span className="text-[13px] leading-none" style={{ color }} aria-hidden>
          ❤
        </span>
        <span className="font-display text-[15px] leading-none font-bold text-white tabular">{rate}</span>
        <span className="text-[9px] text-[var(--dim)]">BPM</span>
        <svg viewBox="0 0 80 20" className="h-5 min-w-0 flex-1" aria-hidden>
          <g className="ecg-track" style={cssVars({ '--beat': `${60 / rate}s` })}>
            <path d={ECG} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
          </g>
        </svg>
      </div>
    </div>
  );
};

/**
 * Damage: red closing in from the edges of the screen. `hits` is the current damage level: up with
 * each wrong answer, so the first one already shows, and down with each correct one. Nerves deepen
 * it, and it beats with Sachin's heart rate.
 */
export const NerveVignette: React.FC<{ nerves: number; hits?: number }> = ({ nerves, hits = 0 }) => {
  const hurt = Math.min(hits, 5);
  const a = Math.min(0.95, (hurt ? 0.4 + hurt * 0.09 : 0) + Math.max(0, (nerves - 30) / 70) * 0.5);
  const reach = 58 - hurt * 6;
  return (
    <div
      className="nerve-vignette"
      data-pulse={hurt > 0 || nerves >= 60}
      style={cssVars({
        background: `radial-gradient(ellipse at center, transparent ${reach}%, rgba(170, 8, 26, ${(a * 0.6).toFixed(3)}) 115%)`,
        boxShadow: `inset 0 0 ${60 + nerves * 0.6 + hurt * 10}px ${6 + nerves / 6 + hurt * 4}px rgba(205, 14, 36, ${a.toFixed(3)})`,
        '--beat': `${60 / bpm(nerves)}s`,
      })}
      aria-hidden
    />
  );
};

/* ------------------------------------------------------------------ */

/** The panel shows about 30% of the photo's height. This keeps the sign just above the middle of it, clear of the caption. */
const cropTo = (sign: number): number => Math.round(Math.min(100, Math.max(0, (sign - 12.5) / 0.7)));

/** A thin establishing panel: the company's own building, over every round of its interview. */
const PlacePanel: React.FC<{ company: Company; round: string }> = ({ company, round }) => {
  const { where, sign } = placeOf(company.id);
  return (
    <div className="panel place-panel">
      <img src={scenePhoto('street', { company: company.id })} alt={`${company.name}’s office building`} style={{ objectPosition: `50% ${cropTo(sign[1])}%` }} draggable={false} />
      <div className="panel-print" aria-hidden />
      <div className="caption caption-dark place-caption" style={sign[1] > 65 ? { top: 6, bottom: 'auto' } : undefined}>
        <strong>{company.name}</strong>, {where}.<span className="hidden sm:inline"> {round}.</span>
      </div>
    </div>
  );
};

interface InterviewPanelProps {
  company: Company;
  /** e.g. "Round 1, tech screen". */
  round: string;
  persona: Persona;
  face: Expression;
  line: string;
  /** Changes whenever the line should be typed afresh. */
  lineKey: string;
  director?: string | null;
  sfx?: string | null;
  ratio?: string;
}

export const InterviewPanel: React.FC<InterviewPanelProps> = ({ company, round, persona, face, line, lineKey, director, sfx, ratio = '16 / 7' }) => (
  <div className="comic-page space-y-[6px]">
    <PlacePanel company={company} round={round} />
    <Panel
      key={lineKey}
      typing
      scene="interview"
      ratio={ratio}
      actors={[
        ...(director ? [{ look: directorLook(director), expression: 'cold' as Expression, side: 'center' as const, size: 0.62, dim: true }] : []),
        { look: personaLook(persona), expression: face, side: 'right', size: 0.95 },
        { look: SACHIN_LOOK, side: 'left', back: true, size: 0.74 },
      ]}
      lettering={[{ kind: 'balloon', text: line, from: 'right', style: line.startsWith('*') || line === '…' ? 'whisper' : 'speech' }]}
      sfx={sfx ? { text: sfx, x: '40%', y: '14%' } : undefined}
    />
  </div>
);

/** Sachin's face and what's running through his head, under the panel. */
export const MonologueBar: React.FC<{ thought: string; face: Expression; sweat?: boolean; children?: React.ReactNode }> = ({ thought, face, sweat, children }) => (
  <div className="comic-page flex flex-wrap items-center gap-2.5 !p-2 sm:flex-nowrap" style={{ background: '#0b0a09' }}>
    <div className="panel h-14 w-14 shrink-0">
      <Bust look={SACHIN_LOOK} expression={face} sweat={sweat} style={{ position: 'absolute', width: '150%', height: 'auto', left: '-25%', top: '-14%' }} />
    </div>
    <div className="caption min-w-0 flex-1 !max-w-none text-[12.5px]">
      <Typewriter key={thought} text={thought} speed={14} />
    </div>
    {children && <div className="flex w-full items-center justify-end gap-3 sm:w-auto">{children}</div>}
  </div>
);

/** A notification sliding in at the worst possible moment. */
export const PhoneNotification: React.FC<{ ping: Ping; onClose: () => void }> = ({ ping, onClose }) => (
  <button
    onClick={onClose}
    className="notif-in fixed top-16 right-3 z-[60] w-[min(330px,calc(100%-24px))] rounded-2xl border border-white/10 bg-[#1c1d21]/95 p-3 text-left shadow-2xl backdrop-blur"
    aria-label={`${ping.app} notification from ${ping.from}: ${ping.text}. Tap to dismiss.`}
  >
    <div className="flex items-center gap-2 text-[10.5px] text-white/60">
      <span className="grid h-5 w-5 place-items-center rounded-md text-[10px] font-black text-white" style={{ background: ping.color }}>
        {ping.badge}
      </span>
      <span className="font-semibold text-white/80">{ping.app}</span>
      <span>· now</span>
    </div>
    <div className="mt-1 text-[12px] font-bold text-white">{ping.from}</div>
    <div className="text-[12px] leading-snug text-white/80">{ping.text}</div>
  </button>
);
