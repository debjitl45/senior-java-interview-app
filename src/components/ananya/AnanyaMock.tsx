import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Bookmark, Check, ChevronDown, Lightbulb, Lock, Mic, RotateCcw, Volume2 } from 'lucide-react';
import '../../game/game.css';
import { useApp } from '../../context/AppContext';
import { getBrief } from '../../data/briefs';
import { COMPANY_KINDS, COMPANY_PREP, getCompanyPrep } from '../../data/companies';
import { getCategoryById, getQuestionById } from '../../data/questions';
import type { Expression } from '../../game/comic/Bust';
import { Panel } from '../../game/comic/Panel';
import { CAST_LOOKS } from '../../game/comic/people';
import { ConfirmDialog, type ConfirmOptions } from '../../game/ConfirmDialog';
import { getHrQuestion } from '../../game/data/hr';
import { MOCK_LEVELS, MOCK_LINES, MOCK_TOPICS, MOCK_VERDICTS, type MockLevel } from '../../game/data/play/mock';
import { getQuestion } from '../../game/data/questions';
import { LETTERS, eliminate, newSeed, sample, seeded, stableShuffle, starsForShare } from '../../game/engine';
import { Btn, useHotkeys } from '../../game/kit';
import { HrOptions, McqCard, McqVerdict, Pick, Room, RoundBar } from '../../game/screens/play/mock-parts';
import { Shell, StarRow } from '../../game/screens/play/Shell';
import type { HrChoice } from '../../game/types';
import { KeyPoints } from '../BriefAnswer';
import { DifficultyTag, Prose, celebrate } from '../ui';
import { useSpeech } from '../useSpeech';
import { FOCUS, LENGTHS, planRound, type MockLength, type Step } from './plan';
import { CLOSING, LINES } from './talk';

const topicLabel = (id: string) => MOCK_TOPICS.find((t) => t.id === id)?.label ?? id;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Her usual praise, except for what is only true of Sachin. */
const RIGHT = MOCK_LINES.right.filter((l) => !l.includes('Sachin'));

/** Where a question answered aloud has got to. */
type Beat = 'think' | 'check' | 'push' | 'shown';

interface Props {
  /** Set when the mock was opened from a company’s page. */
  company?: string;
  onLeave: () => void;
}

/**
 * A mock interview in Training: Ananya on the other side of the table, a few
 * quick-fire questions, then situations you answer aloud and follow-ups that push back.
 */
export const AnanyaMock: React.FC<Props> = ({ company: opened, onLeave }) => {
  const { state, saveInterview, toggleSaveQuestion, isSaved, markAsked } = useApp();
  const { speak, hush, enabled: voice } = useSpeech();

  const [forCompany, setForCompany] = useState(true);
  const [company, setCompany] = useState<string | undefined>(opened);
  const [focus, setFocus] = useState<string[]>([]);
  const [level, setLevel] = useState<MockLevel>('real');
  const [length, setLength] = useState<MockLength>('short');

  const [steps, setSteps] = useState<Step[] | null>(null);
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmOptions | null>(null);

  // Quick-fire
  const [selected, setSelected] = useState<number | null>(null);
  const [removed, setRemoved] = useState<number[]>([]);
  // Aloud
  const [beat, setBeat] = useState<Beat>('think');
  const [ticks, setTicks] = useState<boolean[]>([]);
  const [nudged, setNudged] = useState(false);
  const [seconds, setSeconds] = useState(0);
  // HR
  const [hrPick, setHrPick] = useState<HrChoice | null>(null);

  const [line, setLine] = useState<string>(opened ? LINES.company : LINES.lobby);
  const [face, setFace] = useState<Expression>('smile');
  const [openReview, setOpenReview] = useState<string | null>(null);
  const saved = useRef(false);

  const prep = company ? getCompanyPrep(company) : undefined;
  const step = steps?.[index];
  const total = steps?.length ?? 0;
  const answered = scores[index] !== undefined;

  const mcq = step?.kind === 'mcq' ? getQuestion(step.id) : undefined;
  const talk = step?.kind === 'talk' ? getQuestionById(step.id) : undefined;
  const brief = talk && getBrief(talk);
  const hr = step?.kind === 'hr' ? getHrQuestion(step.id) : undefined;
  const hrChoices = useMemo(() => (hr ? stableShuffle(hr.choices, hr.id) : []), [hr]);

  const share = total ? scores.reduce((a, b) => a + b, 0) / total : 0;
  const stars = starsForShare(share);

  const say = (text: string, expression: Expression) => {
    setLine(text);
    setFace(expression);
  };

  // How long an answer takes: shown, never enforced.
  useEffect(() => {
    if (!talk || beat !== 'think') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [talk, beat]);

  const open = (s: Step, first: boolean, previous?: Step) => {
    setSelected(null);
    setRemoved([]);
    setBeat('think');
    setNudged(false);
    setSeconds(0);
    if (s.kind === 'talk') {
      const q = getQuestionById(s.id)!;
      setTicks(getBrief(q).points.map(() => false));
      say(s.opener ? LINES.opener : previous?.kind === 'mcq' ? LINES.toTalk : sample(LINES.talk), 'neutral');
      speak(q.question);
    } else if (s.kind === 'mcq') {
      say(first || previous?.kind === 'talk' ? LINES.start : sample(MOCK_LINES.ask), 'neutral');
      speak(getQuestion(s.id)!.q);
    } else {
      say(LINES.hr, 'smile');
      speak(getHrQuestion(s.id)!.q);
    }
  };

  const begin = () => {
    if (forCompany ? !company : !focus.length) return say(LINES.nothing, 'frown');
    const plan = planRound({ company: forCompany ? company : undefined, focus, level, length }, state.ananyaAsked, seeded(newSeed()));
    markAsked(plan.map((s) => s.id));
    saved.current = false;
    setSteps(plan);
    setIndex(0);
    setScores([]);
    setHrPick(null);
    setDone(false);
    setOpenReview(null);
    open(plan[0], true);
  };

  const score = (points: number) => setScores([...scores, points]);

  const next = () => {
    hush();
    if (index + 1 < total) {
      setIndex(index + 1);
      open(steps![index + 1], false, step);
      return;
    }
    setDone(true);
    if (saved.current) return;
    saved.current = true;
    const about = forCompany ? prep!.name : focus.length > 2 ? 'Mixed topics' : FOCUS.filter((f) => focus.includes(f.id)).map((f) => f.label).join(' + ');
    saveInterview({ score: Math.round(share * 100), preset: `With Ananya · ${about}`, totalQuestions: total });
    if (share >= 0.7) celebrate('big');
  };

  /* ---------------- Quick-fire ---------------- */

  const lock = () => {
    if (!mcq || selected === null || answered) return;
    const right = selected === mcq.answer;
    const hinted = removed.length > 0;
    score(right ? (hinted ? 0.5 : 1) : 0);
    say(sample(right ? (hinted ? LINES.hinted : RIGHT) : MOCK_LINES.wrong), right ? 'smile' : 'disappointed');
  };

  const hint = () => {
    if (!mcq || answered || removed.length) return;
    const gone = eliminate(mcq, [], 1, Math.random);
    setRemoved(gone);
    if (selected !== null && gone.includes(selected)) setSelected(null);
    say(sample(MOCK_LINES.hint), 'smirk');
  };

  /* ---------------- Aloud ---------------- */

  const said = () => {
    hush();
    setBeat('check');
    if (seconds < 15) say(LINES.tooShort(Math.max(1, seconds)), 'frown');
    else if (seconds >= 240) say(LINES.tooLong(Math.round(seconds / 60)), 'smirk');
    else say(sample(LINES.check), 'neutral');
  };

  const nudge = () => {
    setNudged(true);
    say(sample(LINES.nudge), 'smirk');
  };

  const hits = ticks.filter((t, i) => t && !(nudged && i === 0)).length;
  const covered = ticks.length ? hits / ticks.length : 0;

  const grade = () => {
    setBeat('push');
    if (covered >= 0.7) say(sample(LINES.strong), 'smile');
    else if (covered >= 0.4) say(sample(LINES.half), 'neutral');
    else say(sample(LINES.weak), 'disappointed');
    if (talk && step?.kind === 'talk') speak(talk.followUpQuestions[step.push] ?? '');
  };

  /** The points count for most of it; the follow-up for the rest. */
  const finishTalk = (knew: boolean) => {
    if (answered) return;
    score(covered * 0.75 + (knew ? 0.25 : 0));
    say(sample(knew ? LINES.pushYes : LINES.pushNo), knew ? 'smile' : 'neutral');
  };

  /* ---------------- HR ---------------- */

  const pickHr = (c: HrChoice) => {
    if (hrPick) return;
    setHrPick(c);
    score({ best: 1, okay: 0.5, bad: 0 }[c.verdict]);
    say(c.verdict === 'best' ? `${c.reply} ${MOCK_LINES.hrBest}` : c.reply, c.verdict === 'best' ? 'smile' : c.verdict === 'okay' ? 'neutral' : 'disappointed');
  };

  useHotkeys((e) => {
    if (!steps || done || confirm) return;
    const onButton = (e.target as HTMLElement | null)?.tagName === 'BUTTON';
    if (mcq) {
      const n = 'abcd'.indexOf(e.key.toLowerCase());
      if (e.key.length === 1 && n >= 0 && !answered && !removed.includes(n)) setSelected(n);
      else if (e.key === 'Enter' && !onButton) (answered ? next : lock)();
    } else if (talk && beat === 'check') {
      const n = Number(e.key) - 1;
      if (n >= 0 && n < ticks.length) setTicks(ticks.map((t, i) => (i === n ? !t : t)));
      else if (e.key === 'Enter' && !onButton) grade();
    } else if (hr) {
      const c = hrChoices[Number(e.key) - 1];
      if (c) pickHr(c);
    }
  });

  const leave = () =>
    !steps || done
      ? onLeave()
      : setConfirm({ title: 'Walk out on Ananya?', body: 'This round won’t be scored. The questions you’ve seen will come up less often next time.', confirmLabel: 'Walk out', danger: true, onConfirm: onLeave });


  /* ---------------- Who and what ---------------- */

  if (!steps) {
    return (
      <Shell
        label="Training · Mock interview"
        title="An hour with Ananya"
        page="lobby"
        onLeave={leave}
        footer={
          <>
            <span className="text-[11px] text-[var(--dim)]">{LENGTHS[length].hint}</span>
            <Btn variant="gold" onClick={begin} className="shrink-0 px-5 py-3 text-sm">
              Take a seat <ArrowRight className="h-4 w-4" />
            </Btn>
          </>
        }
      >
        <Room alone line={line} lineKey={line} face={face} board="MOCK ROUND" />

        <div className="grid grid-cols-2 gap-2">
          <Pick on={forCompany} onClick={() => setForCompany(true)} className="py-3 !text-center">
            For a company
          </Pick>
          <Pick on={!forCompany} onClick={() => setForCompany(false)} className="py-3 !text-center">
            By topic
          </Pick>
        </div>

        {forCompany ? (
          <section className="space-y-3">
            {COMPANY_KINDS.map((kind) => (
              <div key={kind}>
                <div className="ops-label mb-2">{kind}</div>
                <div className="flex flex-wrap gap-2">
                  {COMPANY_PREP.filter((c) => c.kind === kind).map((c) => (
                    <Pick
                      key={c.id}
                      on={company === c.id}
                      onClick={() => {
                        setCompany(c.id);
                        say(LINES.company, 'smirk');
                      }}
                      className="py-2"
                    >
                      {c.name}
                    </Pick>
                  ))}
                </div>
              </div>
            ))}
            {prep && (
              <p className="ops-frame p-3.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                <strong className="text-white">{prep.name}:</strong> {prep.leans}. Based on what candidates report, not on anything official.
              </p>
            )}
          </section>
        ) : (
          <section>
            <div className="ops-label mb-2">What should I ask about? Pick one or more</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FOCUS.map((f) => {
                const on = focus.includes(f.id);
                return (
                  <Pick key={f.id} on={on} onClick={() => setFocus(on ? focus.filter((x) => x !== f.id) : [...focus, f.id])} className="flex items-center gap-2 py-2.5">
                    <span aria-hidden>{f.emoji}</span>
                    <span className="min-w-0 flex-1 leading-tight">{f.label}</span>
                    {on && <Check className="h-4 w-4 shrink-0 text-[var(--kbc-gold)]" />}
                  </Pick>
                );
              })}
            </div>
          </section>
        )}

        <section className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="ops-label mb-2">How hard?</div>
            <div className="space-y-1.5">
              {MOCK_LEVELS.map((l) => (
                <Pick
                  key={l.id}
                  on={level === l.id}
                  onClick={() => {
                    setLevel(l.id);
                    say(l.line, l.id === 'brutal' ? 'smirk' : 'smile');
                  }}
                  className="block w-full py-2"
                >
                  {l.label}
                </Pick>
              ))}
            </div>
          </div>
          <div>
            <div className="ops-label mb-2">How long?</div>
            <div className="space-y-1.5">
              {(Object.keys(LENGTHS) as MockLength[]).map((k) => (
                <Pick key={k} on={length === k} onClick={() => setLength(k)} className="block w-full py-2">
                  {LENGTHS[k].label}
                  <span className="block text-[11.5px] font-medium text-[var(--dim)]">{LENGTHS[k].hint}</span>
                </Pick>
              ))}
            </div>
          </div>
        </section>
      </Shell>
    );
  }

  /* ---------------- The verdict ---------------- */

  if (done) {
    const v = MOCK_VERDICTS[stars];
    const review = steps.map((s, i) => ({ s, r: scores[i] })).filter(({ s, r }) => s.kind !== 'hr' && r < 0.7);
    const toSave = review.filter(({ s }) => s.kind === 'talk' && !isSaved(s.id)).map(({ s }) => s.id);
    return (
      <Shell
        label="Mock interview · feedback"
        title="An hour with Ananya"
        page="done"
        onLeave={onLeave}
        footer={
          <>
            <Btn variant="ghost" onClick={() => setSteps(null)} className="px-4 py-3 text-sm">
              <RotateCcw className="h-4 w-4" /> Again
            </Btn>
            <Btn variant="gold" onClick={onLeave} className="shrink-0 px-5 py-3 text-sm">
              Thank her &amp; leave <ArrowRight className="h-4 w-4" />
            </Btn>
          </>
        }
      >
        <div className="pt-2 text-center">
          <span className={`ops-stamp text-[30px] md:text-[38px] ${v.color}`}>{v.stamp}</span>
        </div>
        <div className="comic-page">
          <Panel typing scene="pantry" opts={{ late: true }} ratio="16 / 8" actors={[{ look: CAST_LOOKS.ananya, expression: v.face, side: 'right', size: 0.95 }]} lettering={[{ kind: 'balloon', text: CLOSING[stars], from: 'right' }]} />
        </div>
        <section className="ops-frame p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="ops-label">How it went</div>
            <div className="flex items-center gap-2">
              <StarRow stars={stars} size="text-lg" />
              <span className="font-display text-lg font-bold text-white tabular">{Math.round(share * 100)}%</span>
            </div>
          </div>
          <ul className="space-y-2">
            {steps.map((s, i) => {
              const label = s.kind === 'talk' ? getQuestionById(s.id)!.title : s.kind === 'mcq' ? `Quick-fire: ${topicLabel(getQuestion(s.id)!.topic)}` : 'HR question';
              const pct = Math.round(scores[i] * 100);
              return (
                <li key={s.id} className="flex items-center gap-3 text-[13px]">
                  <span className="min-w-0 flex-1 truncate text-white">{label}</span>
                  <span className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-white/[0.08] sm:w-40">
                    <span className={`block h-full rounded-full ${pct >= 70 ? 'bg-emerald-400' : pct >= 30 ? 'bg-amber-400' : 'bg-rose-400'}`} style={{ width: `${Math.max(4, pct)}%` }} />
                  </span>
                  <span className="w-9 shrink-0 text-right text-[12px] font-bold text-[var(--muted)] tabular">{pct}%</span>
                </li>
              );
            })}
          </ul>
        </section>
        {review.length > 0 && (
          <section>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="ops-label">Ananya’s list: read these before the real one</div>
              {toSave.length > 0 && (
                <button onClick={() => toSave.forEach(toggleSaveQuestion)} className="flex shrink-0 items-center gap-1.5 text-[12px] font-bold text-amber-300 hover:text-white">
                  <Bookmark className="h-3.5 w-3.5" /> Bookmark {toSave.length === 1 ? 'it' : `all ${toSave.length}`}
                </button>
              )}
            </div>
            <ul className="space-y-2">
              {review.map(({ s }) => {
                if (s.kind === 'mcq') {
                  const m = getQuestion(s.id)!;
                  return (
                    <li key={s.id} className="ops-frame p-3.5">
                      <p className="text-[13px] font-semibold text-white">{m.q.replace(/\{co\}/g, 'the company')}</p>
                      <p className="mt-1 text-[12.5px] text-emerald-300">
                        {LETTERS[m.answer]}: {m.options[m.answer]}
                      </p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">{m.why}</p>
                    </li>
                  );
                }
                const q = getQuestionById(s.id)!;
                const isOpen = openReview === q.id;
                return (
                  <li key={s.id} className="ops-frame" data-accent={getCategoryById(q.categoryId)?.accent}>
                    <button onClick={() => setOpenReview(isOpen ? null : q.id)} aria-expanded={isOpen} className="flex w-full items-center gap-3 p-3.5 text-left">
                      <span className="min-w-0 flex-1 text-[13px] font-semibold text-white">{q.title}</span>
                      {isSaved(q.id) && <Bookmark className="h-3.5 w-3.5 shrink-0 fill-amber-300 text-amber-300" aria-label="Bookmarked" />}
                      <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--dim)] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-3.5 pb-3.5">
                        <KeyPoints question={q} compact />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </Shell>
    );
  }

  /* ---------------- The interview ---------------- */

  const label = step!.kind === 'hr' ? 'Last question · HR' : `${index + 1} of ${total} · ${step!.kind === 'mcq' ? 'Quick-fire' : 'Answer aloud'}`;
  const nextLabel = index + 1 === total ? '“So… how did I do?”' : 'Next question';

  return (
    <>
      <Shell
        label={label}
        title={forCompany ? `${prep!.name} mock with Ananya` : 'Mock interview with Ananya'}
        page={`${index}-${beat === 'think' ? 0 : 1}`}
        onLeave={leave}
        aside={
          talk && beat === 'think' ? (
            <div className="shrink-0 text-center text-[10px] leading-none font-bold text-[var(--kbc-gold)]" title="Nobody stops you. Most good answers take about two minutes.">
              <div className="text-[17px] leading-none tabular">{clock(seconds)}</div>
              <div className="mt-1">aim for 2:00</div>
            </div>
          ) : undefined
        }
        header={<RoundBar total={total} at={index} results={scores} />}
      >
        <Room alone line={line} lineKey={`${index}-${line}`} face={face} board="MOCK ROUND" />

        {mcq && (
          <>
            <McqCard q={mcq} topic={topicLabel(mcq.topic)} selected={selected} removed={removed} choice={answered ? (selected ?? undefined) : undefined} onSelect={setSelected} />
            {!answered ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Btn variant="ghost" onClick={hint} disabled={removed.length > 0} className="px-4 py-2.5 text-xs">
                  <Lightbulb className="h-3.5 w-3.5" /> {removed.length ? 'Hint used · half a point' : 'Ask her for a hint'}
                </Btn>
                <Btn variant="gold" onClick={lock} disabled={selected === null} className="px-5 py-2.5 text-xs">
                  <Lock className="h-3.5 w-3.5" /> {selected === null ? 'Pick an answer' : `Final answer: ${LETTERS[selected]}`}
                </Btn>
              </div>
            ) : (
              <McqVerdict q={mcq} right={selected === mcq.answer}>
                <Btn onClick={next} className="mt-3 w-full">
                  {nextLabel} <ArrowRight className="h-4 w-4" />
                </Btn>
              </McqVerdict>
            )}
          </>
        )}

        {talk && brief && step?.kind === 'talk' && (
          <div data-accent={getCategoryById(talk.categoryId)?.accent} className="space-y-4">
            <section className="ops-frame space-y-3 p-4 md:p-5">
              <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold text-[var(--muted)]">
                <span>
                  <span aria-hidden>{getCategoryById(talk.categoryId)?.emoji}</span> {getCategoryById(talk.categoryId)?.shortName}
                </span>
                <DifficultyTag difficulty={talk.difficulty} />
                {voice && beat === 'think' && (
                  <button onClick={() => speak(talk.question)} className="ml-auto p-1.5 text-[var(--dim)] hover:text-white" aria-label="Read the question aloud" title="Read the question aloud">
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              {beat === 'think' && <p className="border-l-2 border-white/10 pl-3 text-[13px] leading-relaxed text-[var(--muted)]"><Prose>{talk.scenario}</Prose></p>}
              <p className="text-[16px] leading-relaxed font-semibold text-white md:text-lg">
                <Prose>{talk.question}</Prose>
              </p>
              {nudged && beat === 'think' && (
                <p className="border-l-2 border-[var(--kbc-gold)] bg-[var(--kbc-gold)]/10 py-2 pr-3 pl-3 text-[13px] leading-relaxed text-white">
                  <Prose>{brief.points[0]}</Prose>
                </p>
              )}
            </section>

            {beat === 'think' && (
              <>
                <p className="flex items-start gap-2 text-[12px] leading-relaxed text-[var(--dim)]">
                  <Mic className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--kbc-gold)]" />
                  Say the whole answer out loud, as if she can hear you. Nothing is recorded.
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Btn variant="ghost" onClick={nudge} disabled={nudged} className="px-4 py-2.5 text-xs">
                    <Lightbulb className="h-3.5 w-3.5" /> {nudged ? 'That point is hers now' : 'Give me a nudge'}
                  </Btn>
                  <Btn variant="gold" onClick={said} className="px-5 py-2.5 text-xs">
                    I’ve said my answer <ArrowRight className="h-3.5 w-3.5" />
                  </Btn>
                </div>
              </>
            )}

            {beat !== 'think' && (
              <section>
                <div className="ops-label mb-2">{beat === 'check' ? 'What I was listening for. Tick what you said' : `You covered ${hits} of ${ticks.length}`}</div>
                <ul className="space-y-2">
                  {brief.points.map((p, i) => {
                    const hers = nudged && i === 0;
                    const on = ticks[i] && !hers;
                    return (
                      <li key={i}>
                        <button
                          role="checkbox"
                          aria-checked={on}
                          disabled={beat !== 'check' || hers}
                          onClick={() => setTicks(ticks.map((t, k) => (k === i ? !t : t)))}
                          className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left ${on ? 'border-emerald-400/50 bg-emerald-400/10' : 'border-white/10 bg-white/[0.03]'} ${beat !== 'check' && !on ? 'opacity-70' : ''}`}
                        >
                          <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border ${on ? 'border-emerald-400 bg-emerald-400 text-black' : 'border-white/25'}`}>{on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}</span>
                          <span className="text-[13.5px] leading-relaxed text-white/90">
                            <Prose>{p}</Prose>
                            {hers && <span className="text-[var(--kbc-gold)]"> (her nudge)</span>}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {beat === 'check' && (
                  <Btn variant="gold" onClick={grade} className="mt-3 w-full py-3">
                    {hits ? `That’s what I said: ${hits} of ${ticks.length}` : 'I said none of that'} <ArrowRight className="h-4 w-4" />
                  </Btn>
                )}
              </section>
            )}

            {(beat === 'push' || beat === 'shown') && (
              <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="ops-frame space-y-3 p-4">
                <p className="font-comic text-[19px] leading-tight font-bold text-[#f3d36b]">“<Prose>{talk.followUpQuestions[step.push] ?? ''}</Prose>”</p>
                {beat === 'push' ? (
                  <Btn variant="ghost" onClick={() => setBeat('shown')} className="w-full py-2.5 text-xs">
                    I’ve answered. Show me
                  </Btn>
                ) : (
                  <>
                    <p className="text-[13.5px] leading-relaxed text-[var(--text)]">
                      <Prose>{brief.followUps[step.push] ?? ''}</Prose>
                    </p>
                    {!answered ? (
                      <div className="grid grid-cols-2 gap-2">
                        <Btn variant="ghost" onClick={() => finishTalk(false)} className="py-2.5 text-xs">
                          I didn’t have that
                        </Btn>
                        <Btn variant="gold" onClick={() => finishTalk(true)} className="py-2.5 text-xs">
                          I had it
                        </Btn>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Btn variant="ghost" onClick={() => toggleSaveQuestion(talk.id)} className="shrink-0 px-4 py-2.5 text-xs" aria-pressed={isSaved(talk.id)}>
                          <Bookmark className={`h-3.5 w-3.5 ${isSaved(talk.id) ? 'fill-amber-300 text-amber-300' : ''}`} /> {isSaved(talk.id) ? 'Saved' : 'Bookmark'}
                        </Btn>
                        <Btn onClick={next} className="flex-1 py-2.5">
                          {nextLabel} <ArrowRight className="h-4 w-4" />
                        </Btn>
                      </div>
                    )}
                  </>
                )}
              </motion.section>
            )}
          </div>
        )}

        {hr && (
          <>
            <HrOptions q={hr.q} choices={hrChoices} pick={hrPick} onPick={pickHr} />
            {hrPick && (
              <Btn variant="gold" onClick={next} className="w-full py-3" autoFocus>
                {nextLabel} <ArrowRight className="h-4 w-4" />
              </Btn>
            )}
          </>
        )}
      </Shell>
      <ConfirmDialog state={confirm} onClose={() => setConfirm(null)} />
    </>
  );
};
