import React from 'react';
import { Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import type { HrChoice, McqQuestion } from '../../types';
import { LETTERS, TIERS } from '../../engine';
import type { Expression } from '../../comic/Bust';
import { Panel } from '../../comic/Panel';
import { CAST_LOOKS, SACHIN_LOOK } from '../../comic/people';

/* What a mock interview with Ananya is made of, in the campaign and in Training. */

interface RoomProps {
  line: string;
  lineKey: string;
  face: Expression;
  /** What is written on the whiteboard. */
  board: string;
  /** In Training she looks at you, so nobody else sits at the table. */
  alone?: boolean;
}

/** Ananya across the table, like an interviewer, only with better chai. */
export const Room: React.FC<RoomProps> = ({ line, lineKey, face, board, alone }) => (
  <div className="comic-page">
    <Panel
      key={lineKey}
      typing
      scene="conference"
      opts={{ seed: 'mock', label: board }}
      ratio="16 / 8"
      actors={[
        { look: CAST_LOOKS.ananya, expression: face, side: 'right', size: 0.95 },
        ...(alone ? [] : [{ look: SACHIN_LOOK, side: 'left' as const, back: true, size: 0.74 }]),
      ]}
      lettering={[{ kind: 'balloon', text: line, from: 'right' }]}
    />
  </div>
);

/** One segment per question: green, red, amber for half, gold for the current one. */
export const RoundBar: React.FC<{ total: number; at: number; results: (number | undefined)[] }> = ({ total, at, results }) => (
  <div className="flex gap-1" aria-hidden>
    {Array.from({ length: total }, (_, i) => {
      const r = results[i];
      const color = r === undefined ? (i === at ? 'bg-[var(--kbc-gold)]' : 'bg-white/10') : r >= 0.7 ? 'bg-emerald-400' : r >= 0.3 ? 'bg-amber-400' : 'bg-rose-400';
      return <span key={i} className={`h-1.5 flex-1 rounded-full ${color}`} />;
    })}
  </div>
);

interface McqCardProps {
  q: McqQuestion;
  topic: string;
  selected: number | null;
  removed: number[];
  /** The locked answer, once there is one. */
  choice?: number;
  onSelect: (i: number) => void;
}

export const McqCard: React.FC<McqCardProps> = ({ q, topic, selected, removed, choice, onSelect }) => {
  const locked = choice !== undefined;
  return (
    <>
      <div>
        <div className="hex hex-frame">
          <div className="hex hex-fill px-9 py-4 text-center md:px-12 md:py-5">
            <div className="text-[10px] font-bold tracking-[0.14em] text-[var(--kbc-gold)] uppercase">
              {topic} · {TIERS[q.tier].label}
            </div>
            <p className="mt-1.5 text-[15px] leading-snug font-semibold text-white md:text-[17px]">{q.q.replace(/\{co\}/g, 'the company')}</p>
          </div>
        </div>
        {q.code && (
          <pre className="code-block mt-2.5 p-3.5 text-left text-[var(--text)]">
            <code>{q.code}</code>
          </pre>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-x-4">
        {q.options.map((text, i) => {
          const gone = removed.includes(i);
          const state = locked ? (i === q.answer ? 'correct' : i === choice ? 'wrong' : 'dim') : gone ? 'removed' : i === selected ? 'selected' : 'idle';
          return (
            <div key={i} className="kbc-rail">
              <button className="kbc-option" data-state={state} disabled={locked || gone} onClick={() => onSelect(i)} aria-pressed={selected === i} aria-label={`Option ${LETTERS[i]}: ${gone ? 'crossed out' : text}`}>
                <div className="hex hex-frame">
                  <div className="hex hex-fill flex min-h-[54px] items-center gap-2 px-7 py-2.5 text-[13px] font-semibold text-white md:text-[13.5px]">
                    <span className="font-black text-[var(--kbc-gold)]">{LETTERS[i]}:</span>
                    <span className={`flex-1 leading-snug ${gone ? 'line-through' : ''}`}>{text}</span>
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
};

/** Right or wrong, and why. */
export const McqVerdict: React.FC<{ q: McqQuestion; right: boolean; children: React.ReactNode }> = ({ q, right, children }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`rounded-2xl border p-4 ${right ? 'border-emerald-400/30 bg-emerald-400/[0.07]' : 'border-rose-400/30 bg-rose-400/[0.07]'}`}>
    <div className={`font-display text-lg font-bold ${right ? 'text-emerald-300' : 'text-rose-300'}`}>{right ? 'Correct' : `It’s ${LETTERS[q.answer]}`}</div>
    <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text)]">{q.why}</p>
    {children}
  </motion.div>
);

interface HrOptionsProps {
  q: string;
  choices: HrChoice[];
  pick: HrChoice | null;
  onPick: (c: HrChoice) => void;
  /** False for answers a character isn’t up to yet. */
  open?: (c: HrChoice) => boolean;
}

export const HrOptions: React.FC<HrOptionsProps> = ({ q, choices, pick, onPick, open = () => true }) => (
  <>
    <p className="font-comic text-center text-[21px] leading-tight font-bold text-[#f3d36b]">“{q}”</p>
    <div className="space-y-2">
      {choices.map((c, i) => {
        const can = open(c);
        const state = !pick ? undefined : c.verdict === 'best' && can ? 'correct' : c.id === pick.id ? (c.verdict === 'okay' ? 'partial' : 'wrong') : 'dim';
        return (
          <button key={c.id} className="ops-option" data-state={state} disabled={!!pick || !can} onClick={() => onPick(c)}>
            <span className="font-comic mt-px w-4 shrink-0 text-[15px] font-black text-[var(--kbc-gold)]">{i + 1}</span>
            <span className={`text-[13px] leading-snug ${can ? 'text-white' : 'text-[var(--dim)]'}`}>
              {!can && <Lock className="mr-1 inline h-3 w-3" />}
              {c.text}
            </span>
          </button>
        );
      })}
    </div>
  </>
);

/** A pick-one or pick-many button on her setup page. */
export const Pick: React.FC<{ on: boolean; onClick: () => void; className?: string; children: React.ReactNode }> = ({ on, onClick, className = '', children }) => (
  <button
    onClick={onClick}
    aria-pressed={on}
    className={`rounded-lg border px-3 text-left text-[13px] font-bold ${on ? 'border-[var(--kbc-gold)] bg-[var(--kbc-gold)]/15 text-white' : 'border-white/10 bg-white/[0.03] text-[var(--muted)] hover:text-white'} ${className}`}
  >
    {children}
  </button>
);
