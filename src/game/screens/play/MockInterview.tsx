import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Lightbulb, Lock } from 'lucide-react';
import type { HrChoice, Topic } from '../../types';
import { getCompany } from '../../data/companies';
import { getHrQuestion } from '../../data/hr';
import { MOCK_LENGTHS, MOCK_LEVELS, MOCK_LINES, MOCK_THOUGHTS, MOCK_TOPICS, MOCK_VERDICTS, type MockLevel } from '../../data/play/mock';
import { getQuestion } from '../../data/questions';
import { LETTERS, TIERS, eliminate, meetsGate, mockSize, newSeed, openInvites, pickMock, pickMockHr, sample, seeded, stableShuffle, starsForShare } from '../../engine';
import { Btn, CompanyMark, useHotkeys } from '../../kit';
import type { Expression } from '../../comic/Bust';
import { Panel } from '../../comic/Panel';
import { CAST_LOOKS, SACHIN_LOOK } from '../../comic/people';
import type { ConfirmOptions } from '../hub/InboxTab';
import { MonologueBar } from '../interview/room';
import { Rewards, Shell, StarRow, type PlayProps } from './Shell';

interface Answer {
  id: string;
  choice: number;
  right: boolean;
  hinted: boolean;
}

const labelOf = (t: Topic): string => MOCK_TOPICS.find((x) => x.id === t)?.label ?? t;

/** Ananya across the table, like an interviewer, only with better chai. */
const Room: React.FC<{ line: string; lineKey: string; face: Expression; board: string }> = ({ line, lineKey, face, board }) => (
  <div className="comic-page">
    <Panel
      key={lineKey}
      typing
      scene="conference"
      opts={{ seed: 'mock', label: board }}
      ratio="16 / 8"
      actors={[
        { look: CAST_LOOKS.ananya, expression: face, side: 'right', size: 0.95 },
        { look: SACHIN_LOOK, side: 'left', back: true, size: 0.74 },
      ]}
      lettering={[{ kind: 'balloon', text: line, from: 'right' }]}
    />
  </div>
);

/** A mock interview: the player picks the topics, Ananya picks the questions, and nobody starts a clock. */
export const MockInterview: React.FC<PlayProps & { askConfirm: (o: ConfirmOptions) => void }> = ({ opp, game, onCollect, onLeave, askConfirm }) => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [level, setLevel] = useState<MockLevel>('real');
  const [length, setLength] = useState<number>(MOCK_LENGTHS[0]);
  const [round, setRound] = useState<{ ids: string[]; hr: string } | null>(null);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [removed, setRemoved] = useState<number[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [hrPick, setHrPick] = useState<HrChoice | null>(null);
  const [done, setDone] = useState(false);
  const [line, setLine] = useState<string>(MOCK_LINES.lobby);
  const [face, setFace] = useState<Expression>('smile');
  const [thought, setThought] = useState<string>(MOCK_THOUGHTS.ask[0]);

  // Companies with an open invite: the best reason to practise, and what they ask is known.
  const invites = useMemo(() => [...new Set(openInvites(game).map((m) => m.company!))].map(getCompany), [game]);
  const count = round?.ids.length ?? 0;
  const onHr = !!round && index >= count;
  const q = round && !onHr ? getQuestion(round.ids[index]) : undefined;
  const hr = round && onHr ? getHrQuestion(round.hr) : undefined;
  const hrChoices = useMemo(() => (hr ? stableShuffle(hr.choices, `${hr.id}:mock:${game.week}`) : []), [hr, game.week]);
  const answer = answers[index];

  const points = answers.reduce((n, a) => n + (a.right ? (a.hinted ? 0.5 : 1) : 0), 0) + (hrPick ? { best: 1, okay: 0.5, bad: 0 }[hrPick.verdict] : 0);
  const stars = starsForShare(count ? points / (count + 1) : 0);

  const available = mockSize(topics);
  const toggle = (t: Topic) => setTopics((ts) => (ts.includes(t) ? ts.filter((x) => x !== t) : [...ts, t]));
  const prepFor = (wanted: Partial<Record<Topic, number>>) =>
    setTopics(
      MOCK_TOPICS.filter((t) => wanted[t.id])
        .sort((a, b) => wanted[b.id]! - wanted[a.id]!)
        .slice(0, 3)
        .map((t) => t.id),
    );

  const say = (text: string, expression: Expression) => {
    setLine(text);
    setFace(expression);
  };

  const begin = () => {
    if (!topics.length) return say(MOCK_LINES.nothing, 'frown');
    const rng = seeded(newSeed());
    setRound({ ids: pickMock(game, topics, level, length, rng), hr: pickMockHr(game, rng) });
    say(MOCK_LINES.start, 'neutral');
  };

  const lock = () => {
    if (!q || selected === null || answer) return;
    const right = selected === q.answer;
    const hinted = removed.length > 0;
    setAnswers([...answers, { id: q.id, choice: selected, right, hinted }]);
    say(sample(right ? (hinted ? MOCK_LINES.hinted : MOCK_LINES.right) : MOCK_LINES.wrong), right ? 'smile' : 'disappointed');
    setThought(sample(right ? MOCK_THOUGHTS.right : MOCK_THOUGHTS.wrong));
  };

  const hint = () => {
    if (!q || answer || removed.length) return;
    const gone = eliminate(q, [], 1, Math.random);
    setRemoved(gone);
    if (selected !== null && gone.includes(selected)) setSelected(null);
    say(sample(MOCK_LINES.hint), 'smirk');
  };

  const next = () => {
    if (!answer) return;
    setSelected(null);
    setRemoved([]);
    setIndex(index + 1);
    setThought(sample(MOCK_THOUGHTS.ask));
    if (index + 1 >= count) say(MOCK_LINES.hr, 'smile');
    // Now and then she becomes somebody worse.
    else if (index % 2 === 1) say(sample(MOCK_LINES.acts), 'frown');
    else say(sample(MOCK_LINES.ask), 'neutral');
  };

  const pickHrAnswer = (c: HrChoice) => {
    if (hrPick || !meetsGate(game, c.requires)) return;
    setHrPick(c);
    say(c.verdict === 'best' ? `${c.reply} ${MOCK_LINES.hrBest}` : c.reply, c.verdict === 'best' ? 'smile' : c.verdict === 'okay' ? 'neutral' : 'disappointed');
  };

  useHotkeys((e) => {
    if (!round || done) return;
    if (onHr) {
      const c = hrChoices[Number(e.key) - 1];
      if (c) pickHrAnswer(c);
      return;
    }
    const n = 'abcd'.indexOf(e.key.toLowerCase());
    if (n >= 0 && e.key.length === 1 && !answer && !removed.includes(n)) setSelected(n);
    else if (e.key === 'Enter' && (e.target as HTMLElement | null)?.tagName !== 'BUTTON') {
      if (answer) next();
      else lock();
    }
  });

  const leave = () =>
    !round || done
      ? onLeave()
      : askConfirm({ title: 'Walk out on Ananya?', body: 'You keep your action point, but earn nothing. She’ll remember the look on your face, though.', confirmLabel: 'Walk out', danger: true, onConfirm: onLeave });

  /* ---------------- Picking the topics ---------------- */

  if (!round) {
    return (
      <Shell
        label="Mock interview · no clock"
        title="An hour with Ananya"
        page="lobby"
        onLeave={leave}
        footer={
          <>
            <span className="text-[11px] text-[var(--dim)]">Costs 1 AP when you finish · leaving is free</span>
            <Btn variant="gold" onClick={begin} className="shrink-0 px-5 py-3 text-sm">
              Take a seat <ArrowRight className="h-4 w-4" />
            </Btn>
          </>
        }
      >
        <Room line={line} lineKey={line} face={face} board="MOCK ROUND" />
        {invites.length > 0 && (
          <section>
            <div className="ops-label mb-2">Interview coming up? She knows what they ask</div>
            <div className="flex flex-wrap gap-2">
              {invites.map((c) => (
                <button key={c.id} onClick={() => prepFor(c.topics)} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] py-1.5 pr-3 pl-1.5 text-[12.5px] font-bold text-white hover:border-[var(--kbc-gold)]/60">
                  <CompanyMark id={c.id} size={26} /> Prepare for {c.name}
                </button>
              ))}
            </div>
          </section>
        )}
        <section>
          <div className="ops-label mb-2">What should she ask about? Pick one or more</div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {MOCK_TOPICS.map((t) => {
              const on = topics.includes(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => toggle(t.id)}
                  aria-pressed={on}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-[13px] font-bold ${on ? 'border-[var(--kbc-gold)] bg-[var(--kbc-gold)]/15 text-white' : 'border-white/10 bg-white/[0.03] text-[var(--muted)] hover:text-white'}`}
                >
                  <span aria-hidden>{t.emoji}</span>
                  <span className="min-w-0 flex-1 leading-tight">{t.label}</span>
                  {on && <Check className="h-4 w-4 shrink-0 text-[var(--kbc-gold)]" />}
                </button>
              );
            })}
          </div>
        </section>
        <section className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="ops-label mb-2">How hard?</div>
            <div className="space-y-1.5">
              {MOCK_LEVELS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    setLevel(l.id);
                    say(l.line, l.id === 'brutal' ? 'smirk' : 'smile');
                  }}
                  aria-pressed={level === l.id}
                  className={`block w-full rounded-lg border px-3 py-2 text-left text-[13px] font-bold ${level === l.id ? 'border-[var(--kbc-gold)] bg-[var(--kbc-gold)]/15 text-white' : 'border-white/10 bg-white/[0.03] text-[var(--muted)] hover:text-white'}`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="ops-label mb-2">How long?</div>
            <div className="space-y-1.5">
              {MOCK_LENGTHS.map((n) => (
                <button
                  key={n}
                  onClick={() => setLength(n)}
                  aria-pressed={length === n}
                  className={`block w-full rounded-lg border px-3 py-2 text-left text-[13px] font-bold ${length === n ? 'border-[var(--kbc-gold)] bg-[var(--kbc-gold)]/15 text-white' : 'border-white/10 bg-white/[0.03] text-[var(--muted)] hover:text-white'}`}
                >
                  {n} questions + HR <span className="font-medium text-[var(--dim)]">· {n === 10 ? 'the full loop' : 'one round'}</span>
                </button>
              ))}
              {topics.length > 0 && available < length && <p className="text-[12px] text-amber-200">She only has {available} on this. Add a topic for all {length}.</p>}
            </div>
          </div>
        </section>
        <Rewards opp={opp} game={game} />
      </Shell>
    );
  }

  /* ---------------- The verdict ---------------- */

  if (done) {
    const v = MOCK_VERDICTS[stars];
    const missed = answers.filter((a) => !a.right);
    const asked = [...new Set(round.ids.map((id) => getQuestion(id)!.topic))];
    return (
      <Shell
        label="Mock interview · feedback"
        title="An hour with Ananya"
        page="done"
        onLeave={() => onCollect(stars, [...round.ids, round.hr])}
        footer={
          <>
            <StarRow stars={stars} size="text-xl" />
            <Btn variant="gold" onClick={() => onCollect(stars, [...round.ids, round.hr])} className="shrink-0 px-5 py-3 text-sm" autoFocus>
              Thank her &amp; leave <ArrowRight className="h-4 w-4" />
            </Btn>
          </>
        }
      >
        <div className="pt-2 text-center">
          <span className={`ops-stamp text-[30px] md:text-[38px] ${v.color}`}>{v.stamp}</span>
        </div>
        <div className="comic-page">
          <Panel typing scene="pantry" opts={{ late: true }} ratio="16 / 8" actors={[{ look: CAST_LOOKS.ananya, expression: v.face, side: 'right', size: 0.95 }]} lettering={[{ kind: 'balloon', text: v.line, from: 'right' }]} />
        </div>
        <Rewards opp={opp} game={game} stars={stars} extra={stars >= 1 ? 'Your next interview gets an extra Clarify lifeline.' : undefined} />
        <section className="ops-frame p-4">
          <div className="ops-label mb-2">
            By topic · {points} of {count + 1} points
          </div>
          <ul className="space-y-1.5">
            {asked.map((t) => {
              const mine = answers.filter((a) => getQuestion(a.id)!.topic === t);
              const right = mine.filter((a) => a.right).length;
              return (
                <li key={t} className="flex items-center gap-3 text-[13px]">
                  <span className="w-36 shrink-0 text-white">{labelOf(t)}</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                    <span className={`block h-full rounded-full ${right === mine.length ? 'bg-emerald-400' : right ? 'bg-amber-400' : 'bg-rose-400'}`} style={{ width: `${Math.max(4, (right / mine.length) * 100)}%` }} />
                  </span>
                  <span className="text-[12px] font-bold text-[var(--muted)] tabular">
                    {right}/{mine.length}
                  </span>
                </li>
              );
            })}
            {hrPick && (
              <li className="flex items-center justify-between gap-3 text-[13px]">
                <span className="text-white">HR question</span>
                <span className={`text-[12px] font-bold ${{ best: 'text-emerald-300', okay: 'text-amber-300', bad: 'text-rose-300' }[hrPick.verdict]}`}>{{ best: 'Great answer', okay: 'Safe answer', bad: 'Red flag' }[hrPick.verdict]}</span>
              </li>
            )}
          </ul>
        </section>
        {missed.length > 0 && (
          <section>
            <div className="ops-label mb-2">Ananya’s list: read these before the real one</div>
            <ul className="space-y-2">
              {missed.map((a) => {
                const m = getQuestion(a.id)!;
                return (
                  <li key={a.id} className="ops-frame p-3.5">
                    <p className="text-[13px] font-semibold text-white">{m.q}</p>
                    <p className="mt-1 text-[12.5px] text-emerald-300">
                      {LETTERS[m.answer]}: {m.options[m.answer]}
                    </p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">{m.why}</p>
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

  const board = topics.length > 2 ? 'MOCK ROUND' : topics.map(labelOf).join(' + ').toUpperCase();
  const sachin: Expression = onHr ? (hrPick?.verdict === 'bad' ? 'worried' : hrPick ? 'smile' : 'neutral') : answer ? (answer.right ? 'smile' : 'worried') : removed.length ? 'worried' : 'neutral';

  return (
    <Shell
      label={onHr ? 'Last question · HR' : `Question ${index + 1} of ${count} · ${q ? labelOf(q.topic) : ''}`}
      title="Mock interview with Ananya"
      page={index}
      aside={
        <div className="shrink-0 text-center text-[10px] leading-none font-bold text-[var(--kbc-gold)]" title="Take all the time you want">
          <div className="text-xl leading-[0.8]">∞</div>
          no clock
        </div>
      }
      onLeave={leave}
      header={
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: count + 1 }, (_, i) => {
            const a = answers[i];
            return <span key={i} className={`h-1.5 flex-1 rounded-full ${a ? (a.right ? 'bg-emerald-400' : 'bg-rose-400') : i === index ? 'bg-[var(--kbc-gold)]' : 'bg-white/10'}`} />;
          })}
        </div>
      }
    >
      <Room line={line} lineKey={`${index}-${line}`} face={face} board={board} />
      <MonologueBar thought={thought} face={sachin} />

      {q && (
        <>
          <div>
            <div className="hex hex-frame">
              <div className="hex hex-fill px-9 py-4 text-center md:px-12 md:py-5">
                <div className="text-[10px] font-bold tracking-[0.14em] text-[var(--kbc-gold)] uppercase">
                  {labelOf(q.topic)} · {TIERS[q.tier].label}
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
              const state = answer ? (i === q.answer ? 'correct' : i === answer.choice ? 'wrong' : 'dim') : gone ? 'removed' : i === selected ? 'selected' : 'idle';
              return (
                <div key={i} className="kbc-rail">
                  <button className="kbc-option" data-state={state} disabled={!!answer || gone} onClick={() => setSelected(i)} aria-pressed={selected === i} aria-label={`Option ${LETTERS[i]}: ${gone ? 'crossed out' : text}`}>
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

          {!answer ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Btn variant="ghost" onClick={hint} disabled={removed.length > 0} className="px-4 py-2.5 text-xs">
                <Lightbulb className="h-3.5 w-3.5" /> {removed.length ? 'Hint used · half a point' : 'Ask her for a hint'}
              </Btn>
              <Btn variant="gold" onClick={lock} disabled={selected === null} className="px-5 py-2.5 text-xs">
                <Lock className="h-3.5 w-3.5" /> {selected === null ? 'Pick an answer' : `Final answer: ${LETTERS[selected]}`}
              </Btn>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`rounded-2xl border p-4 ${answer.right ? 'border-emerald-400/30 bg-emerald-400/[0.07]' : 'border-rose-400/30 bg-rose-400/[0.07]'}`}>
              <div className={`font-display text-lg font-bold ${answer.right ? 'text-emerald-300' : 'text-rose-300'}`}>{answer.right ? 'Correct' : `It’s ${LETTERS[q.answer]}`}</div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text)]">{q.why}</p>
              <Btn onClick={next} className="mt-3 w-full">
                {index + 1 >= count ? 'One last question' : 'Next question'} <ArrowRight className="h-4 w-4" />
              </Btn>
            </motion.div>
          )}
        </>
      )}

      {hr && (
        <>
          <p className="font-comic text-center text-[21px] leading-tight font-bold text-[#f3d36b]">“{hr.q}”</p>
          <div className="space-y-2">
            {hrChoices.map((c, i) => {
              const open = meetsGate(game, c.requires);
              const state = !hrPick ? undefined : c.verdict === 'best' && open ? 'correct' : c.id === hrPick.id ? (c.verdict === 'okay' ? 'partial' : 'wrong') : 'dim';
              return (
                <button key={c.id} className="ops-option" data-state={state} disabled={!!hrPick || !open} onClick={() => pickHrAnswer(c)}>
                  <span className="font-comic mt-px w-4 shrink-0 text-[15px] font-black text-[var(--kbc-gold)]">{i + 1}</span>
                  <span className={`text-[13px] leading-snug ${open ? 'text-white' : 'text-[var(--dim)]'}`}>
                    {!open && <Lock className="mr-1 inline h-3 w-3" />}
                    {c.text}
                  </span>
                </button>
              );
            })}
          </div>
          {hrPick && (
            <Btn variant="gold" onClick={() => setDone(true)} className="w-full py-3" autoFocus>
              “So… how did I do?” <ArrowRight className="h-4 w-4" />
            </Btn>
          )}
        </>
      )}
    </Shell>
  );
};
