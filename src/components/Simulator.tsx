import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Coffee,
  Cpu,
  Crosshair,
  Globe,
  History,
  Leaf,
  MessagesSquare,
  Mic,
  Network,
  Puzzle,
  RotateCcw,
  RotateCw,
  Siren,
  Sunrise,
  Table2,
  Timer,
  Volume2,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QUESTIONS, getCategoryById, type Difficulty, type Question } from '../data/questions';
import { byDifficulty } from '../data/sequence';
import { BriefAnswer, KeyPoints } from './BriefAnswer';
import { Badge, DifficultyTag, Prose, SectionHeader, Tappable, celebrate } from './ui';
import { useSpeech } from './useSpeech';
import { AnanyaCard } from './ananya/AnanyaCard';

type Screen = 'setup' | 'round' | 'scorecard';
/** 0 missed · 1 partly · 2 nailed */
type Rating = 0 | 1 | 2;

interface Preset {
  id: string;
  name: string;
  icon: LucideIcon;
  desc: string;
  count: number;
  categories: string[];
  /** Limit the pool to these rungs; omit for any (rarely asked questions are always left out). */
  difficulties?: Difficulty[];
  accent: string;
}

/** Ordered gentlest first; every round is served easy → hard. */
const PRESETS: Preset[] = [
  {
    id: 'warmup',
    name: 'Quick warm-up',
    icon: Sunrise,
    desc: 'Four fundamentals from Java, collections, threads, Spring and REST to shake the rust off.',
    count: 4,
    categories: ['core', 'collections', 'concurrency', 'streams', 'spring', 'rest'],
    difficulties: ['Core', 'Solid'],
    accent: 'cyan',
  },
  {
    id: 'core-java',
    name: 'Core Java round',
    icon: Coffee,
    desc: 'The first technical round: OOP, strings, exceptions, collections and Java 8.',
    count: 7,
    categories: ['core', 'collections', 'streams'],
    difficulties: ['Core', 'Solid', 'Hard'],
    accent: 'yellow',
  },
  {
    id: 'people',
    name: 'Manager & HR',
    icon: MessagesSquare,
    desc: 'Introduction, conflict, failure, notice period and salary. Say your own story out loud.',
    count: 5,
    categories: ['behavioral'],
    accent: 'pink',
  },
  {
    id: 'threads',
    name: 'Threads round',
    icon: Zap,
    desc: 'Threads, locks, pools and CompletableFuture, ramping from basics to tricky.',
    count: 6,
    categories: ['concurrency'],
    difficulties: ['Core', 'Solid', 'Hard'],
    accent: 'amber',
  },
  {
    id: 'spring-round',
    name: 'Spring & data round',
    icon: Leaf,
    desc: 'Beans, transactions, JPA and the persistence traps behind them.',
    count: 7,
    categories: ['spring', 'persistence'],
    difficulties: ['Core', 'Solid', 'Hard'],
    accent: 'emerald',
  },
  {
    id: 'sql',
    name: 'SQL round',
    icon: Table2,
    desc: 'Queries you write on a whiteboard, then indexes, plans and locks.',
    count: 6,
    categories: ['sql'],
    accent: 'purple',
  },
  {
    id: 'api-messaging',
    name: 'APIs & messaging',
    icon: Globe,
    desc: 'HTTP, REST design and Kafka: how services talk to each other.',
    count: 6,
    categories: ['rest', 'kafka'],
    difficulties: ['Core', 'Solid', 'Hard'],
    accent: 'blue',
  },
  {
    id: 'on-call',
    name: 'On-call round',
    icon: Siren,
    desc: 'Production incidents across DB, deploys, the app, gateway and pods. Find the root cause.',
    count: 5,
    categories: ['incidents'],
    difficulties: ['Core', 'Solid', 'Hard'],
    accent: 'red',
  },
  {
    id: 'lld',
    name: 'Low-level design',
    icon: Puzzle,
    desc: 'Patterns and machine-coding problems. Name the classes, the interfaces and the locks.',
    count: 4,
    categories: ['lld'],
    accent: 'copper',
  },
  {
    id: 'design',
    name: 'System design',
    icon: Network,
    desc: 'Distributed systems, consistency, resilience and scale.',
    count: 6,
    categories: ['architecture'],
    accent: 'sky',
  },
  {
    id: 'jvm-deep',
    name: 'JVM deep dive',
    icon: Cpu,
    desc: 'Memory, GC, JIT and the profiling questions that follow them.',
    count: 8,
    categories: ['jvm', 'profiling'],
    accent: 'violet',
  },
  {
    id: 'full-loop',
    name: 'The full loop',
    icon: Crosshair,
    desc: 'Ten questions drawn from every domain, from a gentle opener to a senior closer.',
    count: 10,
    categories: [],
    difficulties: ['Core', 'Solid', 'Hard', 'Expert'],
    accent: 'orange',
  },
];

const TIME_OPTIONS = [
  { s: 60, label: '1 min', hint: 'Rapid fire' },
  { s: 120, label: '2 min', hint: 'Real pace' },
  { s: 180, label: '3 min', hint: 'Room to think' },
];

/** Indexed by Rating value. */
const RATINGS: { value: Rating; label: string; key: string; color: string }[] = [
  { value: 0, label: 'Missed it', key: '1', color: '#fb7185' },
  { value: 1, label: 'Partly', key: '2', color: '#fbbf24' },
  { value: 2, label: 'Nailed it', key: '3', color: '#34d399' },
];

const STEPS: [string, string][] = [
  ['Answer out loud', 'Read the question and talk it through as if the panel is listening. The clock is running.'],
  ['Flip the card', 'Check yourself against the key points, then the follow-ups they would ask next.'],
  ['Rate and move on', 'One tap: nailed it, partly or missed. Your score is the honest total.'],
];

const shuffle = <T,>(arr: readonly T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const pad = (n: number) => String(n).padStart(2, '0');

/** 'flip' turns the card over; 'next' slides the next card in. */
type Turn = 'flip' | 'next';

const CARD: Variants = {
  enter: (turn: Turn) => (turn === 'flip' ? { rotateY: -90, opacity: 1, x: 0 } : { rotateY: 0, opacity: 0, x: 48 }),
  center: { rotateY: 0, opacity: 1, x: 0, transition: { duration: 0.2, ease: 'easeOut' } },
  exit: (turn: Turn) =>
    turn === 'flip'
      ? { rotateY: 90, opacity: 1, x: 0, transition: { duration: 0.15, ease: 'easeIn' } }
      : { rotateY: 0, opacity: 0, x: -48, transition: { duration: 0.15, ease: 'easeIn' } },
};

const CARD_CALM: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.15 } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};

export const Simulator: React.FC<{ onAnanya: () => void }> = ({ onAnanya }) => {
  const { state, stats, saveInterview } = useApp();
  const calm = useReducedMotion();
  const { speak, hush } = useSpeech();
  const rootRef = useRef<HTMLDivElement>(null);

  const [screen, setScreen] = useState<Screen>('setup');
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [perQuestion, setPerQuestion] = useState(120);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [used, setUsed] = useState<number[]>([]);
  const [openReview, setOpenReview] = useState<string | null>(null);

  const preset = useMemo(() => PRESETS.find((p) => p.id === presetId) ?? PRESETS[0], [presetId]);
  const current = questions[index];

  /** The Training shell goes inert while the menu or the game sits on top of it. */
  const covered = () => !!rootRef.current?.closest('[inert]');

  // The clock runs while the question is face up, and pauses while something covers Training.
  useEffect(() => {
    if (screen !== 'round' || flipped) return;
    const id = setInterval(() => {
      if (!covered()) setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [screen, flipped, index]);

  const flip = useCallback(
    (auto = false) => {
      if (flipped) return;
      hush();
      setFlipped(true);
      setTimedOut(auto);
      setUsed((u) => {
        const next = [...u];
        next[index] = perQuestion - timeLeft;
        return next;
      });
    },
    [flipped, hush, index, perQuestion, timeLeft],
  );

  // Out of time: the card turns itself over.
  useEffect(() => {
    if (screen === 'round' && !flipped && timeLeft === 0) flip(true);
  }, [screen, flipped, timeLeft, flip]);

  // Each new card starts at the top of the page.
  useEffect(() => {
    rootRef.current?.closest('main')?.scrollTo({ top: 0 });
  }, [index, screen]);

  const begin = () => {
    // Rarely asked internals never appear in a mock round; picks are served easy → hard.
    const pool = QUESTIONS.filter(
      (q) =>
        !q.rarelyAsked &&
        (!preset.categories.length || preset.categories.includes(q.categoryId)) &&
        (!preset.difficulties || preset.difficulties.includes(q.difficulty)),
    );
    const picked = shuffle(pool).slice(0, preset.count).sort(byDifficulty);

    setQuestions(picked);
    setIndex(0);
    setFlipped(false);
    setTimedOut(false);
    setTimeLeft(perQuestion);
    setRatings([]);
    setUsed([]);
    setOpenReview(null);
    setScreen('round');
    if (picked[0]) speak(picked[0].question);
  };

  const rate = useCallback(
    (r: Rating) => {
      // Ignore a second tap or key press on a card that is already rated.
      if (!flipped || ratings.length > index) return;
      const next = [...ratings, r];
      setRatings(next);

      if (index + 1 >= questions.length) {
        const pct = Math.round((next.reduce<number>((a, b) => a + b, 0) / (questions.length * 2)) * 100);
        saveInterview({ score: pct, preset: preset.name, totalQuestions: questions.length });
        if (pct >= 70) celebrate('big');
        setScreen('scorecard');
        return;
      }

      setIndex(index + 1);
      setFlipped(false);
      setTimedOut(false);
      setTimeLeft(perQuestion);
      speak(questions[index + 1].question);
    },
    [flipped, ratings, index, questions, saveInterview, preset.name, perQuestion, speak],
  );

  // Space or Enter flips; 1, 2, 3 rate.
  useEffect(() => {
    if (screen !== 'round') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || covered()) return;
      const onControl = (e.target as HTMLElement | null)?.closest('button, a, input, textarea, select');
      if (!flipped && (e.key === ' ' || e.key === 'Enter')) {
        if (onControl) return; // the focused button handles it
        e.preventDefault();
        flip();
      } else if (flipped && (e.key === '1' || e.key === '2' || e.key === '3')) {
        e.preventDefault();
        rate((Number(e.key) - 1) as Rating);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, flipped, flip, rate]);

  /* ------------------------------------------------------------ setup */
  if (screen === 'setup') {
    const history = state.interviewHistory;
    return (
      <div ref={rootRef} className="fade-in mx-auto max-w-4xl space-y-7 p-4 pb-10 md:p-7">
        <header>
          <div className="eyebrow">Training · Mock interview</div>
          <h2 className="mt-1 flex items-center gap-2.5 text-3xl font-bold text-white md:text-4xl">
            <Mic className="h-7 w-7 text-[var(--a)]" /> Mock interview
          </h2>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-[var(--muted)] md:text-sm">
            Nobody types answers in a real interview, so you answer out loud: across the table from Ananya, or on your
            own with flip cards and a clock.
          </p>
        </header>

        <AnanyaCard onOpen={onAnanya} />

        <SectionHeader title="Or practise on your own" hint="Flip cards, against the clock" />
        <ol className="grid gap-2 sm:grid-cols-3">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="card flex gap-3 p-3.5">
              <span className="font-display text-[26px] leading-none font-extrabold text-[var(--a)] tabular">
                {pad(i + 1)}
              </span>
              <div>
                <div className="font-display text-[15px] font-bold tracking-[0.06em] text-white uppercase">{title}</div>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--muted)]">{body}</p>
              </div>
            </li>
          ))}
        </ol>

        <section>
          <SectionHeader title="Select your round" />
          <div className="grid gap-2 sm:grid-cols-2">
            {PRESETS.map((p) => {
              const on = p.id === presetId;
              const Icon = p.icon;
              return (
                <Tappable
                  key={p.id}
                  data-accent={p.accent}
                  data-on={on}
                  aria-pressed={on}
                  onClick={() => setPresetId(p.id)}
                  className={`ops-option card flex items-start gap-3 p-4 text-left ${on ? 'card-accent' : 'card-hover'}`}
                >
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--a)]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-[17px] font-bold tracking-[0.05em] text-white uppercase">{p.name}</h4>
                      <span className="font-display text-[13px] font-bold tracking-wider text-[var(--dim)] tabular">
                        {p.count} Q
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">{p.desc}</p>
                  </div>
                </Tappable>
              );
            })}
          </div>
        </section>

        <section>
          <SectionHeader title="Answer time" hint="Most good answers land in about two minutes" />
          <div className="grid grid-cols-3 gap-2">
            {TIME_OPTIONS.map((t) => {
              const on = perQuestion === t.s;
              return (
                <Tappable
                  key={t.s}
                  data-on={on}
                  aria-pressed={on}
                  onClick={() => setPerQuestion(t.s)}
                  className={`ops-option card flex flex-col items-center gap-0.5 py-3 ${on ? 'card-accent' : 'card-hover'}`}
                >
                  <span className="font-display flex items-center gap-1.5 text-lg font-bold text-white uppercase">
                    <Timer className="h-4 w-4 text-[var(--a)]" /> {t.label}
                  </span>
                  <span className="text-[10.5px] font-semibold text-[var(--dim)]">{t.hint}</span>
                </Tappable>
              );
            })}
          </div>
        </section>

        <Tappable onClick={begin} className="ops-cta bg-brand flex w-full items-center justify-center gap-2 py-4">
          Start the round <ArrowRight className="h-5 w-5" />
        </Tappable>

        {history.length > 0 && (
          <section>
            <SectionHeader
              title="Past rounds"
              hint={`Average ${Math.round(history.reduce((a, r) => a + r.score, 0) / history.length)}%`}
            />
            <div className="space-y-2">
              {history.slice(0, 6).map((r) => (
                <div key={r.id} className="card flex items-center justify-between gap-3 p-3.5">
                  <div className="flex items-center gap-3">
                    <History className="h-4 w-4 text-[var(--dim)]" />
                    <div>
                      <div className="font-display text-[15px] font-bold tracking-[0.04em] text-white uppercase">
                        {r.preset}
                      </div>
                      <div className="text-[11px] text-[var(--dim)]">
                        {r.date} · {r.totalQuestions} questions
                      </div>
                    </div>
                  </div>
                  <span
                    className="font-display px-2.5 py-1 text-lg font-bold tabular"
                    style={{
                      color: r.score >= 70 ? '#34d399' : r.score >= 45 ? '#fbbf24' : '#fb7185',
                      background: r.score >= 70 ? '#34d3991a' : r.score >= 45 ? '#fbbf241a' : '#fb71851a',
                    }}
                  >
                    {r.score}%
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  /* ------------------------------------------------------------ round */
  if (screen === 'round' && current) {
    const cat = getCategoryById(current.categoryId);
    const turn: Turn = flipped ? 'flip' : 'next';
    const shownTime = flipped ? (used[index] ?? 0) : timeLeft;
    const tone = flipped
      ? 'var(--muted)'
      : timeLeft <= 10
        ? '#fb7185'
        : timeLeft <= perQuestion * 0.25
          ? '#fbbf24'
          : 'var(--a)';

    return (
      <div ref={rootRef} className="mx-auto flex max-w-3xl flex-col gap-3 p-4 pb-6 md:p-7">
        {/* HUD: round, position, clock */}
        <div className="card hud relative flex items-center gap-4 px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <span className="eyebrow truncate">{preset.name}</span>
              <span className="font-display text-[13px] font-bold tracking-[0.18em] text-white/70 uppercase tabular">
                Q {pad(index + 1)} / {pad(questions.length)}
              </span>
            </div>
            <div className="mt-2 flex gap-1" aria-hidden>
              {questions.map((q, i) => {
                const r = ratings[i];
                const live = i === index && r === undefined;
                return (
                  <span
                    key={q.id}
                    className={`h-1.5 flex-1 ${live && !flipped ? 'ops-blink' : ''}`}
                    style={{
                      background: r !== undefined ? RATINGS[r].color : live ? 'var(--a)' : 'rgba(233,237,242,0.12)',
                    }}
                  />
                );
              })}
            </div>
            {!flipped && (
              <div className="mt-1.5 h-[3px] bg-white/[0.06]">
                <div
                  className="h-full transition-[width] duration-1000 ease-linear"
                  style={{ width: `${(timeLeft / perQuestion) * 100}%`, background: tone }}
                />
              </div>
            )}
          </div>
          <div className="shrink-0 text-right">
            <div
              className="font-display text-[34px] leading-none font-extrabold tabular"
              style={{ color: tone }}
              role="timer"
              aria-label={`${flipped ? 'Time used' : 'Time left'} ${fmt(shownTime)}`}
            >
              {fmt(shownTime)}
            </div>
            <div className="eyebrow mt-1">{flipped ? (timedOut ? 'Time’s up' : 'Time used') : 'Time left'}</div>
          </div>
        </div>

        {/* The card */}
        <div style={{ perspective: 1400 }}>
          <AnimatePresence mode="wait" initial={false} custom={turn}>
            <motion.section
              key={`${current.id}-${flipped ? 'back' : 'front'}`}
              custom={turn}
              variants={calm ? CARD_CALM : CARD}
              initial="enter"
              animate="center"
              exit="exit"
              className="card hud relative p-5 md:p-7"
              aria-label={flipped ? 'Model answer' : 'Interview question'}
            >
              {!flipped ? (
                <div className="flex min-h-[320px] flex-col gap-4 md:min-h-[360px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span data-accent={cat?.accent}>
                      <Badge>
                        <span aria-hidden>{cat?.emoji}</span> {cat?.shortName}
                      </Badge>
                    </span>
                    <DifficultyTag difficulty={current.difficulty} />
                    {state.voiceEnabled && (
                      <Tappable
                        onClick={() => speak(current.question)}
                        className="ml-auto p-1.5 text-[var(--dim)] hover:text-white"
                        title="Read the question aloud"
                        aria-label="Read the question aloud"
                      >
                        <Volume2 className="h-4 w-4" />
                      </Tappable>
                    )}
                  </div>

                  <div className="border-l-2 border-white/10 pl-3">
                    <div className="eyebrow">The situation</div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
                      <Prose>{current.scenario}</Prose>
                    </p>
                  </div>

                  <p className="text-[17px] leading-relaxed font-semibold text-white md:text-xl">
                    <Prose>{current.question}</Prose>
                  </p>

                  <div className="mt-auto flex items-start gap-2 border-t border-white/[0.07] pt-3 text-[11.5px] leading-relaxed text-[var(--dim)]">
                    <Mic className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--a)]" />
                    Answer out loud, then flip. The card turns itself over when the time runs out.
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="eyebrow">{timedOut ? 'Time’s up — here’s what they wanted' : 'Check yourself'}</div>
                      <h3 className="mt-1 text-xl leading-tight font-bold text-white md:text-2xl">{current.title}</h3>
                      <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[var(--dim)]">
                        <Prose>{current.question}</Prose>
                      </p>
                    </div>
                    <span data-accent={cat?.accent} className="shrink-0">
                      <Badge>{cat?.shortName}</Badge>
                    </span>
                  </div>
                  <BriefAnswer question={current} followUps="reveal" deepDive />
                </div>
              )}
            </motion.section>
          </AnimatePresence>
        </div>

        {/* Controls stay in reach at the bottom */}
        <div className="ops-dock">
          {!flipped ? (
            <Tappable
              onClick={() => flip()}
              className="ops-cta bg-brand flex w-full items-center justify-center gap-2 py-4"
            >
              <RotateCw className="h-5 w-5" /> Flip the card
              <span className="ops-kbd ml-1 hidden md:inline-grid">Space</span>
            </Tappable>
          ) : (
            <div>
              <div className="eyebrow mb-2 text-center">How did your answer compare?</div>
              <div className="grid grid-cols-3 gap-2">
                {RATINGS.map((r) => (
                  <Tappable
                    key={r.value}
                    onClick={() => rate(r.value)}
                    className="flex flex-col items-center justify-center gap-1 border py-3"
                    style={{ color: r.color, background: `${r.color}17`, borderColor: `${r.color}55` }}
                  >
                    <span className="font-display text-[17px] leading-none font-extrabold tracking-[0.08em] uppercase">
                      {r.label}
                    </span>
                    <span className="ops-kbd hidden md:inline-grid">{r.key}</span>
                  </Tappable>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------ scorecard */
  const total = ratings.reduce<number>((a, b) => a + b, 0);
  const pct = questions.length ? Math.round((total / (questions.length * 2)) * 100) : 0;
  const counts = RATINGS.map((r) => ratings.filter((x) => x === r.value).length);
  const avgUsed = used.length ? Math.round(used.reduce((a, b) => a + (b ?? 0), 0) / used.length) : 0;
  const verdict =
    pct >= 80
      ? { title: 'Interview ready', note: 'That is a hire signal. Keep the streak going.' }
      : pct >= 55
        ? { title: 'Nearly there', note: 'Solid core. Tighten the trade-offs and the follow-ups and you are set.' }
        : { title: 'Keep grinding', note: 'Review the misses below, then run it back tomorrow.' };

  return (
    <div ref={rootRef} className="fade-in mx-auto max-w-2xl space-y-4 p-4 pb-10 md:p-7">
      <motion.section
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="card hud relative overflow-hidden p-6 text-center"
      >
        <div className="eyebrow">After-action report · {preset.name}</div>
        <div className="font-display text-brand mt-3 text-7xl leading-none font-extrabold tabular">{pct}%</div>
        <h3 className="mt-2 text-2xl font-bold tracking-[0.08em] text-white uppercase">{verdict.title}</h3>
        <p className="mx-auto mt-1 max-w-sm text-[12.5px] text-[var(--muted)]">{verdict.note}</p>
      </motion.section>

      <div className="grid grid-cols-4 gap-2">
        {[...RATINGS].reverse().map((r) => (
          <div key={r.value} className="card p-3 text-center">
            <div className="font-display text-2xl leading-none font-extrabold tabular" style={{ color: r.color }}>
              {counts[r.value]}
            </div>
            <div className="eyebrow mt-1.5">{r.label}</div>
          </div>
        ))}
        <div className="card p-3 text-center">
          <div className="font-display text-2xl leading-none font-extrabold text-white tabular">{fmt(avgUsed)}</div>
          <div className="eyebrow mt-1.5">Avg time</div>
        </div>
      </div>

      <section className="card p-4">
        <div className="eyebrow mb-1">Review · tap a question for its key points</div>
        <ul className="divide-y divide-white/[0.06]">
          {questions.map((q, i) => {
            const r = RATINGS[ratings[i] ?? 0];
            const open = openReview === q.id;
            return (
              <li key={q.id}>
                <button
                  type="button"
                  onClick={() => setOpenReview(open ? null : q.id)}
                  aria-expanded={open}
                  className="flex w-full items-center gap-3 py-2.5 text-left"
                >
                  <span className="font-display w-6 shrink-0 text-[13px] font-bold text-[var(--dim)] tabular">
                    {pad(i + 1)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-[var(--muted)]">{q.title}</span>
                  <span
                    className="font-display shrink-0 text-[13px] font-bold tracking-[0.1em] uppercase"
                    style={{ color: r.color }}
                  >
                    {r.label}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--dim)] transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <div className="pb-3 pl-9">
                    <KeyPoints question={q} compact />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <div className="card p-4 text-center">
        <div className="eyebrow">Overall readiness</div>
        <div className="font-display mt-1 text-3xl font-bold text-white tabular">{stats.readiness}%</div>
        <p className="mt-1 text-[11.5px] text-[var(--muted)]">
          Blended from questions mastered, recall ratings and mock scores.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Tappable
          onClick={() => setScreen('setup')}
          className="font-display flex items-center justify-center gap-1.5 border border-white/[0.12] bg-white/[0.04] py-3 text-[15px] font-bold tracking-[0.1em] text-[var(--muted)] uppercase hover:text-white"
        >
          <RotateCcw className="h-4 w-4" /> New round
        </Tappable>
        <Tappable onClick={begin} className="ops-cta bg-brand flex items-center justify-center gap-2 py-3">
          Run it back <ArrowRight className="h-4 w-4" />
        </Tappable>
      </div>
    </div>
  );
};
