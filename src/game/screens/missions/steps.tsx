import React, { useMemo, useState } from 'react';
import { Bug, Check, Eye, X } from 'lucide-react';
import type { Intel, MissionStep } from '../../data/missions';
import { DEFAULT_ALLOWED_MISTAKES, LETTERS, shuffle, STEP_POINTS, tapPoints } from '../../engine';
import { useHotkeys } from '../../kit';

type StepOf<K extends MissionStep['kind']> = Extract<MissionStep, { kind: K }>;

interface StepProps<K extends MissionStep['kind']> {
  step: StepOf<K>;
  /** Called exactly once, when the objective is finished. */
  onScore: (points: number) => void;
  /** Hotkeys only drive the step on screen. */
  active: boolean;
}

const isMono = (intel: Intel) => !!intel.lang && intel.lang !== 'text';

/* ------------------------------------------------------------------ *
 * Evidence
 * ------------------------------------------------------------------ */

/**
 * One line of code with a hanging indent: on a narrow phone a long line wraps
 * under its own first character, not back at column 0.
 */
const CodeText: React.FC<{ text: string }> = ({ text }) => {
  const indent = text.length - text.trimStart().length;
  return (
    <span className="ops-ct">
      {indent > 0 && <span className="ind" style={{ width: `${indent}ch` }} />}
      <span className="txt">{text.trimStart() || ' '}</span>
    </span>
  );
};

/** Read-only intel: a problem statement, a profile, a stack trace. */
export const IntelBlock: React.FC<{ intel: Intel; className?: string }> = ({ intel, className = '' }) => (
  <div className={`ops-frame overflow-hidden ${className}`}>
    <div className="ops-label border-b border-white/[0.06] px-3 py-1.5">{intel.label}</div>
    {isMono(intel) || intel.lang === 'text' ? (
      <div className="ops-code overflow-x-auto py-2">
        {intel.lines.map((line, i) => (
          <div key={i} className="ops-line">
            {isMono(intel) && <span className="ln">{(intel.start ?? 1) + i}</span>}
            <CodeText text={line} />
          </div>
        ))}
      </div>
    ) : (
      <ul className="space-y-1.5 px-3 py-2.5">
        {intel.lines.map((line, i) => (
          <li key={i} className="text-[13px] leading-relaxed text-[var(--text)]">
            {line}
          </li>
        ))}
      </ul>
    )}
  </div>
);

const Verdict: React.FC<{ points: number; children?: React.ReactNode }> = ({ points, children }) => {
  const tone = points >= STEP_POINTS ? 'emerald' : points > 0 ? 'amber' : 'rose';
  const label = points >= STEP_POINTS ? 'Objective complete' : points > 0 ? 'Partial credit' : 'Objective failed';
  const color = { emerald: 'border-emerald-400/30 bg-emerald-400/[0.07] text-emerald-300', amber: 'border-amber-400/30 bg-amber-400/[0.07] text-amber-300', rose: 'border-rose-400/30 bg-rose-400/[0.07] text-rose-300' }[tone];
  return (
    <div className={`pop-in rounded-md border p-3 ${color}`} role="status">
      <div className="ops-label !text-current">
        {label} · {points}/{STEP_POINTS}
      </div>
      {children && <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text)]">{children}</p>}
    </div>
  );
};

/** "1/4 mistakes": the allowance is shared by every tap-based step. */
const MistakeCount: React.FC<{ mistakes: number; allowed: number }> = ({ mistakes, allowed }) => (
  <span
    className={`text-[11px] font-bold tabular ${mistakes > allowed ? 'text-rose-300' : mistakes ? 'text-amber-300' : 'text-[var(--dim)]'}`}
    title={`Up to ${allowed} mistakes still earn partial credit`}
  >
    {mistakes > allowed ? `${mistakes} mistakes · over the limit` : `${mistakes}/${allowed} mistakes`}
  </span>
);

/* ------------------------------------------------------------------ *
 * Choice: pick the best option
 * ------------------------------------------------------------------ */

export const ChoiceStep: React.FC<StepProps<'choice'>> = ({ step, onScore, active }) => {
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;

  const pick = (i: number) => {
    if (done || !step.options[i]) return;
    setPicked(i);
    const o = step.options[i];
    onScore(o.correct ? STEP_POINTS : o.partial ? 1 : 0);
  };

  useHotkeys((e) => {
    const n = 'abcd'.indexOf(e.key.toLowerCase());
    const d = '1234'.indexOf(e.key);
    if (n >= 0 || d >= 0) pick(n >= 0 ? n : d);
  }, active && !done);

  const chosen = picked !== null ? step.options[picked] : null;
  const points = chosen ? (chosen.correct ? STEP_POINTS : chosen.partial ? 1 : 0) : 0;

  return (
    <div className="space-y-3">
      {step.intel && <IntelBlock intel={step.intel} />}
      <p className="text-[14.5px] leading-snug font-semibold text-white md:text-[15.5px]">{step.prompt}</p>
      <div className="space-y-2">
        {step.options.map((o, i) => {
          const state = !done ? undefined : o.correct ? 'correct' : i === picked ? (o.partial ? 'partial' : 'wrong') : o.partial ? 'partial' : 'dim';
          // Once answered, every option explains itself: the wrong ones teach as much as the right one.
          const showWhy = done;
          return (
            <button key={i} className="ops-option" data-state={state} disabled={done} onClick={() => pick(i)} aria-pressed={i === picked}>
              <span className="font-comic mt-px w-4 shrink-0 text-[15px] font-black text-[var(--kbc-gold)]">{LETTERS[i]}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] leading-snug text-white">{o.text}</span>
                {showWhy && <span className="mt-1 block text-[11.5px] leading-relaxed text-[var(--muted)]">{o.why}</span>}
              </span>
              {done && o.correct && <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />}
              {done && i === picked && !o.correct && <X className={`mt-0.5 h-4 w-4 shrink-0 ${o.partial ? 'text-amber-300' : 'text-rose-300'}`} />}
            </button>
          );
        })}
      </div>
      {chosen ? (
        <Verdict points={points} />
      ) : (
        <p className="text-center text-[11px] text-[var(--dim)]">Tap an option · keys A–D</p>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ *
 * Order: rebuild a solution or a story, piece by piece
 * ------------------------------------------------------------------ */

interface Piece {
  id: string;
  text: string;
  decoyWhy?: string;
}

export const OrderStep: React.FC<StepProps<'order'>> = ({ step, onScore }) => {
  const pool = useMemo<Piece[]>(
    () => shuffle([...step.pieces.map((text, i) => ({ id: `p${i}`, text })), ...(step.decoys ?? []).map((d, i) => ({ id: `d${i}`, text: d.text, decoyWhy: d.why }))]),
    [step],
  );
  const [placed, setPlaced] = useState<string[]>([]);
  const [gone, setGone] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [bug, setBug] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const allowed = step.allowedMistakes ?? DEFAULT_ALLOWED_MISTAKES;
  const done = placed.length === step.pieces.length;
  const points = revealed ? 0 : tapPoints(mistakes, allowed);

  const tap = (p: Piece) => {
    if (done) return;
    const expected = step.pieces[placed.length];
    if (!p.decoyWhy && p.text === expected) {
      const next = [...placed, p.text];
      setPlaced(next);
      setGone((g) => [...g, p.id]);
      setWrongId(null);
      if (next.length === step.pieces.length) onScore(tapPoints(mistakes, allowed));
      return;
    }
    setMistakes((m) => m + 1);
    if (p.decoyWhy) {
      setGone((g) => [...g, p.id]);
      setBug(p.decoyWhy);
    } else {
      setWrongId(null);
      // Re-trigger the shake even on a second wrong tap of the same piece.
      requestAnimationFrame(() => setWrongId(p.id));
    }
  };

  const reveal = () => {
    if (done) return;
    setRevealed(true);
    setPlaced(step.pieces);
    setGone(pool.map((p) => p.id));
    onScore(0);
  };

  const remaining = pool.filter((p) => !gone.includes(p.id));
  const mono = !!step.mono;
  const lines = (arr: string[] | undefined) =>
    (arr ?? []).map((l, i) => (
      <div key={i} className="ops-line" data-state="fixed">
        <CodeText text={l} />
      </div>
    ));

  return (
    <div className="space-y-3">
      <p className="text-[14.5px] leading-snug font-semibold text-white md:text-[15.5px]">{step.prompt}</p>

      {/* What has been built so far */}
      <div className={`ops-frame py-2 ${mono ? 'ops-code' : ''}`}>
        {lines(step.head)}
        {mono ? (
          placed.map((l, i) => (
            <div key={i} className="ops-line pop-in" data-state="hit">
              <CodeText text={l} />
            </div>
          ))
        ) : (
          <ol className="space-y-1.5 px-3 py-1">
            {placed.map((l, i) => (
              <li key={i} className="pop-in flex gap-2 rounded-md border border-emerald-400/25 bg-emerald-400/[0.07] px-2.5 py-1.5 text-[12.5px] text-white">
                <span className="font-comic font-black text-emerald-300">{i + 1}</span>
                {l}
              </li>
            ))}
          </ol>
        )}
        {!done && (
          <div className={`mx-2 my-1 rounded border border-dashed border-[var(--kbc-gold)]/50 px-2 py-1.5 text-[11px] font-bold text-[var(--kbc-gold)] ${mono ? '' : 'mx-3'}`}>
            ▸ {mono ? 'next line' : `slide ${placed.length + 1}`} · {step.pieces.length - placed.length} to go
          </div>
        )}
        {lines(step.tail)}
      </div>

      {bug && !done && (
        <div className="pop-in flex gap-2 rounded-md border border-rose-400/30 bg-rose-500/[0.08] p-2.5 text-[12px] text-rose-100" role="status">
          <Bug className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
          <span>
            <strong>Decoy discarded.</strong> {bug}
          </span>
        </div>
      )}

      {/* The pool */}
      {!done && (
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="ops-label">Pieces · tap the next one</span>
            <MistakeCount mistakes={mistakes} allowed={allowed} />
          </div>
          <div className="space-y-1.5">
            {remaining.map((p) => (
              <button
                key={p.id}
                className={`ops-piece ${mono ? 'ops-code' : 'text-[12.5px]'} ${wrongId === p.id ? 'shake' : ''}`}
                data-state={wrongId === p.id ? 'wrong' : undefined}
                onClick={() => tap(p)}
              >
                {mono ? <CodeText text={p.text.replace(/^ {4}/, '')} /> : p.text}
              </button>
            ))}
          </div>
          <button onClick={reveal} className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-[var(--dim)] hover:text-white">
            <Eye className="h-3.5 w-3.5" /> Reveal the answer (0 points)
          </button>
        </div>
      )}

      {done && (
        <Verdict points={points}>
          {revealed ? 'Revealed. ' : mistakes ? `${mistakes} wrong tap${mistakes === 1 ? '' : 's'}. ` : 'Clean run. '}
          {step.why}
        </Verdict>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ *
 * Spot: tap the guilty line
 * ------------------------------------------------------------------ */

export const SpotStep: React.FC<StepProps<'spot'>> = ({ step, onScore }) => {
  const [wrong, setWrong] = useState<number[]>([]);
  const [hit, setHit] = useState<number | null>(null);
  const allowed = step.allowedMistakes ?? DEFAULT_ALLOWED_MISTAKES;
  const done = hit !== null || wrong.length > allowed;
  const points = tapPoints(wrong.length, allowed);
  const mono = isMono(step.intel);

  const tap = (i: number) => {
    if (done || wrong.includes(i)) return;
    if (step.answer.includes(i)) {
      setHit(i);
      onScore(points);
    } else {
      const w = [...wrong, i];
      setWrong(w);
      if (w.length > allowed) onScore(0);
    }
  };

  const stateOf = (i: number) =>
    i === hit ? 'hit' : wrong.includes(i) ? 'miss' : done && step.answer.includes(i) ? 'reveal' : undefined;

  return (
    <div className="space-y-3">
      <p className="text-[14.5px] leading-snug font-semibold text-white md:text-[15.5px]">{step.prompt}</p>
      <div className="ops-frame overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-3 py-1.5">
          <span className="ops-label">{step.intel.label}</span>
          {!done && <MistakeCount mistakes={wrong.length} allowed={allowed} />}
        </div>
        <div className={`overflow-x-auto py-2 ${mono ? 'ops-code' : 'text-[13px]'}`}>
          {step.intel.lines.map((line, i) => (
            <button key={i} className="ops-line" data-state={stateOf(i)} disabled={done || !line.trim()} onClick={() => tap(i)}>
              {mono && <span className="ln">{(step.intel.start ?? 1) + i}</span>}
              <CodeText text={line} />
            </button>
          ))}
        </div>
      </div>
      {done ? (
        <Verdict points={points}>{step.why}</Verdict>
      ) : (
        <p className="text-center text-[11px] text-[var(--dim)]">Tap the guilty line. Up to {allowed} misses still earn a point.</p>
      )}
    </div>
  );
};
