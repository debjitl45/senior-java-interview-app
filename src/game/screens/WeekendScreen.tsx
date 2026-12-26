import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarCheck, Lock } from 'lucide-react';
import type { GameState, Scenario, StatEffects, StatKey } from '../types';
import { getScenario, CATEGORY_META } from '../data/scenarios';
import { getCompany } from '../data/companies';
import { STATS, STAT_ORDER } from '../data/cast';
import { DECISION_SECONDS, HARD_DECISION_SECONDS, SEASON_WEEKS, canAfford, castScenario, checkEnding, decisionThisWeek, formatMoney, meetsGate, monthOf, partnerName, priceOf, romanceActive, stableShuffle } from '../engine';
import { VERDICT_META, TONE_COLOR, quoted } from '../ui-meta';
import { Btn, DeltaChips, StatGrid, TimerBar, useCountdown, useHotkeys } from '../kit';
import type { GameActions } from '../useGame';
import { Tappable } from '../../components/ui';
import { ComicStrip } from '../comic/Panel';
import { chapterTitle } from '../comic/direction';
import { debriefStrip, scenarioStrip } from '../comic/stories';

interface Props {
  game: GameState;
  actions: GameActions;
}

const DECISION_XP = { best: 30, okay: 15, bad: 5, timeout: 0 } as const;

/** Telltale-style "X will remember that" for the biggest swing of a decision. */
const rememberLine = (effects: StatEffects, her: string): string | null => {
  const [top] = (Object.keys(effects) as StatKey[])
    .filter((k) => k !== 'money' && effects[k])
    .sort((a, b) => Math.abs(effects[b] ?? 0) - Math.abs(effects[a] ?? 0));
  return top && Math.abs(effects[top] ?? 0) >= 5 ? `${top === 'romance' ? her : STATS[top].who} will remember that.` : null;
};

const statKeys = (game: GameState, effects?: StatEffects): StatKey[] =>
  STAT_ORDER.filter((k) => k !== 'romance' || romanceActive(game) || !!effects?.romance);

const SkipButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <div className="text-right">
    <Tappable onClick={onClick} className="font-comic rounded-lg px-3 py-1.5 text-[13px] font-semibold tracking-wider text-[#ece3c8]/70 uppercase hover:text-[#ece3c8]">
      Skip ▸▸
    </Tappable>
  </div>
);

/* ------------------------------------------------------------------ *
 * Debrief — what happened, what it cost, what to do in real life
 * ------------------------------------------------------------------ */

const Debrief: React.FC<Props & { scenario: Scenario }> = ({ game, actions, scenario }) => {
  const entry = decisionThisWeek(game, scenario.id)!;
  const chapter = game.history.decisions.indexOf(entry) + 1;
  const choice = scenario.choices.find((c) => c.id === entry.choiceId) ?? null;
  const best = scenario.choices.find((c) => c.verdict === 'best' && !c.requires) ?? scenario.choices.find((c) => c.verdict === 'best');
  const verdict = VERDICT_META[entry.verdict];
  const lesson = choice ? choice.lesson : scenario.timeout.lesson;
  const her = partnerName(game);
  const wed = choice?.setFlags?.includes('married');
  const ring = choice?.setFlags?.includes('engaged');
  const off = choice?.clearFlags?.includes('engaged');
  const remember = wed ? `Sachin and ${her} are getting married.` : ring ? `Sachin and ${her} are engaged.` : off ? 'The wedding is off.' : rememberLine(entry.effects, her);
  const items = useMemo(() => debriefStrip(scenario, entry), [scenario, entry]);
  const [skip, setSkip] = useState(false);
  const [told, setTold] = useState(false);

  useHotkeys((e) => {
    if (e.key !== 'Enter' || (e.target as HTMLElement | null)?.tagName === 'BUTTON') return;
    if (told) actions.finishScenario();
    else setSkip(true);
  });

  return (
    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-type text-[12px] text-[#ece3c8]/70">
          Chapter {chapter} · {chapterTitle(scenario.codename)} — aftermath
        </div>
        <span
          className="rounded-full px-2.5 py-1 text-[11px] font-bold"
          style={{ color: verdict.color, background: `${verdict.color}1a`, border: `1px solid ${verdict.color}55` }}
        >
          {verdict.emoji} {verdict.label}
          {choice && <span style={{ color: TONE_COLOR[choice.tone] }}> · {choice.tone}</span>}
        </span>
      </div>

      <ComicStrip items={items} skip={skip} onDone={() => setTold(true)} />
      {!told && <SkipButton onClick={() => setSkip(true)} />}

      {told && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {remember && <div className="caption caption-dark !max-w-none text-center text-[13px]">◆ {remember}</div>}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="card p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="eyebrow">What it did to Sachin</div>
                <span className="rounded-md bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">+{DECISION_XP[entry.verdict]} XP</span>
              </div>
              <StatGrid stats={game.stats} keys={statKeys(game, entry.effects)} deltas={entry.effects} />
              {entry.effects.money ? <DeltaChips effects={{ money: entry.effects.money }} className="mt-3" /> : null}
            </div>
            <div className="card card-accent p-4" data-accent="emerald">
              <div className="eyebrow" style={{ color: 'var(--a)' }}>
                Real-world takeaway
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text)]">{lesson}</p>
              {entry.verdict !== 'best' && best && (
                <div className="mt-3 rounded-xl border border-white/[0.08] bg-black/25 p-3">
                  <div className="text-[10.5px] font-bold tracking-wide text-emerald-300 uppercase">The right call</div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">{quoted(best.text)}</p>
                </div>
              )}
            </div>
          </div>

          <Btn onClick={actions.finishScenario} className="w-full py-4">
            <CalendarCheck className="h-4 w-4" /> {wed ? 'Go to the wedding \u{1F492}' : ring ? 'Tell everybody \u{1F48D}' : off ? 'Go home' : `Wrap up week ${game.week}`}
          </Btn>
        </motion.div>
      )}
    </motion.section>
  );
};

/* ------------------------------------------------------------------ *
 * The scene, then the decision
 * ------------------------------------------------------------------ */

const Mission: React.FC<Props & { scenario: Scenario }> = ({ game, actions, scenario }) => {
  const [skip, setSkip] = useState(false);
  const [ready, setReady] = useState(false);
  const chapter = game.history.decisions.length + 1;
  const items = useMemo(() => scenarioStrip(scenario, chapter, game.week), [scenario, chapter, game.week]);
  const cat = CATEGORY_META[scenario.category];
  // The data lists the best answer first, so deal them out in an order that stays put for this week.
  const choices = useMemo(() => stableShuffle(scenario.choices, `${scenario.id}:${game.week}:${game.background}`), [scenario, game.week, game.background]);
  const seconds = scenario.hard ? HARD_DECISION_SECONDS : DECISION_SECONDS;

  const choose = (choiceId: string | null) => actions.decide(scenario.id, choiceId);

  const left = useCountdown(seconds, ready, scenario.id, () => choose(null));

  useHotkeys((e) => {
    if (!ready) {
      if (e.key === 'Enter' && (e.target as HTMLElement | null)?.tagName !== 'BUTTON') setSkip(true);
      return;
    }
    const c = choices[['1', '2', '3', '4', '5'].indexOf(e.key)];
    if (c && meetsGate(game, c.requires)) choose(c.id);
  });

  return (
    <div className="space-y-4">
      <div className="font-type flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[#ece3c8]/60">
        <span>
          {cat.emoji} {cat.label}
        </span>
        {scenario.peak ? (
          <span className="text-amber-200">
            {STATS[scenario.peak].emoji} {STATS[scenario.peak].label} hit 100. Somebody noticed.
          </span>
        ) : (
          scenario.hard && <span className="text-rose-200">No clean answer</span>
        )}
      </div>
      <ComicStrip items={items} skip={skip} onDone={() => setReady(true)} />
      {!ready && <SkipButton onClick={() => setSkip(true)} />}

      {ready && (
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="comic-page p-3 md:p-4" style={{ background: '#0b0a09' }}>
          <div className="flex items-center justify-between gap-3">
            <div className="font-comic text-[15px] font-bold tracking-[0.12em] text-[#ece3c8] uppercase">What does Sachin do?</div>
            <div className={`font-comic text-[16px] font-bold tabular ${left <= 8 ? 'text-rose-300' : 'text-[#ece3c8]/70'}`}>{left}s</div>
          </div>
          <div className="mt-2">
            <TimerBar left={left} total={seconds} />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2">
            {choices.map((c, i) => {
              const unlocked = meetsGate(game, c.requires);
              const gate = c.requires;
              // Too expensive stays tappable: the engine turns it down with a joke, and the clock keeps running.
              const broke = !canAfford(game, c.cost);
              return (
                <Tappable
                  key={c.id}
                  onClick={() => unlocked && choose(c.id)}
                  disabled={!unlocked}
                  className={`flex w-full items-start gap-3 border-l-2 p-3 text-left transition-colors ${
                    unlocked
                      ? gate
                        ? 'border-violet-300/70 bg-violet-400/[0.07] hover:bg-violet-400/[0.13]'
                        : 'border-[#ece3c8]/40 bg-white/[0.03] hover:border-[#ece3c8] hover:bg-[#ece3c8]/[0.06]'
                      : 'cursor-not-allowed border-white/10 bg-white/[0.015] opacity-55'
                  }`}
                >
                  <span className="font-comic grid h-6 w-6 shrink-0 place-items-center border border-[#ece3c8]/40 text-[13px] font-bold text-[#ece3c8]">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="font-comic flex flex-wrap items-center gap-x-2 text-[12px] font-bold tracking-[0.16em] uppercase empty:hidden">
                      {gate && (
                        <span className={`flex items-center gap-1 tracking-wider ${unlocked ? 'text-violet-200' : 'text-[var(--dim)]'}`}>
                          {unlocked ? '✨' : <Lock className="h-3 w-3" />} {STATS[gate.stat].emoji} {STATS[gate.stat].short} {gate.min}
                          {!unlocked && <span className="tracking-normal normal-case"> · you have {game.stats[gate.stat]}</span>}
                        </span>
                      )}
                      {!!c.cost && (
                        <span className={`tracking-wider normal-case ${broke ? 'text-rose-300' : 'text-emerald-300'}`}>
                          💸 {formatMoney(priceOf(game, c.cost))}
                          {broke && <span className="tracking-normal"> · you have {formatMoney(game.stats.money)}</span>}
                        </span>
                      )}
                    </span>
                    <span className={`block pt-0.5 text-[13px] leading-relaxed ${unlocked && !broke ? 'text-[#e9e3d4]' : 'text-[var(--dim)]'}`}>{c.text}</span>
                  </span>
                </Tappable>
              );
            })}
          </div>
          <p className="font-type mt-3 text-[11px] text-[#ece3c8]/50">If the clock runs out, Sachin freezes — and silence is an answer too. Keys 1–{choices.length}.</p>
        </motion.section>
      )}

      <div className="card p-4">
        <div className="eyebrow mb-3">Sachin right now</div>
        <StatGrid stats={game.stats} keys={statKeys(game)} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ *
 * Weekly recap
 * ------------------------------------------------------------------ */

const Recap: React.FC<Props> = ({ game, actions }) => {
  const recap = game.weekend!.recap!;
  const ending = checkEnding(game);
  const interviews = game.history.interviews.filter((i) => i.week === recap.week);
  const decisions = game.history.decisions.filter((d) => d.week === recap.week);
  const levelUp = game.perkChoices.length > 0;

  useHotkeys((e) => {
    if (e.key === 'Enter' && (e.target as HTMLElement | null)?.tagName !== 'BUTTON') actions.finishRecap();
  });

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <section className="card card-accent relative overflow-hidden p-5 md:p-6" data-accent="violet">
        <div className="pointer-events-none absolute -top-24 -right-12 h-56 w-56 rounded-full bg-[var(--a-glow)] blur-3xl" />
        <div className="relative">
          <div className="eyebrow">Weekend · {monthOf(recap.week)}</div>
          <h2 className="font-display text-3xl font-black text-white">Week {recap.week} wrapped</h2>
          <p className="mt-1 text-[12.5px] text-[var(--muted)]">
            Sachin finally shuts the laptop. {recap.week >= SEASON_WEEKS ? 'That was the final week of the season.' : `${SEASON_WEEKS - recap.week} week${SEASON_WEEKS - recap.week === 1 ? '' : 's'} left in the season.`}
          </p>
        </div>
      </section>

      {(interviews.length > 0 || decisions.length > 0) && (
        <section className="card p-4">
          <div className="eyebrow mb-2">This week</div>
          <ul className="space-y-1.5 text-[12.5px]">
            {interviews.map((r, i) => (
              <li key={`i${i}`} className="text-[var(--text)]">
                {'\u{1F454}'} Interviewed at <strong className="text-white">{getCompany(r.company).name}</strong> — {r.correct}/10, impression {r.impression}
              </li>
            ))}
            {decisions.map((d) => {
              const s = getScenario(d.scenarioId);
              const v = VERDICT_META[d.verdict];
              return (
                <li key={d.scenarioId} className="text-[var(--text)]">
                  {v.emoji} <span className="font-mono text-[11.5px] text-amber-200">{s?.codename.replace('OPERATION: ', '')}</span> —{' '}
                  <span style={{ color: v.color }}>{v.label.toLowerCase()}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="card p-4">
        <div className="eyebrow mb-2">The inbox and the weekend</div>
        {recap.lines.length ? (
          <ul className="space-y-2">
            {recap.lines.map((l, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 * i }}
                className={`flex gap-2.5 rounded-xl border p-2.5 text-[12.5px] ${
                  l.tone === 'good'
                    ? 'border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-50'
                    : l.tone === 'bad'
                      ? 'border-rose-400/20 bg-rose-400/[0.06] text-rose-50'
                      : 'border-white/[0.07] bg-white/[0.03] text-[var(--text)]'
                }`}
              >
                <span aria-hidden>{l.emoji}</span>
                <span>{l.text}</span>
              </motion.li>
            ))}
          </ul>
        ) : (
          <p className="text-[12px] text-[var(--muted)]">A quiet week. Sometimes that’s the best kind.</p>
        )}
        {Object.keys(recap.deltas).length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[var(--dim)]">
            Weekend effects: <DeltaChips effects={recap.deltas} />
          </div>
        )}
      </section>

      <section className="card p-4">
        <div className="eyebrow mb-3">{ending ? 'Sachin right now' : `Sachin going into week ${game.week}`}</div>
        <StatGrid stats={game.stats} keys={statKeys(game)} />
      </section>

      {levelUp && !ending && (
        <p className="text-center text-[12.5px] font-bold text-amber-200">{'\u{2B06}\u{FE0F}'} Level up! Pick a new perk when the week starts.</p>
      )}

      <Btn onClick={actions.finishRecap} className="w-full py-4" variant={ending ? 'gold' : 'primary'}>
        {ending ? (
          <>Something big is happening... <ArrowRight className="h-4 w-4" /></>
        ) : (
          <>
            Start week {game.week} <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Btn>
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */

export const WeekendScreen: React.FC<Props> = ({ game, actions }) => {
  const w = game.weekend;
  const scenarioId = w?.scenarioId ?? null;
  const partner = game.dating?.partner ?? null;
  // Scenes with a match get her name and face. Memoised: a new object would restart the comic strip.
  const scenario = useMemo(() => {
    const s = scenarioId ? getScenario(scenarioId) : undefined;
    return s && castScenario(s, partner);
  }, [scenarioId, partner]);
  const decided = !!scenario && !!decisionThisWeek(game, scenario.id);

  let body: React.ReactNode;
  if (w?.recap) body = <Recap game={game} actions={actions} />;
  else if (scenario && decided) body = <Debrief key={`${scenario.id}-debrief`} game={game} actions={actions} scenario={scenario} />;
  else if (scenario) body = <Mission key={scenario.id} game={game} actions={actions} scenario={scenario} />;
  else
    body = (
      <div className="card p-6 text-center">
        <p className="text-[13px] text-[var(--muted)]">A quiet day at the office. Nothing to report.</p>
        {/* Without a weekend record there is nothing to advance, so go straight back to the hub. */}
        <Btn onClick={w ? actions.finishScenario : actions.finishRecap} className="mx-auto mt-4">
          <CalendarCheck className="h-4 w-4" /> Wrap up the week
        </Btn>
      </div>
    );

  return <div className="mx-auto max-w-4xl p-4 pb-10 md:p-7">{body}</div>;
};
