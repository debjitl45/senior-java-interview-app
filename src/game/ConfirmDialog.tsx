import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Btn } from './kit';

export interface ConfirmOptions {
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
}

export const ConfirmDialog: React.FC<{ state: ConfirmOptions | null; onClose: () => void }> = ({ state, onClose }) => {
  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state, onClose]);

  return (
    <AnimatePresence>
      {state && (
        <motion.div
          className="fixed inset-0 z-[95] grid place-items-center bg-black/65 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="rpg-confirm-title"
            aria-describedby="rpg-confirm-body"
            className="card w-full max-w-sm p-5"
            style={{ background: 'rgba(18, 16, 31, 0.98)' }}
            initial={{ scale: 0.95, y: 8 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.97, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="rpg-confirm-title" className="font-display text-base font-bold text-white">
              {state.title}
            </h3>
            <p id="rpg-confirm-body" className="mt-2 text-[13px] leading-relaxed text-[var(--muted)]">
              {state.body}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Btn variant="ghost" onClick={onClose} className="py-2.5 text-xs" autoFocus>
                Cancel
              </Btn>
              <Btn
                variant={state.danger ? 'danger' : 'primary'}
                onClick={() => {
                  state.onConfirm();
                  onClose();
                }}
                className="py-2.5 text-xs"
              >
                {state.confirmLabel}
              </Btn>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
