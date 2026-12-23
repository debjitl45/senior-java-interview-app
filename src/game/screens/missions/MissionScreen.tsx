import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Crosshair, FileText, Timer, X } from 'lucide-react';
import type { CastId, GameState } from '../../types';
import type { Mission, Stars } from '../../data/missions';
import { ACTIVITIES } from '../../data/progression';
import { STEP_POINTS, adjustEffects, missionEffects, missionMaxPoints, missionXp, starsFor } from '../../engine';
import { Btn, DeltaChips, Typewriter, useCountdown, useHotkeys } from '../../kit';
import type { ConfirmOptions } from '../hub/InboxTab';
import type { Look } from '../../comic/Bust';
import { Avatar as Portrait } from '../../comic/Panel';
import { CAST_LOOKS } from '../../comic/people';
import { ChoiceStep, IntelBlock, OrderStep, SpotStep } from './steps';

type Phase = 'brief' | 'run' | 'debrief';

interface Props {
  mission: Mission;
  game: GameState;
  onCollect: (stars: Stars) => void;
  onLeave: () => void;
  askConfirm: (o: ConfirmOptions) => void;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;

const StarRow: React.FC<{ stars: number; size?: string }> = ({ stars, size = 'text-4xl' }) => (
  <div className={`flex justify-center gap-1.5 ${size}`} aria-label={`${stars} of 3 stars`}>
    {[1, 2, 3].map((n) => (
      <span key={n} className={n <= stars ? 'text-[var(--kbc-gold)] drop-shadow-[0_0_10px_rgba(245,197,66,0.55)]' : 'text-white/15'}>
        ★
      </span>
    ))}
  </div>
);

/** Objective tracker: one chip per step. */
const Objectives: React.FC<{ mission: Mission; results: (number | null)[]; current: number | null }> = ({ mission, results, current }) => (
  <ol className="flex gap-1.5" aria-label="Objectives">
    {mission.steps.map((s, i) => {
      const r = results[i];
      const cls =
        r === null
          ? i === current
            ? 'border-[var(--kbc-gold)] text-[var(--kbc-gold)]'
            : 'border-white/10 text-white/30'
          : r >= STEP_POINTS
            ? 'border-emerald-400/60 bg-emerald-400/10 text-emerald-300'
            : r > 0
              ? 'border-amber-400/60 bg-amber-400/10 text-amber-300'
              : 'border-rose-400/60 bg-rose-400/10 text-rose-300';
      return (
        <li key={i} title={s.objective} className={`grid h-6 min-w-6 flex-1 place-items-center rounded border px-1 text-[10px] font-black tabular ${cls}`}>
          {r === null ? i + 1 : r >= STEP_POINTS ? '✓' : r > 0 ? '½' : '✗'}
        </li>
      );
    })}
  </ol>
);

export const MissionScreen: React.FC<Props> = ({ mission, game, onCollect, onLeave, askConfirm }) => {
  const [phase, setPhase] = useState<Phase>('brief');
  // Colleagues brief in person; alerts and tools keep their icon.
  const fromLook = CAST_LOOKS[mission.from?.name.split(' ')[0].toLowerCase() as CastId] as Look | undefined;
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<(number | null)[]>(() => mission.steps.map(() => null));
  const [timedOut, setTimedOut] = useState(false);
  // Phones start with the intel folded so the objective is on screen; it was just read in the briefing.
  const [intelOpen, setIntelOpen] = useState(() => typeof window === 'undefined' || window.matchMedia('(min-width: 768px)').matches);
  const [briefDone, setBriefDone] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  const stepDone = results[index] !== null;
  const left = useCountdown(mission.seconds, phase === 'run' && !stepDone, mission.id, () => {
    setTimedOut(true);
    setResults((r) => r.map((x) => x ?? 0));
    setPhase('debrief');
  });

  const points = results.reduce<number>((a, r) => a + (r ?? 0), 0);
  const max = missionMaxPoints(mission);
  const stars = starsFor(points, max);
  const activity = ACTIVITIES[mission.activity];
  const best = adjustEffects(game, missionEffects(game, mission.activity, 3));
  const worst = adjustEffects(game, missionEffects(game, mission.activity, 0));
  const step = mission.steps[index];
  const last = index === mission.steps.length - 1;

  // Every phase and objective starts at the top of the screen.
  useEffect(() => {
    root.current?.scrollTo({ top: 0 });
  }, [phase, index]);

  const score = (p: number) => setResults((r) => r.map((x, i) => (i === index ? p : x)));

  const advance = () => {
    if (!stepDone) return;
    if (last) setPhase('debrief');
    else setIndex((i) => i + 1);
  };

  useHotkeys((e) => {
    if (e.key !== 'Enter') return;
    if (phase === 'brief') setPhase('run');
    else if (phase === 'run' && stepDone) advance();
  }, phase !== 'debrief');

  const abort = () =>
    askConfirm({
      title: 'Abort the mission?',
      body: 'You keep your action point, but earn nothing. The clock stops now.',
      confirmLabel: 'Abort mission',
      danger: true,
      onConfirm: onLeave,
    });

  const low = phase === 'run' && left <= 20;

  return (
    <div
      ref={root}
      className="ops-root pt-safe pb-safe fixed inset-0 z-[90] overflow-x-hidden overflow-y-auto text-[var(--text)]"
      role="dialog"
      aria-modal="true"
      aria-label={`Mission: ${mission.title}`}
    >
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-white/[0.07] bg-black/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
          <Crosshair className="h-4 w-4 shrink-0 text-[var(--kbc-gold)]" />
          <div className="min-w-0 flex-1">
            <div className="ops-label truncate">
              {phase === 'brief' ? 'Mission briefing' : phase === 'run' ? `Objective ${index + 1}/${mission.steps.length} · ${step.objective}` : 'Debrief'}
            </div>
            <div className="font-comic truncate text-[15px] leading-tight font-bold tracking-wide text-white uppercase">{mission.codename}</div>
          </div>
          {phase !== 'debrief' && (
            <div className="ops-timer font-comic flex items-center gap-1 text-[20px] font-bold text-white tabular" data-low={low} aria-label={`${left} seconds left`}>
              <Timer className="h-4 w-4" />
              {clock(phase === 'brief' ? mission.seconds : left)}
            </div>
          )}
          {phase !== 'debrief' && (
            <button
              onClick={phase === 'brief' ? onLeave : abort}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-white/10 text-[var(--muted)] hover:text-white"
              aria-label={phase === 'brief' ? 'Back to the week' : 'Abort mission'}
              title={phase === 'brief' ? 'Back' : 'Abort'}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {phase === 'run' && (
          <div className="mx-auto max-w-3xl px-4 pb-2.5">
            <Objectives mission={mission} results={results} current={index} />
          </div>
        )}
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-5 pb-28">
        {/* ---------------- Briefing ---------------- */}
        {phase === 'brief' && (
          <>
            <section className="fade-in">
              <div className="font-type text-[11.5px] tracking-wide text-[#ece3c8]/70">{mission.location}</div>
              <h2 className="ops-codename mt-1.5 text-[34px] md:text-[44px]">{mission.codename}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="rounded border border-white/15 bg-white/[0.05] px-2 py-0.5 text-[11px] font-bold text-white">
                  {activity.emoji} {mission.title}
                </span>
                {mission.level && (
                  <span className="rounded border border-[var(--kbc-gold)]/50 px-2 py-0.5 text-[10.5px] font-bold tracking-wider text-[var(--kbc-gold)] uppercase">{mission.level}</span>
                )}
                {mission.tags?.map((t) => (
                  <span key={t} className="rounded px-1.5 py-0.5 text-[10.5px] font-semibold text-[var(--dim)]">
                    #{t}
                  </span>
                ))}
              </div>
            </section>

            <section className="ops-frame p-4">
              {mission.from && (
                <div className="mb-2 flex items-center gap-2.5">
                  {fromLook ? (
                    <Portrait look={fromLook} size={36} />
                  ) : (
                    <span className="grid h-9 w-9 place-items-center rounded-md border border-white/10 bg-white/[0.04] text-xl" aria-hidden>
                      {mission.from.avatar}
                    </span>
                  )}
                  <div>
                    <div className="text-[12.5px] font-bold text-white">{mission.from.name}</div>
                    <div className="text-[10.5px] text-[var(--dim)]">{mission.from.role}</div>
                  </div>
                </div>
              )}
              <p className="font-type text-[13.5px] leading-relaxed text-[#ece3c8]">
                <Typewriter text={mission.brief} speed={14} skip={briefDone} onDone={() => setBriefDone(true)} />
              </p>
            </section>

            <section className="ops-frame p-4">
              <div className="ops-label mb-2">Objectives</div>
              <ol className="space-y-1.5">
                {mission.steps.map((s, i) => (
                  <li key={i} className="flex items-center gap-2.5 text-[13px] text-white">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded border border-[var(--kbc-gold)]/60 text-[10px] font-black text-[var(--kbc-gold)]">{i + 1}</span>
                    {s.objective}
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-[11px] leading-relaxed text-[var(--dim)]">
                {clock(mission.seconds)} on the clock; it pauses while you read each result. Each objective scores up to {STEP_POINTS} points. Running out of time fails whatever is left.
              </p>
            </section>

            {mission.intel?.map((intel, i) => <IntelBlock key={i} intel={intel} />)}

            <section className="ops-frame grid gap-3 p-4 sm:grid-cols-2">
              <div>
                <div className="ops-label mb-1.5">Reward · ★★★</div>
                <DeltaChips effects={best} />
                <div className="mt-1 text-[10.5px] text-[var(--dim)]">+{missionXp(3)} XP</div>
              </div>
              <div>
                <div className="ops-label mb-1.5">If it goes wrong</div>
                <DeltaChips effects={worst} />
                <div className="mt-1 text-[10.5px] text-[var(--dim)]">+{missionXp(0)} XP</div>
              </div>
            </section>
          </>
        )}

        {/* ---------------- Active mission ---------------- */}
        {phase === 'run' && (
          <>
            {mission.intel && (
              <section className="ops-frame overflow-hidden">
                <button onClick={() => setIntelOpen((o) => !o)} className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left" aria-expanded={intelOpen}>
                  <span className="ops-label flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5" /> Intel · {mission.intel.map((x) => x.label).join(' · ')}
                  </span>
                  <ChevronDown className={`h-4 w-4 text-[var(--dim)] transition-transform ${intelOpen ? 'rotate-180' : ''}`} />
                </button>
                {intelOpen && (
                  <div className="space-y-2 border-t border-white/[0.06] p-2.5">
                    {mission.intel.map((intel, i) => (
                      <IntelBlock key={i} intel={intel} />
                    ))}
                  </div>
                )}
              </section>
            )}

            <section key={`${mission.id}-${index}`} className="fade-in">
              <div className="ops-label mb-2 text-[var(--kbc-gold)]">
                Objective {index + 1} · {step.objective}
              </div>
              {step.kind === 'choice' && <ChoiceStep step={step} onScore={score} active />}
              {step.kind === 'order' && <OrderStep step={step} onScore={score} active />}
              {step.kind === 'spot' && <SpotStep step={step} onScore={score} active />}
            </section>
          </>
        )}

        {/* ---------------- Debrief ---------------- */}
        {phase === 'debrief' && (
          <section className="fade-in space-y-4 text-center">
            <div className="pt-4">
              <span className={`ops-stamp text-[30px] md:text-[38px] ${stars >= 1 ? 'text-emerald-300' : 'text-rose-400'}`}>
                {timedOut ? (stars >= 1 ? 'Time’s up · partial' : 'Out of time') : stars >= 1 ? 'Mission complete' : 'Mission failed'}
              </span>
            </div>
            <StarRow stars={stars} size="text-5xl" />
            <div className="font-comic text-[15px] font-bold tracking-wider text-[var(--muted)] uppercase">
              {points}/{max} points{timedOut ? '' : ` · ${clock(left)} left`}
            </div>

            <div className="ops-frame p-4 text-left">
              <div className="ops-label mb-2">Objectives</div>
              <ol className="space-y-1.5">
                {mission.steps.map((s, i) => {
                  const r = results[i] ?? 0;
                  return (
                    <li key={i} className="flex items-center justify-between gap-3 text-[13px]">
                      <span className="text-white">
                        {i + 1}. {s.objective}
                      </span>
                      <span className={`font-bold tabular ${r >= STEP_POINTS ? 'text-emerald-300' : r > 0 ? 'text-amber-300' : 'text-rose-300'}`}>
                        {r}/{STEP_POINTS}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <p className="font-type mx-auto max-w-xl text-[13.5px] leading-relaxed text-[#ece3c8]">{stars >= 2 ? mission.debrief.win : mission.debrief.lose}</p>

            <div className="ops-frame p-4">
              <div className="ops-label mb-2">Rewards</div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <DeltaChips effects={adjustEffects(game, missionEffects(game, mission.activity, stars))} />
                <span className="rounded-md bg-sky-400/12 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">+{missionXp(stars)} XP</span>
              </div>
              {mission.activity === 'network' && stars === 3 && <p className="mt-2 text-[11px] text-amber-200">Three stars: this contact may turn into an interview invite.</p>}
            </div>
          </section>
        )}
      </main>

      {/* Primary action, always reachable with a thumb */}
      <footer className="pb-safe fixed inset-x-0 bottom-0 z-10 border-t border-white/[0.07] bg-black/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          {phase === 'brief' && (
            <>
              <span className="text-[11px] text-[var(--dim)]">Costs 1 AP when you collect · leaving is free</span>
              <Btn variant="gold" onClick={() => setPhase('run')} className="shrink-0 px-5 py-3 text-sm tracking-wider whitespace-nowrap uppercase">
                Begin mission <ArrowRight className="h-4 w-4" />
              </Btn>
            </>
          )}
          {phase === 'run' && (
            <>
              <span className="text-[11px] text-[var(--dim)] tabular">
                {points}/{max} pts
              </span>
              <Btn onClick={advance} disabled={!stepDone} className="shrink-0 px-5 py-3 text-sm whitespace-nowrap">
                {stepDone ? (last ? 'Mission debrief' : 'Next objective') : 'Complete the objective'} {stepDone && <ArrowRight className="h-4 w-4" />}
              </Btn>
            </>
          )}
          {phase === 'debrief' && (
            <>
              <StarRow stars={stars} size="text-xl" />
              <Btn variant="gold" onClick={() => onCollect(stars)} className="shrink-0 px-5 py-3 text-sm tracking-wider whitespace-nowrap uppercase" autoFocus>
                Collect &amp; return <ArrowRight className="h-4 w-4" />
              </Btn>
            </>
          )}
        </div>
      </footer>
    </div>
  );
};
