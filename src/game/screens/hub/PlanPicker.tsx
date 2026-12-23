import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Activity, GameState } from '../../types';
import { adjustEffects, canAfford, formatMoney, priceOf, weeksToPayday } from '../../engine';
import { DeltaChips, useHotkeys } from '../../kit';
import { Tappable } from '../../../components/ui';

interface Props {
  activity: Activity;
  game: GameState;
  /** Also called for plans Sachin can't pay for: the engine answers those with a joke. */
  onPick: (planId: string) => void;
  onClose: () => void;
}

/** "Which date can we afford?" — priced plans for an activity, checked against the wallet. */
export const PlanPicker: React.FC<Props> = ({ activity, game, onPick, onClose }) => {
  const plans = activity.plans ?? [];
  const payday = weeksToPayday(game);

  useHotkeys((e) => {
    if (e.key === 'Escape') onClose();
    const p = plans[Number(e.key) - 1];
    if (p) onPick(p.id);
  });

  return (
    <motion.div
      className="fixed inset-0 z-[93] grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-title"
        className="card w-full max-w-md p-5"
        style={{ background: 'rgba(18, 16, 31, 0.98)' }}
        initial={{ scale: 0.95, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="plan-title" className="font-display text-lg font-bold text-white">
              {activity.emoji} {activity.name}
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              You have <strong className={game.stats.money > 0 ? 'text-emerald-300' : 'text-rose-300'}>{formatMoney(game.stats.money)}</strong> · payday in {payday} week
              {payday === 1 ? '' : 's'}
            </p>
          </div>
          <Tappable onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.09] bg-white/[0.04] text-[var(--muted)] hover:text-white">
            <X className="h-4 w-4" />
          </Tappable>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5">
          {plans.map((p, i) => {
            const ok = canAfford(game, p.cost);
            return (
              <Tappable
                key={p.id}
                onClick={() => onPick(p.id)}
                autoFocus={i === 0}
                className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                  ok ? 'border-white/[0.09] bg-white/[0.04] hover:border-rose-300/50 hover:bg-rose-300/[0.07]' : 'border-dashed border-white/[0.09] bg-transparent'
                }`}
              >
                <span className={`text-2xl leading-none ${ok ? '' : 'opacity-40 grayscale'}`} aria-hidden>
                  {p.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className={`text-[13.5px] font-bold ${ok ? 'text-white' : 'text-[var(--muted)]'}`}>{p.name}</span>
                    <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-black tabular ${ok ? 'bg-emerald-400/12 text-emerald-200' : 'bg-rose-400/12 text-rose-200'}`}>
                      {formatMoney(priceOf(game, p.cost))}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-[var(--muted)]">{p.desc}</span>
                  {ok ? <DeltaChips effects={adjustEffects(game, p.effects)} className="mt-2" /> : <span className="mt-2 block text-[11px] font-bold text-rose-300">Out of budget</span>}
                </span>
              </Tappable>
            );
          })}
        </div>
        <p className="mt-3 text-center text-[11px] text-[var(--dim)]">Costs 1 AP · changing your mind is free</p>
      </motion.div>
    </motion.div>
  );
};
