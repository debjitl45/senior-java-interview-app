import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { MENTOR_BUGS, MENTOR_CHATS, MENTOR_LINES, type MentorChat } from '../../data/play/mentor';
import { dealFresh, newSeed, seeded, stableShuffle, starsForShare } from '../../engine';
import { Btn, useHotkeys } from '../../kit';
import type { Expression } from '../../comic/Bust';
import { Panel } from '../../comic/Panel';
import { CAST_LOOKS, SACHIN_LOOK } from '../../comic/people';
import type { SceneKind } from '../../comic/scenes';
import type { ConfirmOptions } from '../../ConfirmDialog';
import { CodeEditor } from './CodeEditor';
import { Rewards, Shell, StarRow, type PlayProps } from './Shell';

const CHATS = 3;
const WORTH = { good: 1, okay: 0.5, bad: 0 } as const;
const MAX_POINTS = CHATS + 2;
const TAG = { good: ['He learned it', 'text-emerald-300'], okay: ['You did it for him', 'text-amber-300'], bad: ['Funny. For you', 'text-rose-300'] } as const;
const STAMP = [
  ['Still drowning', 'text-rose-300'],
  ['Unstuck, for now', 'text-amber-300'],
  ['He’s got this', 'text-emerald-300'],
  ['Legend of the bay', 'text-emerald-300'],
] as const;

/** Tanmay across the desk, over Sachin's shoulder. */
const Desk: React.FC<{ scene: SceneKind; face: Expression; line: string; lineKey: string; caption?: string }> = ({ scene, face, line, lineKey, caption }) => (
  <div className="comic-page">
    <Panel
      key={lineKey}
      typing
      scene={scene}
      opts={{ seed: 'tanmay' }}
      ratio="16 / 8.5"
      actors={[
        { look: CAST_LOOKS.tanmay, expression: face, side: 'right', size: caption ? 0.74 : 0.95 },
        { look: SACHIN_LOOK, side: 'left', back: true, size: caption ? 0.6 : 0.74 },
      ]}
      lettering={[...(caption ? [{ kind: 'caption' as const, text: caption }] : []), { kind: 'balloon', text: line, from: 'right' }]}
    />
  </div>
);

/** How sure of himself Tanmay looks, from 0 to 1. */
const Confidence: React.FC<{ value: number }> = ({ value }) => {
  const label = value < 0.25 ? 'Drafting a resignation' : value < 0.5 ? 'Googling quietly' : value < 0.8 ? 'Sitting up straight' : 'Offering to help others';
  return (
    <div>
      <div className="flex justify-between text-[11px] font-bold">
        <span className="text-[var(--dim)]">Tanmay’s confidence</span>
        <span className="text-white">{label}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-rose-400 via-amber-300 to-emerald-400" initial={false} animate={{ width: `${Math.max(5, value * 100)}%` }} />
      </div>
    </div>
  );
};

/** An afternoon with the intern: three questions he was afraid to ask, and one bug to find together. */
export const MentorTanmay: React.FC<PlayProps & { askConfirm: (o: ConfirmOptions) => void }> = ({ opp, game, onCollect, onLeave, askConfirm }) => {
  const [{ chats, bug }] = useState(() => {
    const rng = seeded(newSeed());
    return { chats: dealFresh(MENTOR_CHATS, game.seen.games, CHATS, rng), bug: dealFresh(MENTOR_BUGS, game.seen.games, 1, rng)[0] };
  });
  /** -1 is the hello, then the questions, the bug and the goodbye. */
  const [at, setAt] = useState(-1);
  const [picks, setPicks] = useState<MentorChat['options'][number][]>([]);
  const [found, setFound] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);

  const chat = at >= 0 && at < CHATS ? chats[at] : undefined;
  const pick = picks[at];
  const options = useMemo(() => (chat ? stableShuffle(chat.options, `${chat.id}:${game.week}`) : []), [chat, game.week]);
  const onBug = at === CHATS;
  const done = at > CHATS;

  const points = picks.reduce((n, p) => n + WORTH[p.grade], 0) + (found === null ? 0 : [2, 1, 0.5][Math.min(found, 2)]);
  const stars = starsForShare(points / MAX_POINTS);
  const confidence = Math.min(1, 0.12 + (points / MAX_POINTS) * 0.88);
  const collect = () => onCollect(stars, [...chats.map((c) => c.id), bug.id]);

  const choose = (o: MentorChat['options'][number]) => {
    if (chat && !pick) setPicks([...picks, o]);
  };
  const next = () => setAt(at + 1);

  useHotkeys((e) => {
    const o = options[Number(e.key) - 1];
    if (o) choose(o);
  });

  const leave = () =>
    at < 0
      ? onLeave()
      : done
        ? collect()
        : askConfirm({ title: 'Leave Tanmay to it?', body: 'You keep your action point, but earn nothing. He’ll say it’s fine. It won’t be.', confirmLabel: 'Leave', danger: true, onConfirm: onLeave });

  const footer =
    at < 0 ? (
      <>
        <span className="text-[11.5px] text-[var(--muted)]">Costs 1 AP when you finish · leaving is free</span>
        <Btn variant="gold" onClick={next} className="shrink-0 px-5 py-3 text-sm">
          Pull up a chair <ArrowRight className="h-4 w-4" />
        </Btn>
      </>
    ) : done ? (
      <>
        <StarRow stars={stars} size="text-xl" />
        <Btn variant="gold" onClick={collect} className="shrink-0 px-5 py-3 text-sm" autoFocus>
          Back to your desk <ArrowRight className="h-4 w-4" />
        </Btn>
      </>
    ) : (
      <>
        <span className="text-[11.5px] text-[var(--muted)]">{chat ? (pick ? '' : 'What do you say?') : found === null ? 'Tap the line with the bug' : ''}</span>
        <Btn variant={pick || found !== null ? 'gold' : 'ghost'} onClick={next} disabled={chat ? !pick : found === null} className="shrink-0 px-5 py-3 text-sm">
          {chat ? (at + 1 < CHATS ? 'Next question' : 'Look at his code') : 'Call it a day'} <ArrowRight className="h-4 w-4" />
        </Btn>
      </>
    );

  const end = MENTOR_LINES.ends[stars];

  return (
    <Shell
      label={at < 0 ? 'Help the intern' : chat ? `Question ${at + 1} of ${CHATS}` : onBug ? 'One bug, together' : 'End of the afternoon'}
      title={done ? 'Tanmay, five o’clock' : 'An afternoon with Tanmay'}
      page={at}
      onLeave={leave}
      header={at >= 0 && <Confidence value={confidence} />}
      footer={footer}
      wide
    >
      {at < 0 && (
        <>
          <Desk scene="office" face="worried" line={MENTOR_LINES.hello} lineKey="hello" caption={MENTOR_LINES.arrive} />
          <Rewards opp={opp} game={game} />
        </>
      )}

      {chat && (
        <>
          <Desk scene={chat.scene} face={pick ? pick.face : chat.face} line={pick ? pick.reply : chat.ask} lineKey={`${chat.id}-${pick ? 'b' : 'a'}`} />
          <div className="space-y-2">
            {options.map((o, i) => (
              <button key={o.text} className="ops-option" data-state={!pick ? undefined : o !== pick ? 'dim' : { good: 'correct', okay: 'partial', bad: 'wrong' }[o.grade]} disabled={!!pick} onClick={() => choose(o)}>
                <span className="font-comic mt-px w-4 shrink-0 text-[15px] font-black text-[var(--kbc-gold)]">{i + 1}</span>
                <span className="text-[13.5px] leading-snug text-white">
                  {o.text}
                  {o === pick && <span className={`mt-1 block text-[12px] font-bold ${TAG[o.grade][1]}`}>{TAG[o.grade][0]}</span>}
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {onBug && (
        <>
          <Desk
            scene="desk"
            face={found !== null ? 'surprised' : misses ? 'worried' : 'neutral'}
            line={found !== null ? `${MENTOR_LINES.found} ${bug.reply}` : misses ? MENTOR_LINES.miss[Math.min(misses, MENTOR_LINES.miss.length) - 1] : bug.ask}
            lineKey={`bug-${found !== null ? 'found' : misses}`}
          />
          <CodeEditor
            file={bug.file}
            project="tanmay-laptop"
            branch="tanmay/pls-work"
            files={[bug.file, 'Test.java', 'Test2.java', 'TestFinal.java']}
            code={bug.code}
            bug={bug.bug}
            onMiss={() => setMisses((m) => m + 1)}
            onFound={setFound}
            status="11 tabs open"
          />
          {found !== null && (
            <p className="fade-in rounded-lg border border-emerald-400/30 bg-emerald-400/[0.08] p-3.5 text-[13.5px] leading-relaxed text-white" role="status">
              <strong className="text-emerald-300">Line {bug.bug + 1}. </strong>
              {bug.why}
            </p>
          )}
        </>
      )}

      {done && (
        <>
          <div className="pt-2 text-center">
            <span className={`ops-stamp text-[28px] md:text-[38px] ${STAMP[stars][1]}`}>{STAMP[stars][0]}</span>
          </div>
          <Desk scene="pantry" face={end.face} line={end.line} lineKey="end" caption={end.cap} />
          <Rewards opp={opp} game={game} stars={stars} />
        </>
      )}
    </Shell>
  );
};
