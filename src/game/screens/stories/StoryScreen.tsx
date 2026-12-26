import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, SkipForward } from 'lucide-react';
import type { StatEffects, StoryCue } from '../../types';
import { getStory, type Moment } from '../../data/stories';
import { Btn, DeltaChips, useHotkeys } from '../../kit';
import type { GameActions } from '../../useGame';
import { ComicStrip } from '../../comic/Panel';
import { beatStrip, fillFor } from '../../comic/beats';

interface Props {
  cue: StoryCue;
  actions: GameActions;
  onClose: () => void;
}

const GRADE: Record<Moment['options'][number]['grade'], { label: string; color: string }> = {
  good: { label: 'Nice one', color: 'text-emerald-300' },
  okay: { label: 'Could be worse', color: 'text-amber-200' },
  bad: { label: 'Ouch', color: 'text-rose-300' },
};

const addUp = (a: StatEffects, b: StatEffects = {}): StatEffects => {
  const out: StatEffects = { ...a };
  for (const k of Object.keys(b) as (keyof StatEffects)[]) out[k] = Math.round(((out[k] ?? 0) + (b[k] ?? 0)) * 10) / 10;
  return out;
};

/**
 * A short photo comic for something that has just happened: a date, a "no", a day off, a weekly
 * chance. The result is already saved; there may be one small choice to make on the way.
 */
export const StoryScreen: React.FC<Props> = ({ cue, actions, onClose }) => {
  const story = getStory(cue.id);
  const root = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [skip, setSkip] = useState(false);
  const [opened, setOpened] = useState(false);
  const [picked, setPicked] = useState<{ index: number; applied: StatEffects } | null>(null);
  const [closed, setClosed] = useState(false);

  const fill = useMemo(() => fillFor(cue), [cue]);
  const moment = story?.moment;
  const choice = picked && moment ? moment.options[picked.index] : null;
  const opening = useMemo(() => beatStrip(story?.beats ?? [], cue, 'a'), [story, cue]);
  const closing = useMemo(() => (choice ? beatStrip([choice.beat, ...(story?.end ?? [])], cue, 'b') : []), [choice, story, cue]);
  const finished = moment ? closed : opened;

  // New panels land at the bottom: keep the latest one in view.
  useEffect(() => {
    const el = root.current;
    const content = page.current;
    if (!el || !content || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }));
    ro.observe(content);
    return () => ro.disconnect();
  }, []);

  const pick = (index: number) => {
    if (!moment || picked || !moment.options[index]) return;
    const applied = actions.chooseMoment(cue.id, index);
    setSkip(false);
    setPicked({ index, applied });
  };

  useHotkeys((e) => {
    const n = Number(e.key);
    if (opened && !picked && n >= 1) return pick(n - 1);
    if (e.key !== 'Enter' || (e.target as HTMLElement | null)?.tagName === 'BUTTON') return;
    if (finished) onClose();
    else if (!opened || picked) setSkip(true);
  });

  if (!story) return null;
  const reading = !opened || (!!picked && !closed);

  return (
    <div ref={root} className="ops-root pt-safe pb-safe fixed inset-0 z-[95] overflow-x-hidden overflow-y-auto text-[var(--text)]" role="dialog" aria-modal="true" aria-label={fill(story.title)}>
      <div ref={page} className="mx-auto max-w-2xl px-3 pt-4 pb-28 sm:px-4">
        <header className="mb-3 text-center">
          <h2 className="text-[26px] leading-tight text-[#f3ead2] md:text-[32px]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            {fill(story.title)}
          </h2>
          <p className="font-type mt-1 text-[12px] text-[#ece3c8]/70">{fill(story.place)}</p>
        </header>

        <ComicStrip items={opening} skip={skip || opened} onDone={() => setOpened(true)} />

        {opened && moment && !picked && (
          <section className="fade-in mt-3">
            <p className="font-comic mb-2 text-center text-[19px] leading-tight font-bold text-[#f3d36b]">{fill(moment.ask)}</p>
            <div className="space-y-2">
              {moment.options.map((o, i) => (
                <button key={o.text} className="ops-option" onClick={() => pick(i)}>
                  <span className="font-comic mt-px w-4 shrink-0 text-[15px] font-black text-[var(--kbc-gold)]">{i + 1}</span>
                  <span className="text-[13.5px] leading-snug text-white">{fill(o.text)}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {choice && (
          <>
            <p className="font-type mx-auto my-3 max-w-lg text-center text-[13px] text-[#ece3c8]">
              <span className={`font-bold ${GRADE[choice.grade].color}`}>{GRADE[choice.grade].label}.</span> {fill(choice.text)}
            </p>
            <ComicStrip items={closing} skip={skip} onDone={() => setClosed(true)} />
          </>
        )}

        {finished && (
          <section className="ops-frame fade-in mt-3 p-3.5 text-center" role="status">
            {cue.news && <p className="mb-2 text-[13.5px] font-semibold text-white">{cue.news}</p>}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <DeltaChips effects={addUp(cue.effects, picked?.applied)} />
              {!!cue.xp && <span className="rounded-md bg-sky-400/12 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">+{cue.xp} XP</span>}
            </div>
          </section>
        )}
      </div>

      <footer className="pb-safe fixed inset-x-0 bottom-0 z-10 border-t border-white/[0.07] bg-black/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl items-center justify-end gap-3 px-4 py-3">
          {finished ? (
            <Btn variant="gold" onClick={onClose} className="w-full px-5 py-3 text-sm sm:w-auto" autoFocus>
              Back to the week <ArrowRight className="h-4 w-4" />
            </Btn>
          ) : reading ? (
            <Btn variant="ghost" onClick={() => setSkip(true)} className="px-4 py-2.5 text-xs">
              <SkipForward className="h-4 w-4" /> Show the whole page
            </Btn>
          ) : (
            <span className="py-2 text-[12px] text-[var(--muted)]">Your move, Sachin.</span>
          )}
        </div>
      </footer>
    </div>
  );
};
