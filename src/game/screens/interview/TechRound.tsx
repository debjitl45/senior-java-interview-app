import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Lightbulb, Lock, PhoneCall, Vote, Wind, X } from 'lucide-react';
import type { InterviewSession, LifelineKind, McqQuestion, PressureKind } from '../../types';
import { getCompany } from '../../data/companies';
import { getQuestion } from '../../data/questions';
import { ARCHETYPES } from '../../data/archetypes';
import { CAST } from '../../data/cast';
import { FAKE_PRAISE, FOMO_PINGS, INTERRUPTIONS, PRESSURE_LINES, SCRIBBLE_RIGHT, THOUGHTS, type Ping } from '../../data/pressure';
import {
  LETTERS,
  NERVES,
  PASS_MARK,
  RAPID_SECONDS,
  ROUND_LENGTH,
  ROUND_SPLIT,
  TIERS,
  askSenior,
  correctCount,
  eliminate,
  formatPkg,
  impressionFace,
  isCorrect,
  isRapid,
  ladderFor,
  linkedInPoll,
  remainingLifelines,
  removedOn,
  sample,
  secondsFor,
  seniorLine,
  usesOn,
} from '../../engine';
import { Btn, CompanyMark, Typewriter, useCountdown, useHotkeys } from '../../kit';
import type { GameActions } from '../../useGame';
import { Ring, celebrate } from '../../../components/ui';
import type { Expression } from '../../comic/Bust';
import { GlitchDebris, GlitchText, HitFlash, glitchLevel } from './glitch';
import { InterviewPanel, MonologueBar, NerveVignette, NervesMeter, PhoneNotification, RESTING_FACE } from './room';
import { Avatar as Portrait } from '../../comic/Panel';
import { CAST_LOOKS } from '../../comic/people';

type Stage = 'answering' | 'locked' | 'doubt' | 'silence' | 'revealed' | 'interlude';
type OptionState = 'idle' | 'selected' | 'locked' | 'correct' | 'wrong' | 'removed' | 'dim';

/** A pressure move playing out on screen. */
interface Moment {
  kind: PressureKind;
  line: string;
  sfx?: string;
}

/** How long the "computer ji" suspense lasts between locking and the reveal. */
const SUSPENSE_MS = 1600;
/** The panel says nothing for this long when they go silent on you. */
const SILENCE_MS = 3400;
const INTERRUPT_MS = 3800;
const BREATHE_MS = 3200;

const LIFELINES: { kind: LifelineKind; label: string; hint: string }[] = [
  { kind: 'fifty', label: '50:50', hint: 'Remove two wrong answers' },
  { kind: 'senior', label: 'Phone a senior', hint: 'Call Ananya for advice' },
  { kind: 'poll', label: 'LinkedIn poll', hint: 'Ask the “thought leaders”' },
  { kind: 'clarify', label: 'Clarify', hint: 'Ask a clarifying question: removes one wrong answer' },
];

/* ------------------------------------------------------------------ */

export const ImpressionMeter: React.FC<{ value: number }> = ({ value }) => {
  const color = value >= 62 ? '#34d399' : value >= 42 ? '#fbbf24' : '#fb7185';
  return (
    <div className="min-w-[120px]" title="How the panel feels about Sachin right now">
      <div className="flex items-center justify-between text-[10px] font-bold text-[var(--dim)]">
        <span>Panel impression</span>
        <span className="text-white tabular">
          {impressionFace(value)} {value}
        </span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
        <motion.div className="h-full rounded-full" style={{ background: color }} initial={false} animate={{ width: `${value}%` }} />
      </div>
    </div>
  );
};

type LadderProps = { amounts: string[]; correct: number; maxPossible: number };

/**
 * Phones and tablets: the ladder as a horizontal rail under the header. The
 * rung being played for stays centred, so the next package is always in view.
 */
const LadderRail: React.FC<LadderProps> = ({ amounts, correct, maxPossible }) => {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const focus = Math.min(correct + 1, amounts.length);
  useEffect(() => {
    const rail = ref.current;
    const rung = rail?.querySelector<HTMLElement>(`[data-rung="${focus}"]`);
    if (!rail || !rung) return;
    // Scroll the rail itself, never the page.
    rail.scrollTo({ left: Math.max(0, rung.offsetLeft - (rail.clientWidth - rung.offsetWidth) / 2), behavior: reduce ? 'auto' : 'smooth' });
  }, [focus, reduce]);
  return (
    <ol ref={ref} className="no-scrollbar relative -mx-1 flex gap-1 overflow-x-auto px-1 py-0.5" aria-label="Package ladder">
      {amounts.map((pkg, i) => {
        const rung = i + 1;
        const won = rung <= correct;
        const next = rung === correct + 1 && rung <= maxPossible;
        const out = rung > maxPossible;
        const zone = rung >= PASS_MARK;
        return (
          <React.Fragment key={rung}>
            {rung === PASS_MARK && (
              <li aria-hidden className="flex shrink-0 flex-col items-center justify-center px-0.5 text-[8px] leading-tight font-black tracking-widest text-emerald-300 uppercase">
                <span>▲</span>
                <span>offer</span>
              </li>
            )}
            <li
              data-rung={rung}
              aria-current={next ? 'step' : undefined}
              className={`shrink-0 rounded-md px-2 py-1 text-center tabular transition-colors ${
                won
                  ? 'bg-emerald-400/15 text-emerald-200'
                  : next
                    ? 'bg-[var(--kbc-gold)] text-[#1c1300]'
                    : out
                      ? 'text-white/25 line-through'
                      : zone
                        ? 'bg-white/[0.04] text-[var(--muted)] ring-1 ring-emerald-400/25 ring-inset'
                        : 'bg-white/[0.04] text-[var(--muted)]'
              }`}
            >
              <div className="text-[8.5px] leading-none font-bold opacity-70">{rung}</div>
              <div className="mt-0.5 text-[11px] leading-none font-bold whitespace-nowrap">{pkg}</div>
            </li>
          </React.Fragment>
        );
      })}
    </ol>
  );
};

const Ladder: React.FC<LadderProps> = ({ amounts, correct, maxPossible }) => (
  <ol className="space-y-1" aria-label="Package ladder">
    {amounts
      .map((pkg, i) => ({ pkg, rung: i + 1 }))
      .reverse()
      .map(({ pkg, rung }) => {
        const won = rung <= correct;
        const next = rung === correct + 1 && rung <= maxPossible;
        const out = rung > maxPossible;
        return (
          <li key={rung}>
            <div
              className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1 text-[11px] font-bold tabular transition-colors ${
                won ? 'bg-emerald-400/15 text-emerald-200' : next ? 'bg-[var(--kbc-gold)] text-[#1c1300]' : out ? 'text-white/20 line-through' : 'text-[var(--muted)]'
              }`}
            >
              <span className="w-5 opacity-70">{rung}</span>
              <span className="truncate">{pkg}</span>
            </div>
            {rung === PASS_MARK && (
              <div className="my-1 flex items-center gap-2 text-[9px] font-bold tracking-widest text-emerald-300 uppercase">
                <span className="h-px flex-1 bg-emerald-400/40" />▲ offer zone
                <span className="h-px flex-1 bg-emerald-400/40" />
              </div>
            )}
          </li>
        );
      })}
  </ol>
);

const LifelineModal: React.FC<{ kind: 'senior' | 'poll'; q: McqQuestion; pick?: number; poll?: number[]; removed: number[]; onClose: () => void }> = ({
  kind,
  q,
  pick,
  poll,
  removed,
  onClose,
}) => {
  const reduce = useReducedMotion();
  const [connected, setConnected] = useState(Boolean(reduce));
  const ananya = CAST.ananya;

  useEffect(() => {
    if (connected) return;
    const t = setTimeout(() => setConnected(true), 1100);
    return () => clearTimeout(t);
  }, [connected]);

  return (
    <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-black/65 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={kind === 'senior' ? 'Phone a senior' : 'LinkedIn poll'}
        initial={{ scale: 0.94, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="card w-full max-w-sm p-5"
        style={{ background: 'rgba(12, 18, 64, 0.97)', borderColor: 'rgba(252, 211, 77, 0.3)' }}
      >
        {kind === 'senior' ? (
          <div className="text-center">
            <div className={`mx-auto w-fit rounded-full ${connected ? '' : 'pulse-ring'}`} data-accent="emerald">
              <span className="block rounded-full ring-2 ring-emerald-400/60">
                <Portrait look={CAST_LOOKS.ananya} size={64} round expression="talk" />
              </span>
            </div>
            <div className="mt-3 text-[13px] font-bold text-white">{ananya.name}</div>
            <div className="text-[11px] text-[var(--dim)]">{ananya.role}</div>
            <div className="mt-4 min-h-[64px] rounded-2xl border border-white/[0.08] bg-black/30 p-3 text-left text-[13px] leading-relaxed text-[var(--text)]">
              {connected && pick !== undefined ? (
                <Typewriter text={seniorLine(q.tier, pick)} />
              ) : (
                <span className="flex items-center gap-2 text-[var(--muted)]">
                  <PhoneCall className="h-4 w-4 animate-pulse text-emerald-300" /> Ringing...
                </span>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-[13px] font-bold text-white">
              <Vote className="h-4 w-4 text-sky-300" /> LinkedIn poll
            </div>
            <div className="text-[11px] text-[var(--dim)]">1,284 “thought leaders” voted. Humbled to share the results.</div>
            <div className="mt-5 flex h-40 items-end justify-around gap-3">
              {LETTERS.map((l, i) => {
                const v = poll?.[i] ?? 0;
                const gone = removed.includes(i);
                return (
                  <div key={l} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                    <span className="text-[11px] font-bold text-white tabular">{gone ? '—' : `${v}%`}</span>
                    <motion.div
                      className="w-full rounded-t-md"
                      style={{ background: 'linear-gradient(0deg, #0284c7, #7dd3fc)' }}
                      initial={{ height: 0 }}
                      animate={{ height: `${gone ? 0 : Math.max(2, v)}%` }}
                      transition={{ type: 'spring', stiffness: 90, damping: 18, delay: i * 0.08 }}
                    />
                    <span className="text-[12px] font-black text-[var(--kbc-gold)]">{l}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <Btn variant="gold" onClick={onClose} className="mt-5 w-full py-2.5 text-xs" autoFocus>
          Back to the hot seat
        </Btn>
      </motion.div>
    </motion.div>
  );
};


/* ------------------------------------------------------------------ */

export const TechRound: React.FC<{ session: InterviewSession; actions: GameActions }> = ({ session, actions }) => {
  const c = getCompany(session.company);
  const arch = ARCHETYPES[c.kind];
  const answered = session.answers.length;

  const [stage, setStage] = useState<Stage>(answered === ROUND_SPLIT ? 'interlude' : 'answering');
  const [selected, setSelected] = useState<number | null>(null);
  const [revealIndex, setRevealIndex] = useState<number | null>(null);
  const [revealLine, setRevealLine] = useState('');
  const [revealFace, setRevealFace] = useState<Expression>('neutral');
  const [modal, setModal] = useState<'senior' | 'poll' | null>(null);
  const [hit, setHit] = useState(false);
  // The human side: pressure moves, a buzzing phone, tunnel vision and deep breaths.
  const [moment, setMoment] = useState<Moment | null>(null);
  const [ping, setPing] = useState<Ping | null>(null);
  const [paused, setPaused] = useState(false);
  const [tunnel, setTunnel] = useState(false);
  const [breathing, setBreathing] = useState(false);
  const [thought, setThought] = useState(() => sample(answered === ROUND_SPLIT ? THOUGHTS.barRaiser : THOUGHTS.start));
  const [clock, setClock] = useState<{ i: number; s: number | null }>({ i: -1, s: null });

  const showing = stage === 'revealed' && revealIndex !== null;
  const viewIndex = showing ? revealIndex : answered;
  const finished = answered >= ROUND_LENGTH && !showing;
  const q = finished ? undefined : getQuestion(session.questionIds[viewIndex]);
  const tier = q?.tier ?? 0;
  const rapid = isRapid(session, viewIndex);
  // The clock is set when a question appears; nerves later in the question don't move it.
  if (q && clock.i !== viewIndex) setClock({ i: viewIndex, s: secondsFor(tier, session.buffs, session.nerves, rapid) });
  const seconds = clock.i === viewIndex ? clock.s : secondsFor(tier, session.buffs, session.nerves, rapid);
  const persona = viewIndex >= ROUND_SPLIT || stage === 'interlude' ? c.barRaiser : c.interviewer;
  const planned = session.script[viewIndex] ?? null;
  const director = session.director !== null && viewIndex >= session.director ? `${c.id}-director` : null;

  const removed = removedOn(session, viewIndex);
  const uses = usesOn(session, viewIndex);
  const pollHere = uses.find((u) => u.kind === 'poll')?.poll;
  const seniorHere = uses.find((u) => u.kind === 'senior')?.pick;
  const remaining = remainingLifelines(session);

  const correct = correctCount(session);
  const maxPossible = correct + (ROUND_LENGTH - answered);
  // Wrong answers and timeouts break the screen, correct ones repair it, across both rounds.
  const results = session.answers.map((_, i) => isCorrect(session, i));
  const glitch = glitchLevel(results);
  // True while a correct answer that repaired some damage is on screen.
  const mending = showing && glitch < glitchLevel(results.slice(0, -1));
  const amounts = ladderFor(c).map((v) => formatPkg(c, v));

  /* ---------------- a question arrives ---------------- */

  useEffect(() => {
    if (stage !== 'answering' || !q) return;
    const timers: number[] = [];
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const fresh = planned && !session.fired.includes(viewIndex);

    // Panic blurs the options, but never straight after a correct answer: getting one right clears your head.
    if (session.nerves >= 80 && !results[viewIndex - 1]) {
      setTunnel(true);
      setThought(sample(THOUGHTS.tunnel));
      later(2500, () => setTunnel(false));
    } else {
      setThought(sample(session.nerves >= 60 ? THOUGHTS.shaky : THOUGHTS.tier[tier]));
    }

    if (fresh && planned === 'interrupt') {
      actions.firePressure(viewIndex);
      setMoment({ kind: 'interrupt', line: INTERRUPTIONS[c.kind], sfx: 'BZZZT' });
      setThought(sample(THOUGHTS.interrupt));
      setPaused(true);
      later(INTERRUPT_MS, () => {
        setPaused(false);
        setMoment(null);
      });
    } else if (fresh && planned === 'rapid') {
      actions.firePressure(viewIndex);
      setMoment({ kind: 'rapid', line: sample(PRESSURE_LINES.rapid), sfx: 'RAPID FIRE!' });
      setThought(sample(THOUGHTS.rapid));
      later(3200, () => setMoment(null));
    } else if (fresh && planned === 'director') {
      actions.firePressure(viewIndex);
      setMoment({ kind: 'director', line: sample(PRESSURE_LINES.director), sfx: 'CREAK…' });
      setThought(sample(THOUGHTS.director));
      later(INTERRUPT_MS, () => setMoment(null));
    } else if (fresh && planned === 'fomo') {
      later(4000, () => {
        actions.firePressure(viewIndex);
        setThought(sample(THOUGHTS.fomo));
        // Half the time it's the phone; half the time it's the interviewer comparing you.
        if (viewIndex % 2 === 0) setPing(sample(FOMO_PINGS));
        else setMoment({ kind: 'fomo', line: sample(PRESSURE_LINES.fomo) });
      });
    }
    return () => {
      timers.forEach(clearTimeout);
      // A quick answer cancels the timer above, so the blur has to be lifted here or it sticks.
      setTunnel(false);
    };
    // Runs when a question appears (or Sachin goes back to answering it); the session is read fresh each time.
  }, [stage, viewIndex]);

  useEffect(() => {
    if (!ping) return;
    const t = setTimeout(() => setPing(null), 5500);
    return () => clearTimeout(t);
  }, [ping]);

  useEffect(() => {
    if (!breathing) return;
    const t = setTimeout(() => setBreathing(false), BREATHE_MS);
    return () => clearTimeout(t);
  }, [breathing]);

  useEffect(() => {
    if (!hit) return;
    const t = setTimeout(() => setHit(false), 750);
    return () => clearTimeout(t);
  }, [hit]);

  /* ---------------- answering ---------------- */

  const commit = (choice: number | null, confident = false) => {
    if (!q) return;
    const idx = answered;
    const ok = choice === q.answer;
    actions.answer(idx, choice, confident);

    let line = choice === null ? arch.onTimeout : sample(ok ? arch.onCorrect : arch.onWrong);
    let th = sample(choice === null ? THOUGHTS.timeout : ok ? THOUGHTS.right : THOUGHTS.wrong);
    // Pleased when it's right. The first misses make them regret giving up the hour; after that they're plain angry.
    const misses = idx - correct;
    let face: Expression = choice === null ? 'cold' : ok ? 'smile' : misses < 2 ? 'disappointed' : 'frown';
    if (confident && ok) {
      line = 'Good. Conviction. I like that.';
      th = 'I stood my ground. For once, it worked.';
    }
    const after = session.script[idx];
    if ((after === 'scribble' || after === 'praise') && !session.fired.includes(idx)) {
      // The answer is recorded first, so the engine knows whether this note is good news.
      actions.firePressure(idx);
      if (after === 'praise') {
        line = ok ? sample(PRESSURE_LINES.praise) : sample(FAKE_PRAISE);
        face = ok ? 'smile' : 'smirk';
        if (ok) th = sample(THOUGHTS.praise);
      } else {
        line = ok ? SCRIBBLE_RIGHT : sample(PRESSURE_LINES.scribble);
        face = 'cold';
        th = sample(THOUGHTS.scribble);
      }
    }

    setMoment(null);
    setRevealIndex(idx);
    setRevealLine(line);
    setRevealFace(face);
    setThought(th);
    setStage('revealed');
    if (ok && correct + 1 === PASS_MARK) celebrate('small');
    if (!ok) setHit(true);
  };

  const lock = (choice: number) => {
    setSelected(choice);
    setStage('locked');
  };

  // After locking: the usual suspense — or the panel makes you sweat first.
  useEffect(() => {
    if (stage !== 'locked' || selected === null) return;
    if ((planned === 'doubt' || planned === 'silence') && !session.fired.includes(viewIndex)) {
      const t = setTimeout(() => {
        actions.firePressure(viewIndex);
        if (planned === 'doubt') {
          setMoment({ kind: 'doubt', line: sample(PRESSURE_LINES.doubt) });
          setThought(sample(THOUGHTS.doubt));
          setStage('doubt');
        } else {
          setMoment({ kind: 'silence', line: sample(PRESSURE_LINES.silence) });
          setThought(sample(THOUGHTS.silence));
          setStage('silence');
        }
      }, 700);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => commit(selected), SUSPENSE_MS);
    return () => clearTimeout(t);
    // commit is recreated every render; only a change of stage or selection should restart the beat.
  }, [stage, selected]);

  useEffect(() => {
    if (stage !== 'silence' || selected === null) return;
    const t = setTimeout(() => commit(selected), SILENCE_MS);
    return () => clearTimeout(t);
  }, [stage, selected]);

  const stick = () => {
    if (stage === 'doubt' && selected !== null) commit(selected, true);
  };

  const reconsider = () => {
    if (stage !== 'doubt') return;
    actions.nudgeNerves(NERVES.reconsider);
    setMoment(null);
    setThought('Second-guessing. Classic Sachin. The clock was still running.');
    setStage('answering');
  };

  const left = useCountdown(seconds, stage === 'answering' && modal === null && !paused && !!q, `${session.company}-${viewIndex}`, () => {
    if (stage !== 'answering') return;
    if (selected !== null) lock(selected);
    else commit(null);
  });

  const next = () => {
    setSelected(null);
    setRevealIndex(null);
    setMoment(null);
    if (answered >= ROUND_LENGTH) {
      setStage('answering');
      actions.toHr();
    } else if (answered === ROUND_SPLIT) {
      setThought(sample(THOUGHTS.barRaiser));
      setStage('interlude');
    } else {
      setStage('answering');
    }
  };

  const select = (i: number) => {
    if (stage !== 'answering' || paused || removed.includes(i)) return;
    setSelected(i);
  };

  const trigger = (kind: LifelineKind) => {
    if (!q || stage !== 'answering' || paused || remaining[kind] < 1) return;
    if (kind === 'fifty' || kind === 'clarify') {
      const rm = eliminate(q, removed, kind === 'fifty' ? 2 : 1, Math.random);
      if (!rm.length) return;
      actions.spendLifeline({ kind, q: viewIndex, removed: rm });
      if (selected !== null && rm.includes(selected)) setSelected(null);
    } else if (kind === 'senior') {
      actions.spendLifeline({ kind, q: viewIndex, pick: askSenior(q, removed, Math.random) });
      setModal('senior');
    } else {
      actions.spendLifeline({ kind, q: viewIndex, poll: linkedInPoll(q, removed, Math.random) });
      setModal('poll');
    }
  };

  const breathe = () => {
    if (session.breaths < 1 || breathing || stage !== 'answering' || !q) return;
    actions.breathe();
    setBreathing(true);
    setTunnel(false);
    setThought(sample(THOUGHTS.breathe));
  };

  useHotkeys((e) => {
    if (modal) {
      if (e.key === 'Escape') setModal(null);
      return;
    }
    if (finished) return;
    const target = e.target as HTMLElement | null;
    // Enter on the option you just picked means "lock it", so option buttons don't count as buttons here.
    const onButton = target?.tagName === 'BUTTON' && !target.classList.contains('kbc-option');
    const k = e.key.toLowerCase();
    if (stage === 'doubt') {
      if (k === 'y' || (k === 'enter' && !onButton)) stick();
      else if (k === 'n' || k === 'r') reconsider();
      return;
    }
    if (stage === 'revealed' || stage === 'interlude') {
      if ((e.key === 'Enter' || e.key === ' ') && !onButton) {
        e.preventDefault();
        if (stage === 'interlude') setStage('answering');
        else next();
      }
      return;
    }
    if (stage !== 'answering') return;
    const idx = Math.max(['a', 'b', 'c', 'd'].indexOf(k), ['1', '2', '3', '4'].indexOf(k));
    if (idx >= 0) select(idx);
    else if (k === 'enter' && selected !== null && !onButton) {
      e.preventDefault();
      lock(selected);
    } else if (k === 'escape') setSelected(null);
  });

  /* ---------------- render helpers ---------------- */

  const optionState = (i: number): OptionState => {
    if (removed.includes(i)) return 'removed';
    if (stage === 'revealed' && q) {
      if (i === q.answer) return 'correct';
      if (i === session.answers[viewIndex]) return 'wrong';
      return 'dim';
    }
    if (stage === 'locked' || stage === 'doubt' || stage === 'silence') return i === selected ? 'locked' : 'dim';
    return i === selected ? 'selected' : 'idle';
  };

  const quirk = viewIndex === 2 ? c.interviewer.quirks[0] : viewIndex === 4 ? c.interviewer.quirks[1] : null;
  const line =
    stage === 'interlude'
      ? c.barRaiser.intro
      : moment
        ? moment.line
        : stage === 'revealed'
          ? revealLine
          : stage === 'locked'
            ? '…'
            : viewIndex === 0
              ? `${c.interviewer.intro} First question — on your screen.`
              : `Question ${viewIndex + 1}. ${quirk ?? arch.tierLines[tier]}`;
  const face: Expression =
    moment?.kind === 'interrupt'
      ? 'talk'
      : moment?.kind === 'doubt'
        ? 'smirk'
        : moment?.kind === 'silence'
          ? 'cold'
          : moment?.kind === 'fomo'
            ? 'smirk'
            : stage === 'revealed'
              ? revealFace
              : stage === 'interlude'
                ? 'cold'
                : RESTING_FACE[c.kind];

  const chosen = stage === 'revealed' ? session.answers[viewIndex] : undefined;
  const wasRight = !!q && chosen === q.answer;
  const sachinFace: Expression = breathing
    ? 'neutral'
    : stage === 'revealed'
      ? wasRight
        ? 'smile'
        : 'worried'
      : moment && moment.kind !== 'fomo' && moment.kind !== 'silence' && moment.kind !== 'doubt'
        ? 'surprised'
        : stage === 'doubt' || stage === 'silence'
          ? 'worried'
          : session.nerves >= 80
            ? 'panic'
            : session.nerves >= 60
              ? 'worried'
              : 'neutral';
  const lowTime = seconds !== null && left <= 10;
  const kinds = LIFELINES.filter((l) => session.lifelines.includes(l.kind));

  const clockRing =
    q && stage !== 'interlude' ? (
      seconds !== null ? (
        <div data-accent={lowTime ? 'rose' : 'amber'} title={rapid ? 'Rapid fire' : undefined}>
          <Ring value={left / seconds} size={50} stroke={5}>
            <span className={`font-display text-[15px] font-bold tabular ${lowTime ? 'text-rose-300' : 'text-white'}`}>{paused ? '⏸' : left}</span>
          </Ring>
        </div>
      ) : (
        <div className="w-[50px] text-center text-[10px] leading-tight font-bold text-[var(--kbc-gold)]">
          <div className="text-lg leading-none">∞</div>
          no clock
        </div>
      )
    ) : null;

  return (
    <div className="kbc-stage relative min-h-full" data-accent={c.accent} data-glitch={glitch} data-mend={mending || undefined}>
      <NerveVignette nerves={session.nerves} hits={glitch} />
      {hit && <HitFlash level={glitch} />}
      <div className={`mx-auto grid max-w-6xl grid-cols-1 gap-5 p-4 pb-10 md:p-7 lg:grid-cols-[minmax(0,1fr)_220px] ${hit ? 'hit-shake' : ''}`}>
        <div className="min-w-0 space-y-3.5">
          {/* Header */}
          <div className="card space-y-2.5 p-3">
            <div className="flex items-center gap-3">
              <CompanyMark id={c.id} size={34} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-bold text-white">{c.name}</div>
                <div className="truncate text-[10.5px] font-semibold text-[var(--kbc-gold)]">
                  {viewIndex >= ROUND_SPLIT || stage === 'interlude' ? 'Round 2 · Bar raiser' : 'Round 1 · Tech screen'}
                  <span className="hidden sm:inline"> · Kaun Banega Employee? {'\u{1FA94}'}</span>
                </div>
              </div>
              {rapid && stage !== 'interlude' && !finished && (
                <span className="font-comic rounded-md bg-rose-500/20 px-2 py-0.5 text-[12px] font-bold tracking-wider text-rose-200 uppercase">Rapid fire · {RAPID_SECONDS}s</span>
              )}
              <ImpressionMeter value={session.impression} />
            </div>
            <div className="grid grid-cols-10 gap-1" aria-hidden>
              {Array.from({ length: ROUND_LENGTH }, (_, i) => {
                const done = i < session.answers.length;
                const cls = done ? (isCorrect(session, i) ? 'bg-emerald-400' : 'bg-rose-400') : i === viewIndex ? 'bg-[var(--kbc-gold)]' : 'bg-white/10';
                return <span key={i} className={`h-1.5 rounded-full ${cls} ${i === ROUND_SPLIT ? 'ml-1' : ''}`} />;
              })}
            </div>
            <div className="lg:hidden">
              <LadderRail amounts={amounts} correct={correct} maxPossible={maxPossible} />
            </div>
            <div className="text-[11px] font-semibold text-[var(--muted)] lg:hidden">
              {maxPossible < PASS_MARK ? (
                <span className="text-rose-300">Offer out of reach {'\u{1F62C}'}</span>
              ) : correct >= PASS_MARK ? (
                <span className="text-emerald-300">Offer unlocked · {amounts[correct - 1]}</span>
              ) : (
                `${correct}/${PASS_MARK} correct for the offer`
              )}
            </div>
          </div>

          {finished ? (
            <div className="card pop-in p-6 text-center">
              <div className="text-5xl" aria-hidden>
                {'\u{1F4BC}'}
              </div>
              <h3 className="font-display mt-3 text-xl font-bold text-white">Technical rounds done</h3>
              <p className="mt-1 text-[13px] text-[var(--muted)]">
                {correct}/{ROUND_LENGTH} correct. {c.hr.name} from HR is on the way.
              </p>
              <Btn onClick={actions.toHr} className="mt-4">
                Go to the HR round <ArrowRight className="h-4 w-4" />
              </Btn>
            </div>
          ) : !q && stage !== 'interlude' ? (
            <div className="card p-6 text-center text-[13px] text-[var(--muted)]">
              This question could not be loaded.
              <Btn onClick={actions.toHr} className="mx-auto mt-4">
                Skip to HR
              </Btn>
            </div>
          ) : (
            <>
              {/* The room */}
              <InterviewPanel company={c} round={persona === c.barRaiser ? 'Round 2, bar raiser' : 'Round 1, tech screen'} persona={persona} face={face} line={line} lineKey={`${viewIndex}-${stage === 'interlude' ? 'br' : ''}-${line}`} director={director} sfx={moment?.sfx} />
              <MonologueBar thought={thought} face={sachinFace} sweat={session.nerves >= 70}>
                <NervesMeter nerves={session.nerves} />
                {clockRing}
              </MonologueBar>

              {stage === 'interlude' ? (
                <div className="card card-accent pop-in p-4">
                  <div className="eyebrow">Round 2 · Bar raiser</div>
                  <p className="mt-1 text-[12.5px] text-[var(--muted)]">
                    {c.interviewer.name} thanks Sachin and steps out. The door opens again: <strong className="text-white">{c.barRaiser.name}</strong>, {c.barRaiser.title}.
                  </p>
                  <Btn onClick={() => setStage('answering')} className="mt-3 w-full">
                    Bring it on <ArrowRight className="h-4 w-4" />
                  </Btn>
                </div>
              ) : (
                q && (
                  <>
                    {/* Lifelines and a deep breath */}
                    <div className="flex flex-wrap items-start justify-center gap-4">
                      {kinds.map((l) => {
                        const n = remaining[l.kind];
                        const used = n < 1;
                        return (
                          <button
                            key={l.kind}
                            onClick={() => trigger(l.kind)}
                            disabled={used || stage !== 'answering' || paused}
                            title={used ? `${l.label} — used` : l.hint}
                            aria-label={used ? `${l.label}, used` : `${l.label}: ${l.hint}`}
                            className="group flex w-16 flex-col items-center gap-1 disabled:cursor-not-allowed"
                          >
                            <span
                              className={`relative grid h-12 w-12 place-items-center rounded-full border-2 transition-colors ${
                                used ? 'border-white/10 text-white/25' : 'border-[var(--kbc-gold)] bg-[#0c1446] text-[var(--kbc-gold)] group-hover:bg-[#18237a] group-disabled:opacity-50'
                              }`}
                            >
                              {l.kind === 'fifty' ? (
                                <span className="font-mono text-[11px] font-black">50:50</span>
                              ) : l.kind === 'senior' ? (
                                <PhoneCall className="h-4.5 w-4.5" />
                              ) : l.kind === 'poll' ? (
                                <Vote className="h-4.5 w-4.5" />
                              ) : (
                                <Lightbulb className="h-4.5 w-4.5" />
                              )}
                              {used && <X className="absolute h-11 w-11 text-rose-500/80" strokeWidth={2.5} />}
                              {n > 1 && <span className="absolute -top-1 -right-1 rounded-full bg-[var(--kbc-gold)] px-1 text-[9px] font-black text-[#1c1300]">×{n}</span>}
                            </span>
                            <span className="text-center text-[9.5px] leading-tight font-bold text-[var(--dim)]">{l.label}</span>
                          </button>
                        );
                      })}
                      <button
                        onClick={breathe}
                        disabled={session.breaths < 1 || breathing || stage !== 'answering'}
                        title="Calm down: nerves −16, but the clock keeps running while you breathe"
                        aria-label={`Take a deep breath, ${session.breaths} left`}
                        className="group flex w-16 flex-col items-center gap-1 disabled:cursor-not-allowed"
                      >
                        <span
                          className={`relative grid h-12 w-12 place-items-center rounded-full border-2 transition-colors ${
                            session.breaths < 1 ? 'border-white/10 text-white/25' : 'border-sky-300/70 bg-[#0b2238] text-sky-200 group-hover:bg-[#123355] group-disabled:opacity-50'
                          }`}
                        >
                          <Wind className="h-4.5 w-4.5" />
                          {session.breaths > 0 && <span className="absolute -top-1 -right-1 rounded-full bg-sky-300 px-1 text-[9px] font-black text-[#062033]">×{session.breaths}</span>}
                        </span>
                        <span className="text-center text-[9.5px] leading-tight font-bold text-[var(--dim)]">Breathe</span>
                      </button>
                    </div>

                    {/* Question */}
                    <div className="relative isolate">
                      <div className="gx-block">
                        <div className="hex hex-frame">
                          <div className="hex hex-fill px-9 py-4 text-center md:px-12 md:py-5">
                            <div className="text-[10px] font-bold tracking-[0.14em] text-[var(--kbc-gold)] uppercase">
                              Question {viewIndex + 1} · {TIERS[tier].label}
                            </div>
                            <p className="mt-1.5 text-[15px] leading-snug font-semibold text-white md:text-[17px]">
                              <GlitchText key={q.id} text={q.q.replace(/\{co\}/g, c.name)} level={glitch} scramble={stage !== 'revealed'} />
                            </p>
                          </div>
                        </div>
                      </div>
                      {q.code && (
                        <pre className="code-block gx-block mt-2.5 p-3.5 text-left text-[var(--text)]">
                          <code>{q.code}</code>
                        </pre>
                      )}
                      <GlitchDebris level={glitch} seed={viewIndex} />
                    </div>

                    {/* Options */}
                    <div className="relative isolate">
                      {paused && (
                        <div className="font-comic absolute inset-0 z-10 grid place-items-center text-center text-[16px] font-bold tracking-wider text-[#ece3c8] uppercase">
                          ⏸ {persona.name} is on a call. The clock is paused.
                        </div>
                      )}
                      {breathing && (
                        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
                          <span className="breathe-ring block h-28 w-28 rounded-full border-4 border-sky-300/70 bg-sky-400/10" />
                        </div>
                      )}
                      <div className={`grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-x-4 ${tunnel ? 'tunnel' : ''} ${paused ? 'pointer-events-none opacity-25 blur-[2px]' : ''}`}>
                        {q.options.map((text, i) => {
                          const state = optionState(i);
                          return (
                            <div key={i} className="kbc-rail">
                              <button
                                className="kbc-option gx-block"
                                data-state={state}
                                disabled={stage !== 'answering' || paused || state === 'removed'}
                                onClick={() => select(i)}
                                aria-pressed={selected === i}
                                aria-label={`Option ${LETTERS[i]}: ${state === 'removed' ? 'removed' : text}`}
                              >
                                <div className="hex hex-frame">
                                  <div className="hex hex-fill flex min-h-[54px] items-center gap-2 px-7 py-2.5 text-[13px] font-semibold text-white md:text-[13.5px]">
                                    <span className="font-black text-[var(--kbc-gold)]">{LETTERS[i]}:</span>
                                    <span className="flex-1 leading-snug">{state !== 'removed' && <GlitchText key={text} text={text} level={glitch} scramble={stage !== 'revealed'} />}</span>
                                    {pollHere && state !== 'removed' && (
                                      <span className="shrink-0 rounded-md bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 tabular">{pollHere[i]}%</span>
                                    )}
                                    {seniorHere === i && <span className="shrink-0 rounded-md bg-emerald-400/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200">Ananya</span>}
                                  </div>
                                </div>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                      <GlitchDebris level={glitch} seed={viewIndex + 3} />
                    </div>

                    {/* Lock / doubt / silence / reveal — enter-only, so a panel never waits on another's exit */}
                    {stage === 'answering' && selected !== null && !paused && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/[0.08] p-3"
                      >
                        <p className="text-[13px] font-semibold text-amber-100">“Computer ji, option {LETTERS[selected]} — lock kiya jaaye?”</p>
                        <div className="flex gap-2">
                          <Btn variant="ghost" onClick={() => setSelected(null)} className="px-4 py-2 text-xs">
                            Change
                          </Btn>
                          <Btn variant="gold" onClick={() => lock(selected)} className="px-4 py-2 text-xs">
                            <Lock className="h-3.5 w-3.5" /> Lock it
                          </Btn>
                        </div>
                      </motion.div>
                    )}

                    {stage === 'locked' && (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-[13px] font-semibold text-amber-200">
                        {'\u{1F941}'} Locked. The computer is thinking...
                      </motion.p>
                    )}

                    {stage === 'silence' && (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-type text-center text-[13px] text-[#ece3c8]/80">
                        Nobody says anything. A pen scratches. The AC hums.
                      </motion.p>
                    )}

                    {stage === 'doubt' && selected !== null && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-rose-400/35 bg-rose-500/[0.08] p-3.5">
                        <p className="font-comic text-[18px] leading-tight font-bold tracking-wide text-rose-100 uppercase">“{moment?.line}”</p>
                        <p className="mt-1 text-[12px] text-[var(--muted)]">
                          Sachin’s answer: <strong className="text-white">{LETTERS[selected]} — {q.options[selected]}</strong>
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <Btn variant="gold" onClick={stick} className="px-4 py-2 text-xs" autoFocus>
                            Yes. Final answer.
                          </Btn>
                          <Btn variant="ghost" onClick={reconsider} className="px-4 py-2 text-xs">
                            Let me reconsider…
                          </Btn>
                        </div>
                        <p className="mt-1.5 text-[10.5px] text-[var(--dim)]">Standing by a right answer impresses them. Second-guessing costs nerves — and the clock starts again. (Y / N)</p>
                      </motion.div>
                    )}

                    {stage === 'revealed' && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-2xl border p-4 ${wasRight ? 'border-emerald-400/30 bg-emerald-400/[0.07]' : 'border-rose-400/30 bg-rose-400/[0.07]'}`}
                      >
                        <div className={`font-display text-lg font-bold ${wasRight ? 'text-emerald-300' : 'text-rose-300'}`}>
                          {wasRight ? '✅ Sahi jawab!' : chosen === null ? '⏱️ Time’s up!' : '❌ Galat jawab'}
                        </div>
                        {!wasRight && (
                          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                            Correct answer:{' '}
                            <strong className="text-white">
                              {LETTERS[q.answer]}: {q.options[q.answer]}
                            </strong>
                          </div>
                        )}
                        <p className="mt-2 text-[13px] leading-relaxed text-[var(--text)]">
                          <span className="font-bold text-[var(--kbc-gold)]">Why: </span>
                          {q.why}
                        </p>
                        {wasRight && correct === PASS_MARK && (
                          <div className="mt-2 text-[12px] font-bold text-emerald-300">
                            {'\u{1F3AF}'} Offer line crossed — {PASS_MARK} correct!
                          </div>
                        )}
                        <Btn onClick={next} className="mt-3 w-full">
                          {answered >= ROUND_LENGTH ? 'On to the HR round' : answered === ROUND_SPLIT ? 'Round 2 →' : 'Next question'} <ArrowRight className="h-4 w-4" />
                        </Btn>
                      </motion.div>
                    )}

                    {stage === 'answering' && selected === null && !paused && (
                      <p className="text-center text-[11px] text-[var(--dim)]">
                        Tap an answer{seconds === null ? '' : ' before the clock runs out'} · keys A–D, Enter to lock
                      </p>
                    )}
                  </>
                )
              )}
            </>
          )}
        </div>

        <aside className="hidden lg:block">
          <div className="card sticky top-4 p-3">
            <div className="eyebrow mb-2 text-center">Package ladder</div>
            <Ladder amounts={amounts} correct={correct} maxPossible={maxPossible} />
            <div className="mt-3 border-t border-white/[0.07] pt-2.5 text-center text-[11px] text-[var(--muted)]">
              Unlocked: <strong className="text-white">{correct ? amounts[correct - 1] : '—'}</strong>
              {maxPossible < PASS_MARK && <div className="mt-1 font-bold text-rose-300">Offer out of reach {'\u{1F62C}'}</div>}
            </div>
          </div>
        </aside>
      </div>

      {ping && <PhoneNotification ping={ping} onClose={() => setPing(null)} />}

      <AnimatePresence>
        {modal && q && <LifelineModal kind={modal} q={q} pick={seniorHere} poll={pollHere} removed={removed} onClose={() => setModal(null)} />}
      </AnimatePresence>
    </div>
  );
};
