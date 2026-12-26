import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import type { AchievementId } from '../types';
import { ACHIEVEMENTS, ACHIEVEMENT_IDS } from '../data/achievements';
import { withHer } from '../engine';
import { celebrate } from '../../components/ui';

const POPUP_MS = 5200;
/** The ones that deserve confetti. Nobody throws any for a cancelled wedding. */
const QUIET: AchievementId[] = ['called_off'];

/** Every achievement as a medal: the ones he has, and a hint for the ones he doesn't. */
export const AchievementShelf: React.FC<{ title: string; got: readonly AchievementId[]; her?: string }> = ({ title, got, her = 'The one' }) => (
  <section className="card p-4">
    <div className="flex items-center justify-between gap-2">
      <div className="eyebrow">{title}</div>
      <div className="text-[11px] font-bold text-white tabular">
        {got.length}/{ACHIEVEMENT_IDS.length}
      </div>
    </div>
    <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      {ACHIEVEMENT_IDS.map((id) => {
        const a = ACHIEVEMENTS[id];
        const has = got.includes(id);
        return (
          <li key={id} className={`flex items-center gap-3 rounded-xl border p-2.5 ${has ? 'border-amber-300/30 bg-amber-300/[0.07]' : 'border-dashed border-white/[0.08]'}`}>
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg ${has ? 'bg-amber-300/15' : 'bg-white/[0.03] text-[13px] text-[var(--dim)]'}`} aria-hidden>
              {has ? a.emoji : '?'}
            </span>
            <span className="min-w-0">
              <span className={`block text-[12.5px] font-bold ${has ? 'text-white' : 'text-[var(--muted)]'}`}>{a.title}</span>
              <span className="block text-[11px] leading-snug text-[var(--dim)]">{has ? withHer(a.text, her) : a.hint}</span>
            </span>
          </li>
        );
      })}
    </ul>
  </section>
);

/** "Achievement unlocked", at the top of the screen for a few seconds. A tap closes it. */
export const AchievementPopup: React.FC<{ id: AchievementId; her: string; onDone: () => void }> = ({ id, her, onDone }) => {
  const a = ACHIEVEMENTS[id];
  useEffect(() => {
    if (!QUIET.includes(id)) celebrate(id === 'just_married' ? 'big' : 'small');
    const t = setTimeout(onDone, POPUP_MS);
    return () => clearTimeout(t);
  }, [id, onDone]);
  return (
    <motion.button
      type="button"
      onClick={onDone}
      role="status"
      className="fixed inset-x-0 top-[calc(env(safe-area-inset-top)+12px)] z-[97] mx-auto flex w-[min(100%-24px,400px)] items-center gap-3 rounded-2xl border border-amber-300/50 bg-[#1b1408]/95 p-3 text-left shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur"
      initial={{ opacity: 0, y: -28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-300/15 text-[26px]" aria-hidden>
        {a.emoji}
      </span>
      <span className="min-w-0">
        <span className="block text-[10.5px] font-bold tracking-widest text-amber-300 uppercase">Achievement unlocked</span>
        <span className="block text-[15px] font-black text-white">{a.title}</span>
        <span className="block text-[12px] leading-snug text-[var(--muted)]">{withHer(a.text, her)}</span>
      </span>
    </motion.button>
  );
};
