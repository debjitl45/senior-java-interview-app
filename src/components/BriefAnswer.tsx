import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Eye, MessageSquareQuote } from 'lucide-react';
import type { Question } from '../data/questions';
import { getBrief } from '../data/briefs';
import { CodeBlock, Markdown, Prose } from './ui';

const pad = (n: number) => String(n).padStart(2, '0');

/** Keeps a tap on these controls from also flipping the card they sit on. */
const isolate = (fn: () => void) => (e: React.MouseEvent) => {
  e.stopPropagation();
  fn();
};

/** The three or four points a strong answer covers, numbered in the order you would say them. */
export const KeyPoints: React.FC<{ question: Question; compact?: boolean }> = ({ question, compact }) => {
  const { points } = getBrief(question);
  return (
    <ol className={compact ? 'space-y-1.5' : 'space-y-2.5'}>
      {points.map((p, i) => (
        <li key={i} className="flex gap-3">
          <span
            className={`font-display shrink-0 font-extrabold text-[var(--a)] tabular ${
              compact ? 'text-[13px] leading-5' : 'text-[17px] leading-6'
            }`}
          >
            {pad(i + 1)}
          </span>
          <span
            className={
              compact
                ? 'text-[12px] leading-5 text-[var(--muted)]'
                : 'text-[13.5px] leading-6 text-white/90 md:text-[14.5px]'
            }
          >
            <Prose>{p}</Prose>
          </span>
        </li>
      ))}
    </ol>
  );
};

/** The interviewer's likely follow-ups, each with a short answer — hidden until tapped when practising. */
export const FollowUps: React.FC<{ question: Question; reveal?: boolean }> = ({ question, reveal }) => {
  const { followUps } = getBrief(question);
  const [shown, setShown] = useState<Record<number, boolean>>({});

  return (
    <ul className="space-y-2">
      {question.followUpQuestions.map((f, i) => {
        const answer = followUps[i];
        const open = !reveal || shown[i];
        return (
          <li key={i} className="border-l-2 border-[var(--a-line)] bg-white/[0.025] py-2 pr-3 pl-3">
            <p className="text-[12.5px] leading-relaxed font-semibold text-white">
              <Prose>{f}</Prose>
            </p>
            {answer &&
              (open ? (
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
                  <Prose>{answer}</Prose>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={isolate(() => setShown((s) => ({ ...s, [i]: true })))}
                  className="font-display mt-1.5 inline-flex items-center gap-1.5 text-[12px] font-bold tracking-[0.14em] text-[var(--a)] uppercase transition-colors hover:text-white"
                >
                  <Eye className="h-3.5 w-3.5" /> Show answer
                </button>
              ))}
          </li>
        );
      })}
    </ul>
  );
};

interface BriefAnswerProps {
  question: Question;
  /** 'reveal' hides follow-up answers until tapped (practice); 'open' shows them; 'none' leaves them out. */
  followUps?: 'reveal' | 'open' | 'none';
  /** Offer the full write-up and code behind a toggle. */
  deepDive?: boolean;
}

/** The short model answer: key points, then follow-ups, with the deep dive one tap away. */
export const BriefAnswer: React.FC<BriefAnswerProps> = ({ question, followUps = 'reveal', deepDive = false }) => {
  const [deep, setDeep] = useState(false);

  return (
    <div className="space-y-5">
      <div>
        <div className="eyebrow mb-2.5">Key points</div>
        <KeyPoints question={question} />
      </div>

      {followUps !== 'none' && question.followUpQuestions.length > 0 && (
        <div>
          <div className="eyebrow mb-2 flex items-center gap-1.5">
            <MessageSquareQuote className="h-3.5 w-3.5" /> Then they’ll ask
          </div>
          <FollowUps key={question.id} question={question} reveal={followUps === 'reveal'} />
        </div>
      )}

      {deepDive && (
        <div className="border-t border-white/[0.07] pt-3">
          <button
            type="button"
            onClick={isolate(() => setDeep((d) => !d))}
            aria-expanded={deep}
            className="font-display flex w-full items-center justify-between text-left text-[13px] font-bold tracking-[0.16em] text-[var(--muted)] uppercase transition-colors hover:text-white"
          >
            <span>{deep ? 'Hide the deep dive' : 'Read the full deep dive'}</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${deep ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence initial={false}>
            {deep && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="space-y-3 pt-3">
                  <Markdown text={question.idealAnswer} />
                  {question.codeSnippet && <CodeBlock code={question.codeSnippet} label="java" />}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
