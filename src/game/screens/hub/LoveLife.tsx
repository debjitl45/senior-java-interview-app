import React, { useState } from 'react';
import { Heart, HeartCrack, RotateCw } from 'lucide-react';
import type { CastId, GameState } from '../../types';
import { CAST } from '../../data/cast';
import { APP_NAME, APP_TAGLINE, NOT_FOUND_LINES } from '../../data/dating';
import { ACTIVITIES, FIRST_DATE_PLANS, WEDDINGS, type WeddingKind } from '../../data/progression';
import { DATES_PER_WEEK, WEDDING_AFTER, appUnlocked, canAfford, canMarry, canPropose, canSwipe, datesThisWeek, datingOf, deckOpen, engaged, engagedSince, formatMoney, heartbroken, loveStage, married, missedDate, moodLabel, openMatches, partnerId, priceOf, proposalDue, romanceActive, saidNo, weddingDue, yesChance } from '../../engine';
import { Btn } from '../../kit';
import { Avatar } from '../../comic/Panel';
import { CAST_LOOKS } from '../../comic/people';
import { Tappable } from '../../../components/ui';
import { bioLine, photoLine } from '../dating/SwipeScreen';
import { BusyMeme } from './BusyMeme';

interface Props {
  game: GameState;
  /** Date night with the current partner. */
  onDate: () => void;
  /** Opens the app; `match` goes straight to that chat. */
  onApp: (match: CastId | null) => void;
  onFirstDate: (id: CastId) => void;
  onBreakUp: () => void;
  onPropose: () => void;
  onMarry: (kind: WeddingKind) => void;
  /** He retried often enough to find the app. */
  onUnlock: () => void;
}

const PLANS = ACTIVITIES.date.plans!;
const WEDDING_KINDS = Object.keys(WEDDINGS) as WeddingKind[];

/** The line under the hearts: what comes next for the two of them. */
const nextStep = (g: GameState): { text: string; soon?: boolean } => {
  if (married(g)) return { text: '💒 Husband and wife. She has your hoodie, legally.' };
  if (weddingDue(g)) return { text: '💒 This weekend: both families, one priest, one calendar.', soon: true };
  if (canMarry(g)) return { text: '💍 The date is yours to set. She won’t wait forever.', soon: true };
  if (engaged(g)) {
    const left = Math.max(1, engagedSince(g) + WEDDING_AFTER - g.week);
    return { text: `💍 Engaged. The families meet in ${left} week${left === 1 ? '' : 's'} to talk about the wedding.` };
  }
  if (canPropose(g)) return { text: '💍 Romance is at 100, and so is your heart rate.', soon: true };
  if (proposalDue(g)) return { text: '💍 Something is going to happen this weekend. Wear a clean shirt.', soon: true };
  return { text: 'At 100, there’s a question to ask. 💍' };
};

/** No partner and no app yet: an error page. Retrying it to the end is the Easter egg. */
const NotFound: React.FC<{ onUnlock: () => void }> = ({ onUnlock }) => {
  const [tries, setTries] = useState(0);
  const line = NOT_FOUND_LINES[tries];
  const retry = () => (tries + 1 < NOT_FOUND_LINES.length ? setTries(tries + 1) : onUnlock());
  return (
    <div className="card flex items-center gap-3 p-3.5">
      <HeartCrack className="h-8 w-8 shrink-0 text-[var(--dim)]" aria-hidden />
      <div className="min-w-0 flex-1" aria-live="polite">
        <div className="font-mono text-[12px] font-bold text-rose-200">{line.code}</div>
        <p className="mt-0.5 text-[12px] leading-snug text-[var(--muted)]">{line.text}</p>
      </div>
      <Tappable onClick={retry} className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/[0.09] bg-white/[0.04] px-3 py-2.5 font-mono text-[11.5px] text-[var(--muted)] hover:text-white">
        <RotateCw className="h-3.5 w-3.5" /> Retry
      </Tappable>
    </div>
  );
};

/** The love life on the hub: the dating app while single (once he has it), the relationship after that. */
export const LoveLife: React.FC<Props> = ({ game, onDate, onApp, onFirstDate, onBreakUp, onPropose, onMarry, onUnlock }) => {
  const noAp = game.ap < 1;
  const cheapest = formatMoney(priceOf(game, (romanceActive(game) ? PLANS : FIRST_DATE_PLANS)[0].cost));
  const broke = !canAfford(game, (romanceActive(game) ? PLANS : FIRST_DATE_PLANS)[0].cost);
  const dateLabel = broke ? `Too broke · needs ${cheapest}` : `from ${cheapest}`;

  let body: React.ReactNode;
  let aside = `Up to ${DATES_PER_WEEK} dates a week`;
  if (!romanceActive(game) && !appUnlocked(game)) {
    aside = 'Status: single';
    body = <NotFound onUnlock={onUnlock} />;
  } else if (romanceActive(game)) {
    const her = CAST[partnerId(game)];
    const dates = datesThisWeek(game);
    const full = dates >= DATES_PER_WEEK;
    const no = saidNo(game, her.id);
    const drop = missedDate(game);
    const next = nextStep(game);
    body = (
      <div className="card card-accent p-3.5" data-accent="rose">
        <div className="flex items-center gap-3">
          <Avatar look={CAST_LOOKS[her.id]} size={52} round expression={game.stats.romance >= 25 ? 'smile' : 'disappointed'} />
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-bold text-white">{her.name}</div>
            <div className="text-[11.5px] text-[var(--muted)]">{her.role}</div>
            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11.5px] font-bold">
              <span className="text-rose-200">{loveStage(game)}</span>
              <span className="text-white tabular">❤️ {game.stats.romance}/100</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
              <div className="h-full rounded-full bg-rose-400 transition-[width] duration-700" style={{ width: `${game.stats.romance}%` }} />
            </div>
          </div>
        </div>
        <p className={`mt-2.5 text-[12px] ${next.soon ? 'font-bold text-amber-200' : 'text-[var(--muted)]'}`}>{next.text}</p>
        {canPropose(game) && (
          <Btn variant="gold" onClick={onPropose} className="mt-2.5 w-full py-2.5 text-xs">
            Ask {her.name} to marry you
          </Btn>
        )}
        {canMarry(game) && (
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {WEDDING_KINDS.map((k) => (
              <Btn key={k} variant={canAfford(game, WEDDINGS[k].cost) ? 'gold' : 'ghost'} onClick={() => onMarry(k)} className="py-2.5 text-xs">
                {WEDDINGS[k].name} · {WEDDINGS[k].cost ? formatMoney(priceOf(game, WEDDINGS[k].cost)) : 'free'}
              </Btn>
            ))}
          </div>
        )}
        {no && <BusyMeme game={game} />}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className={`text-[12px] ${dates ? 'text-emerald-200' : 'text-[var(--muted)]'}`}>
            {dates
              ? `You two went out this week${dates > 1 ? ` ×${dates}` : ''} ✓`
              : no
                ? 'She’s busy this week. You asked, so Romance won’t drop.'
                : drop
                  ? `No date yet: Romance −${drop} when the week ends`
                  : 'No date yet. Romance won’t drop.'}
          </span>
          <Btn variant={broke || full || no ? 'ghost' : 'primary'} onClick={onDate} disabled={noAp || full || no} className="px-3.5 py-2 text-xs">
            {full ? 'Two dates is the weekly limit' : no ? 'Ask again next week' : `${ACTIVITIES.date.name} · ${dateLabel}`}
          </Btn>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2">
          <span className="text-[11.5px] text-[var(--dim)]">{full || no ? '' : `${dates ? 'A second date? ' : ''}${moodLabel(yesChance(game))}`}</span>
          {!married(game) && (
            <Tappable onClick={onBreakUp} className="-mr-2 rounded-lg px-2 py-1.5 text-[11.5px] font-semibold text-[var(--muted)] hover:text-rose-200">
              {engaged(game) ? 'Call off the wedding' : 'Break up'}
            </Tappable>
          )}
        </div>
      </div>
    );
  } else {
    const d = datingOf(game);
    const resume = deckOpen(game);
    const matches = openMatches(game);
    body = (
      <div className="card p-3.5">
        <div className="flex items-start gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#7b2d5b] font-serif text-[26px] font-bold text-white" aria-hidden>
            U
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[13.5px] font-bold text-white">
              {APP_NAME} <span className="font-medium text-[var(--dim)]">· {APP_TAGLINE}</span>
            </div>
            <p className="mt-0.5 text-[12px] leading-relaxed text-[var(--muted)]">
              Matches depend on your charisma and your savings. {bioLine(game)} {photoLine(game)}
            </p>
          </div>
        </div>
        <Btn onClick={() => onApp(null)} disabled={!resume && (noAp || !canSwipe(game))} className="mt-3 w-full py-2.5 text-xs">
          {resume ? `Keep swiping · ${d.likesLeft} like${d.likesLeft === 1 ? '' : 's'} left` : canSwipe(game) ? 'Start swiping · 1 AP' : 'Out of likes · new faces next week'}
        </Btn>
        {matches.some((m) => saidNo(game, m.id)) && <BusyMeme game={game} />}
        {matches.length > 0 && (
          <ul className="mt-3 space-y-2 border-t border-white/[0.07] pt-3">
            {matches.map((m) => (
              <li key={m.id} className="flex items-center gap-3">
                <Avatar look={CAST_LOOKS[m.id]} size={40} round expression="smile" />
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-bold text-white">{CAST[m.id].name}</div>
                  <div className="text-[11.5px] text-[var(--muted)]">
                    {m.expiresWeek <= game.week ? 'This is the last week she’ll wait' : `Waits until the end of week ${m.expiresWeek}`}
                  </div>
                </div>
                {m.opener ? (
                  <Btn variant={broke || saidNo(game, m.id) ? 'ghost' : 'primary'} onClick={() => onFirstDate(m.id)} disabled={noAp || saidNo(game, m.id)} className="px-3 py-2 text-xs">
                    {saidNo(game, m.id) ? 'Not this week' : broke ? `Needs ${cheapest}` : 'Ask her out'}
                  </Btn>
                ) : (
                  <Btn variant="ghost" onClick={() => onApp(m.id)} className="px-3 py-2 text-xs">
                    Say hi
                  </Btn>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <section>
      {heartbroken(game) && (
        <p className="mb-2.5 rounded-xl border border-rose-400/25 bg-rose-400/[0.07] px-3 py-2 text-[12px] text-rose-100">
          💔 Heartbroken until week {game.love!.heartbrokenUntil}: one action point less, and every week takes something out of him.
        </p>
      )}
      <div className="mb-2.5 flex items-end justify-between gap-2">
        <h3 className="font-display flex items-center gap-2 text-sm font-bold text-white">
          <Heart className="h-4 w-4 text-rose-300" /> Love life
        </h3>
        <span className="text-[11px] text-[var(--dim)]">{aside}</span>
      </div>
      {body}
    </section>
  );
};
