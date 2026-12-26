import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion';
import { Heart, X } from 'lucide-react';
import type { CastId, GameState } from '../../types';
import { CAST } from '../../data/cast';
import { APP_NAME, APP_TAGLINE, BIO_BY_CHARM, INTO_META, PHOTOS_BY_MONEY, getProfile, type DatingProfile, type OpenerGrade } from '../../data/dating';
import { LIKES_PER_WEEK, datingOf, deckOpen, formatMoney, matchChance, oddsLabel, openMatches, saidNo, seeded, shuffle } from '../../engine';
import { useHotkeys } from '../../kit';
import type { GameActions } from '../../useGame';
import { Avatar } from '../../comic/Panel';
import { Bust } from '../../comic/Bust';
import { CAST_LOOKS, SACHIN_LOOK } from '../../comic/people';
import { Tappable } from '../../../components/ui';

/** The last line whose threshold is met. */
const tierLine = (lines: [number, string][], v: number): string => [...lines].reverse().find(([min]) => v >= min)?.[1] ?? lines[0][1];
export const bioLine = (g: GameState) => tierLine(BIO_BY_CHARM, g.stats.charisma);
export const photoLine = (g: GameState) => tierLine(PHOTOS_BY_MONEY, g.stats.money);

const ODDS_LOOK = { good: 'bg-[#d8efdc] text-[#1c5c31]', mid: 'bg-[#fbe8c4] text-[#7a4a05]', low: 'bg-[#f6d5d5] text-[#8a1f2b]' } as const;

const PlumBtn: React.FC<React.ComponentProps<typeof Tappable> & { quiet?: boolean }> = ({ quiet, className = '', children, ...rest }) => (
  <Tappable
    className={`flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-[14px] font-bold disabled:pointer-events-none disabled:opacity-50 ${
      quiet ? 'border border-[#1d1720]/20 text-[#1d1720]' : 'bg-[#7b2d5b] text-white'
    } ${className}`}
    {...rest}
  >
    {children}
  </Tappable>
);

/* ------------------------------------------------------------------ *
 * One profile
 * ------------------------------------------------------------------ */

const SWIPE_PX = 100;

const ProfileCard: React.FC<{ p: DatingProfile; game: GameState; dir: number; onSwipe: (like: boolean) => void }> = ({ p, game, dir, onSwipe }) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-12, 12]);
  const like = useTransform(x, [30, SWIPE_PX], [0, 1]);
  const nope = useTransform(x, [-SWIPE_PX, -30], [1, 0]);
  const odds = oddsLabel(matchChance(game, p));
  const into = INTO_META[p.into];

  return (
    <motion.article
      className="absolute inset-0 flex cursor-grab flex-col overflow-hidden rounded-3xl bg-[#fbf7f2] text-[#1d1720] shadow-2xl select-none active:cursor-grabbing"
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={(_, i) => {
        if (i.offset.x > SWIPE_PX || i.velocity.x > 700) onSwipe(true);
        else if (i.offset.x < -SWIPE_PX || i.velocity.x < -700) onSwipe(false);
      }}
      custom={dir}
      variants={{ exit: (d: number) => ({ x: d * 460, rotate: d * 18, opacity: 0, transition: { duration: 0.28 } }) }}
      initial={{ scale: 0.96, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit="exit"
      aria-label={`${CAST[p.id].name}, ${p.age}, ${p.job}`}
    >
      <div className="relative h-[42%] min-h-[150px] shrink-0 overflow-hidden" style={{ background: `radial-gradient(circle at 50% 35%, ${p.tint}, ${p.tint}99 60%, #00000022)` }}>
        <Bust look={CAST_LOOKS[p.id]} expression="smile" style={{ position: 'absolute', height: '97%', width: 'auto', bottom: 0, left: '50%', transform: 'translateX(-50%)' }} />
        <motion.span style={{ opacity: like }} className="absolute top-4 left-4 -rotate-12 rounded-lg border-4 border-[#1c7a3d] bg-white/80 px-2 text-2xl font-black text-[#1c7a3d]" aria-hidden>
          LIKE
        </motion.span>
        <motion.span style={{ opacity: nope }} className="absolute top-4 right-4 rotate-12 rounded-lg border-4 border-[#b3232f] bg-white/80 px-2 text-2xl font-black text-[#b3232f]" aria-hidden>
          NOPE
        </motion.span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4">
        <h3 className="font-serif text-[24px] leading-none font-bold">
          {CAST[p.id].name}, {p.age}
        </h3>
        <p className="mt-1 text-[12.5px] font-medium text-[#5d5160]">
          {p.job} · {p.km} km away
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5 text-[11.5px] font-bold">
          <span className="rounded-full bg-[#ece4ee] px-2.5 py-1 text-[#4d2340]" title={into.hint}>
            {into.emoji} Likes: {into.label.toLowerCase()}
          </span>
          <span className={`rounded-full px-2.5 py-1 ${ODDS_LOOK[odds.tone]}`}>{odds.label}</span>
        </div>
        <div className="mt-3 space-y-2">
          {p.prompts.map((x) => (
            <div key={x.q} className="rounded-2xl border border-[#1d1720]/10 bg-white px-3 py-2.5">
              <div className="text-[11.5px] font-semibold text-[#5d5160]">{x.q}</div>
              <div className="mt-0.5 font-serif text-[15.5px] leading-snug">{x.a}</div>
            </div>
          ))}
        </div>
      </div>
    </motion.article>
  );
};

/* ------------------------------------------------------------------ *
 * A match: say something
 * ------------------------------------------------------------------ */

const MatchView: React.FC<{
  id: CastId;
  game: GameState;
  more: boolean;
  onSend: (grade: OpenerGrade) => void;
  onDate: () => void;
  onBack: () => void;
}> = ({ id, game, more, onSend, onDate, onBack }) => {
  const p = getProfile(id)!;
  const name = CAST[id].name;
  const [sent, setSent] = useState<OpenerGrade | null>(null);
  const options = useMemo(() => shuffle<OpenerGrade>(['best', 'okay', 'bad'], seeded(game.week * 97 + id.charCodeAt(0) * 31 + id.length)), [game.week, id]);

  const send = (grade: OpenerGrade) => {
    if (sent) return;
    setSent(grade);
    onSend(grade);
  };
  useHotkeys((e) => {
    const g = options[Number(e.key) - 1];
    if (g) send(g);
  }, !sent);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-3xl bg-[#fbf7f2] p-4 text-[#1d1720]">
      <div className="flex items-center justify-center">
        <span className="rounded-full ring-4 ring-white">
          <Avatar look={SACHIN_LOOK} size={72} round expression={sent === 'bad' ? 'worried' : 'smile'} />
        </span>
        <span className="z-10 -mx-2 grid h-9 w-9 place-items-center rounded-full bg-[#7b2d5b] text-white">
          <Heart className="h-4 w-4" fill="currentColor" />
        </span>
        <span className="rounded-full ring-4 ring-white">
          <Avatar look={CAST_LOOKS[id]} size={72} round expression={sent === 'bad' ? 'disappointed' : 'smile'} />
        </span>
      </div>
      <h3 className="mt-3 text-center font-serif text-[24px] leading-tight font-bold">{sent === 'bad' ? 'It was a match.' : `You matched with ${name}!`}</h3>

      <div className="mt-3 rounded-2xl border border-[#1d1720]/10 bg-white px-3 py-2.5">
        <div className="text-[11.5px] font-semibold text-[#5d5160]">{p.prompts[0].q}</div>
        <div className="mt-0.5 font-serif text-[15px] leading-snug">{p.prompts[0].a}</div>
      </div>

      {!sent ? (
        <>
          <p className="mt-4 text-[13px] font-bold">Pick your first message. She’ll judge it.</p>
          <div className="mt-2 grid gap-2">
            {options.map((g) => (
              <Tappable key={g} onClick={() => send(g)} className="w-full rounded-2xl border border-[#7b2d5b]/35 bg-white px-3.5 py-3 text-left text-[14px] leading-snug hover:bg-[#f7ecf3]">
                {p.openers[g].text}
              </Tappable>
            ))}
          </div>
          <Tappable onClick={onBack} className="mx-auto mt-3 px-3 py-2 text-[12.5px] font-semibold text-[#5d5160]">
            Reply later
          </Tappable>
        </>
      ) : (
        <>
          <div className="mt-4 space-y-2 text-[14px] leading-snug" aria-live="polite">
            <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[#7b2d5b] px-3.5 py-2.5 text-white">{p.openers[sent].text}</div>
            <div className={`w-fit max-w-[85%] rounded-2xl px-3.5 py-2.5 ${sent === 'bad' ? 'bg-[#f6d5d5] text-[#8a1f2b] italic' : 'rounded-bl-md bg-[#e9e2ea]'}`}>{p.openers[sent].reply}</div>
          </div>
          <p className="mt-3 text-center text-[12.5px] font-semibold text-[#5d5160]">
            {sent === 'best' ? 'Smooth. Charisma +1, and the first date starts warmer.' : sent === 'okay' ? 'She’s still here. The date will have to do the talking.' : 'Unmatched. That one’s on the opening line.'}
          </p>
          <div className="mt-auto grid gap-2 pt-4">
            {sent !== 'bad' && (
              <PlumBtn onClick={onDate} disabled={game.ap < 1}>
                {game.ap < 1 ? 'No action points left for a date this week' : `Ask ${name} out`}
              </PlumBtn>
            )}
            <PlumBtn quiet onClick={onBack}>
              {more ? 'Keep swiping' : 'Done'}
            </PlumBtn>
          </div>
        </>
      )}
    </motion.div>
  );
};

/* ------------------------------------------------------------------ *
 * The app
 * ------------------------------------------------------------------ */

interface Props {
  game: GameState;
  actions: GameActions;
  /** Opens on this match's chat instead of the deck. */
  startWith: CastId | null;
  onDate: (id: CastId) => void;
  onClose: () => void;
}

export const SwipeScreen: React.FC<Props> = ({ game, actions, startWith, onDate, onClose }) => {
  const d = datingOf(game);
  const [match, setMatch] = useState<CastId | null>(startWith);
  const [dir, setDir] = useState(1);
  const [news, setNews] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const open = deckOpen(game);
  const top = open ? getProfile(d.deck[0]) : undefined;
  const matches = openMatches(game);

  // Keyboard and screen-reader users land inside the app, not on the page behind it.
  useEffect(() => root.current?.focus(), []);

  const onSwipe = (like: boolean) => {
    if (!top) return;
    setDir(like ? 1 : -1);
    const res = actions.swipe(top.id, like);
    if (!like || !res) return setNews(null);
    if (openMatches(res.g).some((m) => m.id === top.id)) {
      setNews(null);
      setMatch(top.id);
    } else setNews(top.pass);
  };

  useHotkeys((e) => {
    if (e.key === 'Escape') onClose();
    else if (!match && e.key === 'ArrowRight') onSwipe(true);
    else if (!match && e.key === 'ArrowLeft') onSwipe(false);
  });

  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`${APP_NAME}, dating app`}
      className="pt-safe pb-safe fixed inset-0 z-[90] flex justify-center bg-[#171019] outline-none md:items-center"
    >
      <div className="flex h-full w-full max-w-[430px] flex-col gap-2.5 overflow-hidden p-3 md:h-[min(820px,96vh)] md:rounded-[36px] md:border md:border-white/10 md:bg-[#221724] md:p-4">
        <header className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="font-serif text-[22px] leading-none font-bold text-white">{APP_NAME}</div>
            <div className="mt-0.5 text-[11px] text-white/65">{APP_TAGLINE}</div>
          </div>
          {!match && (
            <div className="flex gap-1 text-[#ff8fb8]" aria-label={`${open ? d.likesLeft : 0} likes left`}>
              {Array.from({ length: LIKES_PER_WEEK }, (_, i) => (
                <Heart key={i} className="h-5 w-5" fill={open && i < d.likesLeft ? 'currentColor' : 'none'} opacity={open && i < d.likesLeft ? 1 : 0.35} />
              ))}
            </div>
          )}
          <Tappable onClick={onClose} aria-label="Close the app" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white">
            <X className="h-5 w-5" />
          </Tappable>
        </header>

        {match ? (
          <MatchView
            key={match}
            id={match}
            game={game}
            more={open}
            onSend={(grade) => actions.sendOpener(match, grade)}
            onDate={() => onDate(match)}
            onBack={() => setMatch(null)}
          />
        ) : top ? (
          <>
            <div className="rounded-2xl bg-white/[0.07] px-3 py-2 text-[11.5px] leading-snug text-white/80">
              <span className="font-bold text-white">Your profile</span> · 🗣️ {game.stats.charisma} · 💰 {formatMoney(game.stats.money)}
              <div className="mt-0.5">{bioLine(game)}</div>
              <div>{photoLine(game)}</div>
            </div>
            <div className="relative min-h-0 flex-1">
              <AnimatePresence custom={dir} initial={false}>
                <ProfileCard key={top.id} p={top} game={game} dir={dir} onSwipe={onSwipe} />
              </AnimatePresence>
            </div>
            <p className="min-h-[34px] px-2 text-center text-[12.5px] leading-snug font-medium text-[#ffd0e0]" aria-live="polite">
              {news ?? 'Swipe right to like, left to pass.'}
            </p>
            <div className="flex items-center justify-center gap-6 pb-1">
              <Tappable onClick={() => onSwipe(false)} aria-label={`Pass on ${CAST[top.id].name}`} className="grid h-14 w-14 place-items-center rounded-full bg-white text-[#b3232f] shadow-lg">
                <X className="h-7 w-7" strokeWidth={3} />
              </Tappable>
              <Tappable onClick={() => onSwipe(true)} aria-label={`Like ${CAST[top.id].name}`} className="grid h-16 w-16 place-items-center rounded-full bg-[#7b2d5b] text-white shadow-lg">
                <Heart className="h-8 w-8" fill="currentColor" />
              </Tappable>
            </div>
          </>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-3xl bg-[#fbf7f2] p-5 text-[#1d1720]">
            <h3 className="font-serif text-[26px] leading-tight font-bold">{d.likesLeft > 0 ? 'That’s everyone for this week' : 'You’re out of likes'}</h3>
            {news && <p className="mt-2 text-[13.5px] text-[#5d5160]">{news}</p>}
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#5d5160]">
              {matches.length
                ? 'New faces next week. Until then, these people are waiting to hear from you:'
                : 'No matches this week. Demo days and networking raise your charisma, and a fuller wallet gets you better photos. New faces next week.'}
            </p>
            <div className="mt-4 grid gap-2">
              {matches.map((m) => (
                <div key={m.id} className="flex items-center gap-3 rounded-2xl border border-[#1d1720]/10 bg-white p-2.5">
                  <Avatar look={CAST_LOOKS[m.id]} size={44} round expression="smile" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-bold">{CAST[m.id].name}</div>
                    <div className="text-[11.5px] text-[#5d5160]">Waits until the end of week {m.expiresWeek}</div>
                  </div>
                  <Tappable
                    onClick={() => (m.opener ? onDate(m.id) : setMatch(m.id))}
                    disabled={!!m.opener && (game.ap < 1 || saidNo(game, m.id))}
                    className="rounded-full bg-[#7b2d5b] px-4 py-2 text-[12.5px] font-bold text-white disabled:opacity-50"
                  >
                    {!m.opener ? 'Say hi' : saidNo(game, m.id) ? 'Not this week' : 'Ask out'}
                  </Tappable>
                </div>
              ))}
            </div>
            <div className="mt-auto pt-5">
              <PlumBtn quiet onClick={onClose}>
                Close the app
              </PlumBtn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
