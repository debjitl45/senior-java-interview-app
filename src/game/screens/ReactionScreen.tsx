import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { GameState, ReactionBucket } from '../types';
import { getCompany, KIND_LABEL } from '../data/companies';
import { PASS_MARK, ROUND_LENGTH, bpm, impressionFace, reactionBucket, stableShuffle } from '../engine';
import { Btn, CompanyMark, DeltaChips } from '../kit';
import type { GameActions } from '../useGame';
import type { Expression } from '../comic/Bust';
import { Panel } from '../comic/Panel';
import { SACHIN_LOOK } from '../comic/people';
import type { SceneKind } from '../comic/scenes';

type Reply = { from: string; text: string };
const chat = (...lines: [string, string][]): Reply[] => lines.map(([from, text]) => ({ from, text }));

/** The college group chat always has an opinion, and never the same one twice in a row. */
const REPLIES: Record<ReactionBucket, Reply[][]> = {
  great: [
    chat(['Aman', 'party kab hai?? \u{1F973}'], ['Neha', 'told you, topper \u{1F525}']),
    chat(['Joseph', 'screenshot this. he’ll forget us in 3 weeks'], ['Aman', 'he’s already typing in full sentences \u{1F62D}']),
    chat(['Neha', 'did you tell them you failed DBMS \u{1F440}'], ['Swati', 'we don’t speak of DBMS']),
    chat(['Aman', 'bro what CTC. bro. BRO. what CTC'], ['Neha', 'let the man breathe']),
    chat(['Swati', 'I lit a diya for you'], ['Joseph', 'she lit it for her own exam but ok']),
    chat(['Aman', 'does this mean you’ll finally pay me back the 340 rupees'], ['Neha', 'with interest \u{1F4C8}']),
    chat(['Joseph', 'changing the group name to “Sachin sir’s students”'], ['Aman', 'done']),
    chat(['Neha', 'voice note, 2:14: just screaming'], ['Swati', 'I listened to all of it. 10/10']),
  ],
  meh: [
    chat(['Aman', 'chill bro, it’ll work out'], ['Neha', 'manifesting for you \u{1F91E}']),
    chat(['Joseph', 'medium is also a pizza size'], ['Swati', 'why are you like this']),
    chat(['Neha', 'did they smile when you left'], ['Aman', 'they always smile when he leaves']),
    chat(['Swati', 'my interview went worse and I got it'], ['Neha', 'you got it because your uncle works there']),
    chat(['Aman', 'fifty-fifty = basically an offer'], ['Joseph', 'this is why he failed probability']),
    chat(['Neha', 'don’t refresh the email'], ['Aman', 'he’s refreshing the email']),
    chat(['Joseph', 'my astrologer says Thursday'], ['Swati', 'which Thursday'], ['Joseph', 'he didn’t say']),
    chat(['Swati', 'eat something. then panic'], ['Neha', 'the correct order']),
  ],
  bad: [
    chat(['Aman', 'F in the chat \u{1FAE1}'], ['Neha', 'their loss. next one is yours \u{1F4AA}']),
    chat(['Joseph', 'I once called the interviewer “mummy”. I’m fine now'], ['Swati', 'you are not fine now']),
    chat(['Neha', 'where are you. I’m bringing momos'], ['Aman', 'where are YOU, I also want momos']),
    chat(['Swati', 'every topper has 40 rejections'], ['Aman', 'only 39 to go bro \u{1F64F}']),
    chat(['Aman', 'their app is bad anyway. I’ve uninstalled it'], ['Joseph', 'I’ve given it one star']),
    chat(['Neha', 'call me in 10?'], ['Neha', 'actually I’m calling you now']),
    chat(['Joseph', 'plan B: we open a dosa cart'], ['Swati', 'I’ve already designed the logo']),
    chat(['Swati', 'write down the questions while you remember them'], ['Aman', 'and then burn the paper']),
  ],
};

/** The way home: where he is when it sinks in. */
const WAY_OUT: { scene: SceneKind; label?: string; side: 'left' | 'center' | 'right' }[] = [
  { scene: 'lift', label: '▼ G', side: 'center' },
  { scene: 'busstop', side: 'left' },
  { scene: 'tapri', side: 'left' },
  { scene: 'city', side: 'right' },
  { scene: 'noodles', side: 'right' },
  { scene: 'park', side: 'left' },
  { scene: 'foodstreet', side: 'left' },
];
/** Seen from here, the weather is still today's. */
const INSIDE = new Set<SceneKind>(['lift', 'noodles']);

/** Passed the technical rounds, then talked himself out of the job. */
const VETO_REACTION = {
  mood: '\u{1F636}',
  headline: 'It was going so well.',
  thought: 'All that code, and then someone asked me about myself. We’ll get back to you, they said. I know that tone. I use it on recruiters.',
  text: 'tech was fire \u{1F525} then HR asked normal human questions \u{1F480}',
};

const FACE: Record<ReactionBucket, Expression> = { great: 'smile', meh: 'cold', bad: 'worried' };

export const ReactionScreen: React.FC<{ game: GameState; actions: GameActions }> = ({ game, actions }) => {
  const record = game.lastInterview === null ? undefined : game.history.interviews[game.lastInterview];

  if (!record) {
    return (
      <div className="mx-auto max-w-md p-6 text-center">
        <p className="text-[13px] text-[var(--muted)]">That interview is behind Sachin now.</p>
        <Btn onClick={actions.leaveReaction} className="mx-auto mt-4">
          Back to the week <ArrowRight className="h-4 w-4" />
        </Btn>
      </div>
    );
  }

  const co = getCompany(record.company);
  const bucket = record.vetoed ? 'bad' : reactionBucket(record.correct);
  const r = record.vetoed ? VETO_REACTION : co.reactions[bucket];
  const above = record.correct >= PASS_MARK;
  const nth = game.lastInterview ?? 0;
  const replies = stableShuffle(REPLIES[bucket], `replies:${game.startedAt}`)[nth % REPLIES[bucket].length];
  const out = stableShuffle(WAY_OUT, `way-out:${game.startedAt}`)[nth % WAY_OUT.length];

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4 pb-10 md:p-7" data-accent={co.accent}>
      <div className="flex items-center gap-2.5">
        <CompanyMark id={co.id} size={30} />
        <div>
          <div className="eyebrow">Right after the interview</div>
          <div className="text-[13px] font-bold text-white">
            {co.name} · {KIND_LABEL[co.kind]}
          </div>
        </div>
      </div>

      {/* Sachin's reaction, alone on the way home */}
      <section className="comic-page">
        <div className="chapter-card flex items-center justify-center gap-2 px-3 py-2.5" style={{ background: '#050506' }}>
          <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 16, delay: 0.25 }} className="text-2xl" aria-hidden>
            {r.mood}
          </motion.span>
          <h2 className="text-xl text-[#f3ead2] md:text-2xl" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            {r.headline}
          </h2>
        </div>
        <Panel
          typing
          scene={out.scene}
          opts={{ label: out.label }}
          weather={INSIDE.has(out.scene) ? undefined : record.weather}
          ratio="16 / 8"
          className="mt-[6px]"
          actors={[{ look: SACHIN_LOOK, expression: FACE[bucket], side: out.side, size: 0.9, sweat: (record.peakNerves ?? 0) >= 80 }]}
          lettering={[{ kind: 'caption', text: `“${r.thought}”` }]}
        />
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Score and consequences */}
        <section className="card p-4">
          <div className="eyebrow">The scoreboard</div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/[0.04] p-2.5">
              <div className="font-display text-2xl leading-none font-black text-white tabular">
                {record.correct}
                <span className="text-sm text-[var(--dim)]">/{ROUND_LENGTH}</span>
              </div>
              <div className="mt-1 text-[10px] font-bold text-[var(--dim)]">Technical</div>
            </div>
            <div className="rounded-xl bg-white/[0.04] p-2.5">
              <div className="font-display text-2xl leading-none font-black text-white tabular">
                {record.hrScore}
                <span className="text-sm text-[var(--dim)]">/{record.hrTotal ?? 2}</span>
              </div>
              <div className="mt-1 text-[10px] font-bold text-[var(--dim)]">HR aced</div>
            </div>
            <div className="rounded-xl bg-white/[0.04] p-2.5">
              <div className="font-display text-2xl leading-none font-black text-white tabular">
                {impressionFace(record.impression)} {record.impression}
              </div>
              <div className="mt-1 text-[10px] font-bold text-[var(--dim)]">Impression</div>
            </div>
          </div>
          <div className="relative mt-3 h-2 rounded-full bg-white/[0.08]" aria-hidden>
            <div
              className="h-full rounded-full"
              style={{ width: `${(record.correct / ROUND_LENGTH) * 100}%`, background: above ? '#34d399' : '#fb7185' }}
            />
            <span className="absolute -top-1 h-4 w-0.5 rounded bg-white/70" style={{ left: `${(PASS_MARK / ROUND_LENGTH) * 100}%` }} />
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-[var(--muted)]">
            {record.vetoed
              ? `Above the ${PASS_MARK}/${ROUND_LENGTH} line, but HR counted too many red flags. That usually ends one way.`
              : above
              ? `Above the ${PASS_MARK}/${ROUND_LENGTH} offer line. The verdict lands in the inbox when the week ends.`
              : `Below the ${PASS_MARK}/${ROUND_LENGTH} offer line. A polite rejection is probably on its way.`}
          </p>

          <div className="eyebrow mt-4">How the day changed Sachin</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <DeltaChips effects={record.deltas} />
            <span className="rounded-md bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">+{record.xp} XP</span>
          </div>
          {co.stats.toxicity >= 4 && <p className="mt-2 text-[11px] text-rose-200/80">That panel was draining. Toxic places cost extra energy and sanity.</p>}
          {record.peakNerves !== undefined && (
            <p className="mt-2 text-[11.5px] text-[var(--muted)]">
              ❤ Peak heart rate <strong className="text-white">{bpm(record.peakNerves)} BPM</strong>
              {record.peakNerves >= 90
                ? ' — the panic followed him home (−2 sanity).'
                : record.peakNerves <= 40
                  ? ' — cool under fire (+1 charisma).'
                  : '.'}
            </p>
          )}

          <div className="eyebrow mt-4">Company vibe</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {co.vibe.map((v) => (
              <span key={v} className="rounded-full border border-[var(--a-line)] bg-[var(--a-soft)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--a)]">
                {v}
              </span>
            ))}
          </div>
        </section>

        {/* Group chat */}
        <section className="card overflow-hidden">
          <div className="flex items-center gap-2.5 border-b border-white/[0.07] bg-white/[0.03] px-4 py-2.5">
            <span className="text-lg" aria-hidden>
              {'\u{1F393}'}
            </span>
            <div>
              <div className="text-[12.5px] font-bold text-white">College Gang</div>
              <div className="text-[10px] text-[var(--dim)]">Aman, Neha, Swati, Joseph + 8 others</div>
            </div>
          </div>
          <div className="space-y-2 p-4">
            <motion.div
              className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-700/80 px-3 py-2 text-[12.5px] text-white"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              {r.text}
              <div className="mt-0.5 text-right text-[9px] text-white/70">now ✓✓</div>
            </motion.div>
            {replies.map((m, i) => (
              <motion.div
                key={i}
                className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white/[0.07] px-3 py-2 text-[12.5px] text-[var(--text)]"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1 + i * 0.7 }}
              >
                <div className="text-[10px] font-bold text-sky-300">{m.from}</div>
                {m.text}
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      <Btn onClick={actions.leaveReaction} className="w-full">
        Back to the week <ArrowRight className="h-4 w-4" />
      </Btn>
    </div>
  );
};
