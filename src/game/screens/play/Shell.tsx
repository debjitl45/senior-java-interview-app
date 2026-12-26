import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { GameState, Opportunity } from '../../types';
import type { Stars } from '../../data/missions';
import { adjustEffects } from '../../engine';
import { DeltaChips } from '../../kit';

export interface PlayProps {
  opp: Opportunity;
  game: GameState;
  /** Ends it: spends the action point and pays for the stars. `played` is what came up. */
  onCollect: (stars: Stars, played: string[]) => void;
  onLeave: () => void;
}

interface ShellProps {
  label: string;
  title: string;
  onLeave: () => void;
  /** Changes when a new page starts, so it opens at the top. */
  page: string | number;
  header?: React.ReactNode;
  /** Next to the leave button. */
  aside?: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
  children: React.ReactNode;
}

/** The full-screen frame around a played chance: a title bar, the page, and a thumb-high footer. */
export const Shell: React.FC<ShellProps> = ({ label, title, onLeave, page, header, aside, footer, wide, children }) => {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    root.current?.scrollTo({ top: 0 });
  }, [page]);
  const width = wide ? 'max-w-4xl' : 'max-w-3xl';
  return (
    <div ref={root} className="ops-root pt-safe pb-safe fixed inset-0 z-[90] overflow-x-hidden overflow-y-auto text-[var(--text)]" role="dialog" aria-modal="true" aria-label={title}>
      <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-black/80 backdrop-blur-xl">
        <div className={`mx-auto flex ${width} items-center gap-3 px-4 py-2.5`}>
          <div className="min-w-0 flex-1">
            <div className="ops-label truncate">{label}</div>
            <div className="font-comic truncate text-[16px] leading-tight font-bold tracking-wide text-white">{title}</div>
          </div>
          {aside}
          <button onClick={onLeave} className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-white/10 text-[var(--muted)] hover:text-white" aria-label="Leave" title="Leave">
            <X className="h-4 w-4" />
          </button>
        </div>
        {header && <div className={`mx-auto ${width} px-4 pb-2.5`}>{header}</div>}
      </header>
      <main className={`mx-auto ${width} space-y-4 px-3 py-4 pb-28 sm:px-4`}>{children}</main>
      {footer && (
        <footer className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-white/[0.07] bg-black/80 backdrop-blur-xl">
          <div className={`mx-auto flex ${width} items-center justify-between gap-3 px-4 py-3`}>{footer}</div>
        </footer>
      )}
    </div>
  );
};

/** What each result pays, best first, or just the one that was earned. */
export const Rewards: React.FC<{ opp: Opportunity; game: GameState; stars?: Stars; extra?: React.ReactNode }> = ({ opp, game, stars, extra }) => {
  const xp = (s: number) => Math.round((opp.xp * (s + 1)) / 3);
  const pay = (s: Stars) => adjustEffects(game, opp.rewards?.[s] ?? opp.effects);
  if (stars !== undefined) {
    return (
      <div className="ops-frame p-4 text-center">
        <div className="ops-label mb-2">Rewards</div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <DeltaChips effects={pay(stars)} />
          <span className="rounded-md bg-sky-400/12 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">+{xp(stars)} XP</span>
        </div>
        {extra && <div className="mt-2 text-[12px] text-amber-200">{extra}</div>}
      </div>
    );
  }
  return (
    <div className="ops-frame grid gap-2 p-4 sm:grid-cols-3">
      {([3, 2, 1] as Stars[]).map((s) => (
        <div key={s} className="flex items-center gap-3 sm:block">
          <div className="w-11 text-[13px] text-[var(--kbc-gold)] sm:mb-1">{'★'.repeat(s)}</div>
          <DeltaChips effects={pay(s)} />
        </div>
      ))}
    </div>
  );
};

export const StarRow: React.FC<{ stars: number; size?: string }> = ({ stars, size = 'text-4xl' }) => (
  <div className={`flex justify-center gap-1.5 ${size}`} aria-label={`${stars} of 3 stars`}>
    {[1, 2, 3].map((n) => (
      <span key={n} className={n <= stars ? 'text-[var(--kbc-gold)] drop-shadow-[0_0_10px_rgba(245,197,66,0.55)]' : 'text-white/15'}>
        ★
      </span>
    ))}
  </div>
);
