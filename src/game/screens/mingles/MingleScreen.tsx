import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import type { GameState } from '../../types';
import { NETWORK_MINGLES } from '../../data/mingles/network';
import type { Mingle, MingleOption, Stars, Vibe } from '../../data/missions';
import { CAST } from '../../data/cast';
import { adjustEffects, mingleStars, missionEffects, missionXp, stableShuffle } from '../../engine';
import { Btn, DeltaChips, useHotkeys } from '../../kit';
import { celebrate } from '../../../components/ui';
import type { Expression } from '../../comic/Bust';
import { Avatar, Panel } from '../../comic/Panel';
import { CAST_LOOKS, SACHIN_LOOK, personaLook } from '../../comic/people';

interface Props {
  mingle: Mingle;
  game: GameState;
  onCollect: (stars: Stars) => void;
  onLeave: () => void;
}

const MOOD: Record<Vibe, { label: string; color: string; face: Expression }> = {
  3: { label: 'They loved that', color: 'text-emerald-300', face: 'smile' },
  2: { label: 'That got a laugh', color: 'text-amber-200', face: 'smirk' },
  1: { label: 'Bold choice', color: 'text-rose-200', face: 'cold' },
};

const METER = { network: { icon: '❤️', label: 'Connection' }, present: { icon: '\u{1F44F}', label: 'Applause' } } as const;
const MAX_HEARTS = 9;
const CLAP_SECONDS = 5;

/** A handful of emojis that float up and disappear. A new `burst` throws the next handful. */
const Burst: React.FC<{ burst: number; emoji: string; count: number }> = ({ burst, emoji, count }) => (
  <div className="pointer-events-none absolute inset-0 z-[4] overflow-hidden" aria-hidden>
    {burst > 0 &&
      Array.from({ length: count }, (_, i) => (
        <span key={`${burst}-${i}`} className="mingle-float" style={{ left: `${8 + ((i * 37 + burst * 13) % 84)}%`, animationDelay: `${(i % 5) * 0.09}s`, fontSize: 18 + ((i * 7) % 14) }}>
          {emoji}
        </span>
      ))}
  </div>
);

/** After a demo: five seconds in which every tap is somebody clapping. It earns nothing but noise. */
const TakeABow: React.FC = () => {
  const [claps, setClaps] = useState(0);
  const [left, setLeft] = useState(CLAP_SECONDS);
  const going = claps > 0 && left > 0;
  useEffect(() => {
    if (!going) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [going, left]);
  useEffect(() => {
    if (left === 0) celebrate(claps >= 25 ? 'big' : 'small');
    // Once, when the clapping stops.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);
  const over = left === 0;
  return (
    <section className="ops-frame relative overflow-hidden p-4 text-center">
      <Burst burst={claps} emoji={'\u{1F44F}'} count={4} />
      <p className="text-[13px] font-bold text-white">{over ? `${claps} claps. ${claps >= 25 ? 'Somebody in Accounts stood up.' : claps >= 10 ? 'That’s more than the CEO got.' : 'Quality over quantity.'}` : claps ? 'Don’t stop now!' : 'Take a bow. Tap to start the clapping.'}</p>
      <button
        type="button"
        disabled={over}
        onClick={() => setClaps((n) => n + 1)}
        className="relative z-[5] mx-auto mt-3 grid h-24 w-24 place-items-center rounded-full border-2 border-amber-300/50 bg-amber-300/10 text-[44px] transition-transform select-none active:scale-90 disabled:opacity-50"
        aria-label="Clap"
      >
        {'\u{1F44F}'}
      </button>
      <p className="mt-2 text-[12px] text-[var(--muted)] tabular">{over ? 'The hall is quiet again.' : claps ? `${claps} claps · ${left}s` : `${CLAP_SECONDS} seconds. It’s only for fun.`}</p>
    </section>
  );
};

/** The new contact, as a card for the collection. */
const ContactCard: React.FC<{ mingle: Mingle; game: GameState }> = ({ mingle, game }) => {
  const g = mingle.guest!;
  const seen = game.seen.missions ?? [];
  const met = NETWORK_MINGLES.filter((m) => m.id === mingle.id || seen.includes(m.id)).length;
  return (
    <motion.section
      initial={{ rotateY: 90, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 160, damping: 18, delay: 0.15 }}
      className="mx-auto flex max-w-sm items-center gap-4 rounded-2xl border border-amber-200/40 bg-[linear-gradient(135deg,#2a2113,#16120b)] p-4 text-left shadow-[0_14px_40px_rgba(0,0,0,0.5)]"
    >
      <Avatar look={personaLook(g)} size={72} expression="smile" />
      <div className="min-w-0">
        <div className="text-[10.5px] font-bold tracking-widest text-amber-300 uppercase">New contact · {met} of {NETWORK_MINGLES.length}</div>
        <div className="text-[17px] leading-tight font-black text-white">{g.name}</div>
        <div className="mt-0.5 text-[12px] leading-snug text-[var(--muted)]">{g.title}</div>
      </div>
    </motion.section>
  );
};

/** Networking and demo day: three quick, funny rounds. No clock, no wrong answers, no debrief. */
export const MingleScreen: React.FC<Props> = ({ mingle, game, onCollect, onLeave }) => {
  // -1 is the opening panel, 3 the end.
  const [at, setAt] = useState(-1);
  const [picked, setPicked] = useState<MingleOption | null>(null);
  const [hearts, setHearts] = useState(0);
  const [burst, setBurst] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  const meter = METER[mingle.activity];
  const round = mingle.rounds[at];
  const options = useMemo(() => (round ? stableShuffle(round.options, `${mingle.id}:${at}:${game.startedAt}`) : []), [round, mingle.id, at, game.startedAt]);
  const over = at >= mingle.rounds.length;
  const stars = mingleStars(hearts);
  const guest = mingle.guest;
  const speaker = guest ?? (round?.who ? CAST[round.who] : undefined);
  const look = guest ? personaLook(guest) : round?.who ? CAST_LOOKS[round.who] : undefined;

  useEffect(() => {
    root.current?.scrollTo({ top: 0 });
  }, [at]);

  const pick = useCallback((o: MingleOption) => {
    setPicked(o);
    setHearts((h) => h + o.vibe);
    setBurst((b) => b + 1);
  }, []);

  const next = () => {
    setPicked(null);
    setAt((i) => i + 1);
  };

  useHotkeys((e) => {
    if (round && !picked) {
      const o = options[Number(e.key) - 1];
      if (o) pick(o);
      return;
    }
    if (e.key !== 'Enter' || (e.target as HTMLElement | null)?.tagName === 'BUTTON') return;
    if (over) onCollect(stars);
    else next();
  });

  return (
    <div ref={root} className="ops-root pt-safe pb-safe fixed inset-0 z-[90] overflow-x-hidden overflow-y-auto text-[var(--text)]" role="dialog" aria-modal="true" aria-label={mingle.title}>
      <div className="mx-auto max-w-2xl px-3 pt-3 pb-28 sm:px-4">
        <header className="mb-3 flex items-start gap-3">
          <span className="text-[30px] leading-none" aria-hidden>
            {mingle.emoji}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[22px] leading-tight text-[#f3ead2] md:text-[28px]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
              {mingle.title}
            </h2>
            <p className="font-type mt-0.5 text-[12px] text-[#ece3c8]/70">{mingle.place}</p>
          </div>
          {!over && (
            <button type="button" onClick={onLeave} className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-white/10 text-[var(--muted)] hover:text-white" aria-label="Back to the week">
              <X className="h-4 w-4" />
            </button>
          )}
        </header>

        <div className="mb-3 flex items-center gap-2.5" aria-label={`${meter.label}: ${hearts} of ${MAX_HEARTS}`}>
          <motion.span key={hearts} initial={{ scale: hearts ? 1.7 : 1 }} animate={{ scale: 1 }} className="text-lg leading-none" aria-hidden>
            {meter.icon}
          </motion.span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-400 transition-[width] duration-700" style={{ width: `${(hearts / MAX_HEARTS) * 100}%` }} />
          </div>
        </div>

        {at === -1 && (
          <div className="comic-page panel-in">
            <Panel
              typing
              scene={mingle.scene}
              ratio="4 / 3"
              actors={guest ? [{ look: personaLook(guest), expression: 'cold', side: 'right', size: 0.9 }] : [{ look: SACHIN_LOOK, expression: 'smile', side: 'left', size: 0.9 }]}
              lettering={[{ kind: 'caption', text: mingle.open, at: 'bottom' }]}
            />
          </div>
        )}

        {round && look && speaker && (
          <div key={at}>
            <div className="comic-page panel-in relative">
              <Panel
                scene={mingle.scene}
                ratio="16 / 11"
                actors={[
                  { look, expression: picked ? MOOD[picked.vibe].face : guest ? 'cold' : 'neutral', side: 'right', size: 0.92 },
                  { look: SACHIN_LOOK, side: 'left', back: true, size: 0.62 },
                ]}
                lettering={[{ kind: 'balloon', text: picked ? picked.reply : round.line, from: 'right' }]}
              />
              {picked && <Burst burst={burst} emoji={picked.emoji} count={picked.vibe * 5} />}
            </div>
            <p className="mt-1.5 text-right text-[11.5px] text-[var(--dim)]">
              {speaker.name} · {'title' in speaker ? speaker.title : speaker.role}
            </p>

            <AnimatePresence mode="wait" initial={false}>
              {picked ? (
                <motion.div key="after" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-2 text-center">
                  <p className="font-type mx-auto max-w-lg text-[13px] text-[#ece3c8]/80">Me: {picked.text}</p>
                  <p className={`font-comic mt-2 text-[18px] font-bold ${MOOD[picked.vibe].color}`}>
                    {picked.emoji} {MOOD[picked.vibe].label} {meter.icon.repeat(picked.vibe)}
                  </p>
                </motion.div>
              ) : (
                <motion.div key="ask" exit={{ opacity: 0 }} className="mt-2 space-y-2">
                  {options.map((o, i) => (
                    <button key={o.text} type="button" className="ops-option" onClick={() => pick(o)}>
                      <span className="mt-px w-6 shrink-0 text-center text-[17px] leading-none" aria-hidden>
                        {o.emoji}
                      </span>
                      <span className="text-[14px] leading-snug text-white">
                        <span className="sr-only">Option {i + 1}: </span>
                        {o.text}
                      </span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {over && (
          <div className="fade-in space-y-3 text-center">
            <p className="font-type mx-auto max-w-lg pt-1 text-[14px] leading-relaxed text-[#ece3c8]">{stars >= 2 ? mingle.end.hit : mingle.end.miss}</p>
            {guest ? <ContactCard mingle={mingle} game={game} /> : <TakeABow />}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <DeltaChips effects={adjustEffects(game, missionEffects(game, mingle.activity, stars))} />
              <span className="rounded-md bg-sky-400/12 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">+{missionXp(stars)} XP</span>
            </div>
            <p className="mx-auto max-w-lg text-[12.5px] leading-relaxed text-[var(--muted)]">
              <strong className="text-emerald-300">Works in real life:</strong> {mingle.tip}
            </p>
          </div>
        )}
      </div>

      <footer className="pb-safe fixed inset-x-0 bottom-0 z-10 border-t border-white/[0.07] bg-black/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl items-center justify-end gap-3 px-4 py-3">
          {over ? (
            <Btn variant="gold" onClick={() => onCollect(stars)} className="w-full px-5 py-3 text-sm sm:w-auto">
              Back to the week <ArrowRight className="h-4 w-4" />
            </Btn>
          ) : at === -1 || picked ? (
            <Btn onClick={next} className="w-full px-5 py-3 text-sm sm:w-auto">
              {at === -1 ? (guest ? 'Say hello' : 'Start the demo') : at === mingle.rounds.length - 1 ? 'And then…' : 'Go on'} <ArrowRight className="h-4 w-4" />
            </Btn>
          ) : (
            <span className="py-2 text-[12px] text-[var(--muted)]">No clock. No wrong answers. Say something.</span>
          )}
        </div>
      </footer>
    </div>
  );
};
