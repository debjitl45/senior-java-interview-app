import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CircleDot, GitMerge, GitPullRequest, Star } from 'lucide-react';
import { CLAUDE_ASKS, CLAUDE_SPINNER, COMMANDS, OSS_BUGS, type Grade, type OssBug, type Pick3 } from '../../data/play/oss';
import { dealFresh, newSeed, seeded, shuffle, stableShuffle, starsForShare } from '../../engine';
import { Btn, Typewriter } from '../../kit';
import { celebrate } from '../../../components/ui';
import { Panel } from '../../comic/Panel';
import { SACHIN_LOOK } from '../../comic/people';
import { TermText, TermWindow, type TermLine } from '../../comic/Terminal';
import type { ConfirmOptions } from '../../ConfirmDialog';
import { CodeEditor } from './CodeEditor';
import { Rewards, Shell, StarRow, type PlayProps } from './Shell';

type Phase = 'issue' | 'shell' | 'edit' | 'claude' | 'commit' | 'review' | 'merged';
const PHASES: { id: Phase; label: string }[] = [
  { id: 'issue', label: 'Issue' },
  { id: 'shell', label: 'Terminal' },
  { id: 'edit', label: 'Editor' },
  { id: 'claude', label: 'Claude' },
  { id: 'commit', label: 'Commit' },
  { id: 'review', label: 'Review' },
];

/** Three clean commands, two points each for the bug and the fix, one each for the rest. */
const MAX_POINTS = 10;
const WORTH: Record<Grade, number> = { good: 1, okay: 0.5, bad: 0 };
const GRADE_COLOR: Record<Grade, string> = { good: 'text-emerald-300', okay: 'text-amber-300', bad: 'text-rose-300' };

/* ------------------------------------------------------------------ *
 * A terminal you can type into, by tapping
 * ------------------------------------------------------------------ */

/** Types a command, then prints its output line by line. `busy` until the last line is out. */
const useShell = (initial: TermLine[] = []) => {
  const [log, setLog] = useState<TermLine[]>(initial);
  const [cmd, setCmd] = useState<string | null>(null);
  const [queue, setQueue] = useState<TermLine[]>([]);
  const after = useRef<(() => void) | undefined>(undefined);

  useEffect(() => {
    if (cmd !== null) return;
    if (!queue.length) {
      const done = after.current;
      after.current = undefined;
      done?.();
      return;
    }
    const t = setTimeout(() => {
      setLog((l) => [...l, queue[0]]);
      setQueue((x) => x.slice(1));
    }, 230);
    return () => clearTimeout(t);
  }, [cmd, queue]);

  return {
    log,
    cmd,
    busy: cmd !== null || queue.length > 0,
    exec: (text: string, out: TermLine[], done?: () => void) => {
      after.current = done;
      setQueue(out);
      setCmd(text);
    },
    /** Output without a command. */
    print: (out: TermLine[], done?: () => void) => {
      after.current = done;
      setQueue(out);
    },
    typed: () => {
      if (cmd === null) return;
      setLog((l) => [...l, { text: cmd, tone: 'cmd' }]);
      setCmd(null);
    },
  };
};
type ShellState = ReturnType<typeof useShell>;

const Log: React.FC<{ shell: ShellState; idle?: string }> = ({ shell, idle = '$ ' }) => (
  <div aria-live="polite">
    {shell.log.map((l, i) => (
      <TermText key={i} line={l} />
    ))}
    {shell.cmd !== null ? (
      <div className="term-line text-[#f3ead2]">
        <Typewriter key={shell.cmd} text={shell.cmd} speed={16} onDone={shell.typed} />
      </div>
    ) : (
      !shell.busy && (
        <div className="term-line text-[#8fd694]">
          {idle}
          <span className="term-caret" />
        </div>
      )
    )}
  </div>
);

/** The command chips under a terminal. */
const Chips: React.FC<{ options: { key: string; text: string }[]; disabled: boolean; gone?: string[]; onPick: (key: string) => void }> = ({ options, disabled, gone = [], onPick }) => (
  <div className="space-y-2">
    {options.map((o) => (
      <button key={o.key} className="ops-piece font-mono text-[12.5px]" disabled={disabled || gone.includes(o.key)} style={{ opacity: gone.includes(o.key) ? 0.35 : undefined }} onClick={() => onPick(o.key)}>
        {o.text}
      </button>
    ))}
  </div>
);

/* ------------------------------------------------------------------ *
 * The stages
 * ------------------------------------------------------------------ */

const IssueCard: React.FC<{ bug: OssBug }> = ({ bug }) => (
  <article className="overflow-hidden rounded-lg border border-white/12 bg-[#0d1117] text-[#e6edf3]">
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/10 bg-[#010409] px-4 py-3">
      <span className="font-mono text-[13.5px] font-bold text-[#58a6ff]">
        {bug.project}/{bug.project}
      </span>
      <span className="flex items-center gap-1 text-[12px] text-[#9198a1]">
        <Star className="h-3.5 w-3.5" /> {bug.stars}
      </span>
      <span className="w-full text-[12px] text-[#9198a1]">{bug.tagline}</span>
    </div>
    <div className="px-4 py-3.5">
      <h3 className="text-[17px] leading-snug font-semibold">
        {bug.issue.title} <span className="font-normal text-[#9198a1]">#{bug.issue.no}</span>
      </h3>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px]">
        <span className="flex items-center gap-1 rounded-full bg-[#238636] px-2.5 py-0.5 font-semibold text-white">
          <CircleDot className="h-3.5 w-3.5" /> Open
        </span>
        <span className="rounded-full border border-[#d73a4a]/60 px-2 py-0.5 font-semibold text-[#ff8f9a]">bug</span>
        <span className="rounded-full border border-[#7057ff]/70 px-2 py-0.5 font-semibold text-[#b8a8ff]">good first issue (it isn’t)</span>
      </div>
      <p className="mt-3 text-[13.5px] leading-relaxed text-[#c9d1d9]">{bug.issue.body}</p>
      <p className="mt-2 text-[12px] text-[#9198a1]">opened by {bug.issue.author} · 👍 214 · 😭 96</p>
    </div>
  </article>
);

/** Half a year of small green squares; today's is the last one. */
const Contributions: React.FC = () => {
  const cells = useMemo(() => {
    const rng = seeded(24);
    return Array.from({ length: 7 * 22 }, () => (rng() < 0.62 ? 0 : 1 + Math.floor(rng() * 3)));
  }, []);
  const shade = ['#161b22', '#0e4429', '#006d32', '#26a641'];
  return (
    <div className="grid max-w-md grid-flow-col grid-rows-7 gap-[3px]" aria-label="Contribution graph with today’s square lit up">
      {cells.map((c, i) => (
        <span key={i} className={`aspect-square rounded-[2px] ${i === cells.length - 1 ? 'pop-in ring-2 ring-[#7ee787]' : ''}`} style={{ background: i === cells.length - 1 ? '#39d353' : shade[c] }} />
      ))}
    </div>
  );
};

/**
 * One pull request, from the issue to the merge: a terminal, an editor with a bug to find,
 * Claude for a second pair of eyes, and a tired maintainer.
 */
export const OpenSource: React.FC<PlayProps & { askConfirm: (o: ConfirmOptions) => void }> = ({ opp, game, onCollect, onLeave, askConfirm }) => {
  const [bug] = useState(() => dealFresh(OSS_BUGS, game.seen.games, 1, seeded(newSeed()))[0]);
  const [phase, setPhase] = useState<Phase>('issue');
  const [points, setPoints] = useState(0);
  const stars = starsForShare(points / MAX_POINTS);
  const add = (n: number) => setPoints((p) => p + n);

  /* Terminal */
  const [step, setStep] = useState(0);
  const [slips, setSlips] = useState<string[]>([]);
  const term = useShell([{ text: 'Last login: 01:12 on ttys003. Go to sleep, Sachin.', tone: 'dim' }]);
  const command = COMMANDS[step];
  const choices = useMemo(
    () => (command ? stableShuffle([command.right(bug).cmd, ...shuffle(command.wrong).slice(0, 2).map((w) => w.cmd)], `${bug.id}:${step}`) : []),
    [command, bug, step],
  );
  const run = (cmd: string) => {
    if (!command || term.busy) return;
    const right = command.right(bug);
    if (cmd === right.cmd) {
      if (!slips.length) add(1);
      term.exec(`$ ${cmd}`, right.out.map((text) => ({ text, tone: text.startsWith('[ERROR]') ? 'err' : 'dim' })), () => {
        setSlips([]);
        setStep((s) => s + 1);
      });
      return;
    }
    setSlips([...slips, cmd]);
    term.exec(`$ ${cmd}`, [{ text: command.wrong.find((w) => w.cmd === cmd)!.out, tone: 'err' }]);
  };

  /* Editor */
  const [found, setFound] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  const [fix, setFix] = useState<OssBug['fixes'][number] | null>(null);
  const best = bug.fixes.find((f) => f.grade === 'good')!;

  /* Claude */
  const claude = useShell();
  const [asked, setAsked] = useState<(typeof CLAUDE_ASKS)[number] | null>(null);
  const [spin, setSpin] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const asks = useMemo(() => stableShuffle(CLAUDE_ASKS, bug.id), [bug]);
  const ask = (text: string) => {
    const a = CLAUDE_ASKS.find((x) => x.text === text);
    if (!a || asked) return;
    setAsked(a);
    add(WORTH[a.grade]);
    claude.exec(`> ${text}`, [], () => setSpin(a.think));
  };
  useEffect(() => {
    if (!spin || !asked) return;
    // It thinks out loud, like it does.
    const words = [spin, ...CLAUDE_SPINNER.filter((w) => w !== spin)];
    let i = 0;
    const flip = setInterval(() => setSpin(words[++i % words.length]), 900);
    const stop = setTimeout(() => {
      clearInterval(flip);
      setSpin(null);
      claude.print(asked.out(bug), () => setAnswered(true));
    }, 2600);
    return () => {
      clearInterval(flip);
      clearTimeout(stop);
    };
    // Starts once, when the question has been typed out.
  }, [!!spin]);

  /* Commit and review */
  const git = useShell();
  const tested = asked?.grade === 'good';
  const [commit, setCommit] = useState<Pick3 | null>(null);
  const [pushed, setPushed] = useState(false);
  const commits = useMemo(() => stableShuffle(bug.commits, `${bug.id}:commit`), [bug]);
  const pickCommit = (text: string) => {
    const c = bug.commits.find((x) => x.text === text);
    if (!c || commit) return;
    setCommit(c);
    add(WORTH[c.grade]);
    git.exec(
      `$ git commit -m "${text}"`,
      [
        { text: `[${bug.branch} 4e1f9ab] ${text}`, tone: 'dim' },
        { text: `# ${c.reply}`, tone: c.grade === 'bad' ? 'err' : 'dim' },
        { text: '$ git push -u origin HEAD', tone: 'cmd' },
        { text: '✔ build         1m 04s', tone: 'ok' },
        { text: `✔ test          ${tested ? 215 : 214} passed`, tone: 'ok' },
        { text: '✔ checkstyle    somehow', tone: 'ok' },
        { text: `remote: Pull request opened: ${bug.project}#${bug.issue.no + 1}` },
      ],
      () => setPushed(true),
    );
  };
  const [reply, setReply] = useState<Pick3 | null>(null);
  const replies = useMemo(() => stableShuffle(bug.review.replies, `${bug.id}:review`), [bug]);

  const go = (p: Phase) => {
    setPhase(p);
    if (p === 'merged') celebrate(stars === 3 ? 'big' : 'small');
  };
  const leave = () =>
    phase === 'issue'
      ? onLeave()
      : phase === 'merged'
        ? onCollect(stars, [bug.id])
        : askConfirm({ title: 'Abandon the pull request?', body: 'You keep your action point, but earn nothing. The issue stays open, like all the others.', confirmLabel: 'Abandon', danger: true, onConfirm: onLeave });

  const at = PHASES.findIndex((p) => p.id === phase);
  const stepper = phase !== 'merged' && (
    <ol className="flex gap-1.5" aria-label="Progress">
      {PHASES.map((p, i) => (
        <li key={p.id} aria-current={i === at ? 'step' : undefined} className={`min-w-0 flex-1 truncate border-t-2 pt-1 text-center text-[10.5px] font-bold ${i < at ? 'border-emerald-400/70 text-emerald-300' : i === at ? 'border-[var(--kbc-gold)] text-white' : 'border-white/10 text-white/35'}`}>
          {p.label}
        </li>
      ))}
    </ol>
  );
  const nextBtn = (label: string, to: Phase, ready = true) => (
    <Btn variant={ready ? 'gold' : 'ghost'} onClick={() => go(to)} disabled={!ready} className="ml-auto shrink-0 px-5 py-3 text-sm">
      {label} <ArrowRight className="h-4 w-4" />
    </Btn>
  );
  const note = (text: string) => <span className="min-w-0 text-[11.5px] leading-snug text-[var(--muted)]">{text}</span>;

  const footer = {
    issue: (
      <>
        {note('Costs 1 AP when it’s merged · leaving is free')}
        {nextBtn('I’ll take it', 'shell')}
      </>
    ),
    shell: (
      <>
        {note(command ? `Step ${step + 1} of 3: ${command.goal.toLowerCase()}` : 'It fails. For once, that’s good news.')}
        {nextBtn('Open the file', 'edit', !command)}
      </>
    ),
    edit: (
      <>
        {note(found === null ? 'Tap the line with the bug' : fix ? 'Saved' : 'Now pick a fix')}
        {nextBtn('Ask for a second opinion', 'claude', !!fix)}
      </>
    ),
    claude: (
      <>
        {note(asked ? '' : 'Pick something to ask')}
        {nextBtn('Commit it', 'commit', answered)}
      </>
    ),
    commit: (
      <>
        {note(commit ? '' : 'Pick a commit message')}
        {nextBtn('See the review', 'review', pushed)}
      </>
    ),
    review: (
      <>
        {note(reply ? '' : 'Reply to the maintainer')}
        {nextBtn('Watch it merge', 'merged', !!reply)}
      </>
    ),
    merged: (
      <>
        <StarRow stars={stars} size="text-xl" />
        <Btn variant="gold" onClick={() => onCollect(stars, [bug.id])} className="shrink-0 px-5 py-3 text-sm" autoFocus>
          Close the laptop <ArrowRight className="h-4 w-4" />
        </Btn>
      </>
    ),
  }[phase];

  return (
    <Shell label={phase === 'merged' ? 'Pull request · merged' : 'Open-source pull request'} title={bug.issue.title} page={phase} onLeave={leave} header={stepper} footer={footer} wide>
      {phase === 'issue' && (
        <>
          <div className="comic-page">
            <Panel typing scene="home" ratio="16 / 7" actors={[{ look: SACHIN_LOOK, expression: 'cold', side: 'right', size: 0.95 }]} lettering={[{ kind: 'caption', text: '1 AM. Somewhere, a stranger had the same bug as me. That’s basically friendship.' }]} />
          </div>
          <IssueCard bug={bug} />
          <Rewards opp={opp} game={game} />
        </>
      )}

      {phase === 'shell' && (
        <>
          <TermWindow title={`sachin@pg-room: ~/code${step ? `/${bug.project}` : ''}`} className="min-h-[190px]">
            <Log shell={term} />
          </TermWindow>
          {command ? (
            <section>
              <p className="mb-2 text-[14.5px] font-semibold text-white">{command.goal}</p>
              <Chips options={choices.map((c) => ({ key: c, text: `$ ${c}` }))} disabled={term.busy} gone={slips} onPick={run} />
            </section>
          ) : (
            <p className="text-[13.5px] text-[var(--muted)]">
              One red test. It’s in <span className="font-mono text-white">{bug.file}</span>.
            </p>
          )}
        </>
      )}

      {phase === 'edit' && (
        <>
          <CodeEditor
            file={bug.file}
            path={bug.pkg}
            project={bug.project}
            branch={bug.branch}
            files={['pom.xml', 'README.md', bug.file, bug.file.replace('.java', 'Test.java')].sort()}
            code={fix ? bug.after : bug.code}
            changed={fix ? bug.changed : undefined}
            bug={fix ? undefined : bug.bug}
            onMiss={() => setMisses((m) => m + 1)}
            onFound={(m) => {
              setFound(m);
              add(m === 0 ? 2 : m === 1 ? 1 : 0);
            }}
          >
            {found === null && (
              <div className="border-t border-[#2b2b2b] bg-[#181818] px-3 py-2">
                {bug.failing.map((l) => (
                  <div key={l} className="term-line text-[#ff8f87]">
                    {l}
                  </div>
                ))}
              </div>
            )}
          </CodeEditor>
          {found === null && misses > 0 && <p className="text-center text-[12.5px] text-rose-200">{['That line is innocent. It has a family.', 'Not that one either. The test output is a good place to look.', 'Still no. Breathe. Which line would you defend the least?'][Math.min(misses, 3) - 1]}</p>}
          {found !== null && (
            <section className="fade-in space-y-3">
              <p className="rounded-lg border border-[#f14c4c]/40 bg-[#f14c4c]/10 p-3 text-[13px] leading-relaxed text-white">
                <strong className="text-[#ff9c94]">{found === 0 ? 'Found it, first try. ' : 'Found it. '}</strong>
                {bug.why}
              </p>
              {!fix ? (
                <div>
                  <p className="mb-2 text-[13.5px] font-semibold text-white">💡 Quick fix…</p>
                  <Chips
                    options={bug.fixes.map((f) => ({ key: f.code, text: f.code }))}
                    disabled={false}
                    onPick={(code) => {
                      const f = bug.fixes.find((x) => x.code === code)!;
                      setFix(f);
                      add(WORTH[f.grade] * 2);
                    }}
                  />
                </div>
              ) : (
                <div className="space-y-2 text-[13px] leading-relaxed" role="status">
                  <p className="text-white">
                    <strong className={GRADE_COLOR[fix.grade]}>{fix.grade === 'good' ? 'Clean.' : fix.grade === 'okay' ? 'It works.' : 'Oh no.'}</strong> {fix.why}
                  </p>
                  {fix !== best && (
                    <p className="rounded-lg border border-[#d97757]/40 bg-[#d97757]/10 p-3 text-[#f1d5c8]">
                      <strong className="text-[#e39b77]">✻ Claude:</strong> May I? How about <code className="font-mono text-[12px] text-white">{best.code}</code> {best.why}
                    </p>
                  )}
                </div>
              )}
            </section>
          )}
        </>
      )}

      {phase === 'claude' && (
        <>
          <TermWindow title={`${bug.project} — claude`} className="min-h-[260px]">
            <div className="mb-3 rounded-lg border border-[#d97757]/70 px-3 py-2">
              <div className="term-line text-[#f3ead2]">
                <span className="text-[#d97757]">✻</span> Welcome back, Sachin!
              </div>
              <div className="term-line text-[#8b93a1]">~/code/{bug.project} · {bug.branch}</div>
            </div>
            <Log shell={claude} idle={asked ? '' : '> '} />
            {spin && (
              <div className="term-line text-[#d97757]" role="status">
                <span className="term-spin">✻</span> {spin}… <span className="text-[#8b93a1]">(esc to interrupt)</span>
              </div>
            )}
          </TermWindow>
          {!asked && <Chips options={asks.map((a) => ({ key: a.text, text: `> ${a.text}` }))} disabled={claude.busy} onPick={ask} />}
          {answered && asked && (
            <p className="fade-in text-[13px] text-[var(--muted)]">
              <strong className={GRADE_COLOR[asked.grade]}>{{ good: 'Good ask.', okay: 'It did its best with that.', bad: 'Worth a try.' }[asked.grade]}</strong>{' '}
              {{ good: 'Say what you want and how you’ll know it’s done.', okay: 'The clearer the ask, the better the help.', bad: 'Nobody has ever regretted a small pull request.' }[asked.grade]}
            </p>
          )}
        </>
      )}

      {phase === 'commit' && (
        <>
          <TermWindow title={`sachin@pg-room: ~/code/${bug.project}`} className="min-h-[190px]">
            <TermText line={{ text: `${tested ? '2 files' : '1 file'} changed, and one small feeling of hope`, tone: 'dim' }} />
            <Log shell={git} />
          </TermWindow>
          {!commit && (
            <section>
              <p className="mb-2 text-[14.5px] font-semibold text-white">What goes in the commit message?</p>
              <Chips options={commits.map((c) => ({ key: c.text, text: `git commit -m "${c.text}"` }))} disabled={git.busy} onPick={pickCommit} />
            </section>
          )}
        </>
      )}

      {phase === 'review' && (
        <article className="overflow-hidden rounded-lg border border-white/12 bg-[#0d1117] text-[#e6edf3]">
          <div className="border-b border-white/10 px-4 py-3.5">
            <h3 className="text-[16px] leading-snug font-semibold">
              {commit?.text} <span className="font-normal text-[#9198a1]">#{bug.issue.no + 1}</span>
            </h3>
            <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-semibold text-white ${reply ? 'bg-[#8957e5]' : 'bg-[#238636]'}`}>
              {reply ? <GitMerge className="h-3.5 w-3.5" /> : <GitPullRequest className="h-3.5 w-3.5" />} {reply ? 'Merged' : 'Open'}
            </span>
            <span className="ml-2 text-[12px] text-[#9198a1]">✔ All checks have passed</span>
          </div>
          <div className="space-y-3 px-4 py-3.5">
            <Comment who="the-only-maintainer" text={bug.review.line} />
            {reply && (
              <>
                <Comment who="sachin-codes" text={reply.text.replace(/[“”]/g, '')} me />
                <Comment who="the-only-maintainer" text={reply.reply} />
              </>
            )}
          </div>
          {!reply && (
            <div className="space-y-2 border-t border-white/10 px-4 py-3.5">
              {replies.map((r) => (
                <button
                  key={r.text}
                  className="ops-option text-[13.5px] text-white"
                  onClick={() => {
                    setReply(r);
                    add(WORTH[r.grade]);
                  }}
                >
                  {r.text}
                </button>
              ))}
            </div>
          )}
        </article>
      )}

      {phase === 'merged' && (
        <>
          <div className="pt-2 text-center">
            <span className="ops-stamp text-[34px] text-[#a78bfa] md:text-[42px]">Merged</span>
          </div>
          <div className="comic-page">
            <Panel
              typing
              scene="desk"
              ratio="16 / 8"
              actors={[{ look: SACHIN_LOOK, expression: stars >= 2 ? 'smile' : 'smirk', side: 'right', size: 0.95 }]}
              lettering={[{ kind: 'caption', text: stars >= 2 ? 'My name, in somebody’s release notes. I took a screenshot. Then I took a photo of the screenshot.' : 'It got in. The maintainer rewrote most of it. My name is still on it, technically.' }]}
            />
          </div>
          <Rewards opp={opp} game={game} stars={stars} />
          <section className="rounded-lg border border-white/12 bg-[#0d1117] p-4 text-[#e6edf3]">
            <h3 className="text-[14.5px] font-semibold">
              {bug.project} · release notes
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#c9d1d9]">
              • {bug.release} Thanks to <strong className="text-[#58a6ff]">@sachin-codes</strong> (#{bug.issue.no})
            </p>
            <p className="mt-1 font-mono text-[11.5px] text-[#9198a1]">{`Co-authored-by: Claude, who ${tested ? 'wrote' : 'ran'} the tests`}</p>
            <div className="mt-3.5">
              <Contributions />
              <p className="mt-1.5 text-[11.5px] text-[#9198a1]">See that last square? That’s you.</p>
            </div>
          </section>
        </>
      )}
    </Shell>
  );
};

const Comment: React.FC<{ who: string; text: string; me?: boolean }> = ({ who, text, me }) => (
  <div className="pop-in overflow-hidden rounded-lg border border-white/10">
    <div className={`px-3 py-1.5 text-[12px] font-semibold ${me ? 'bg-[#0c2d6b]/60 text-[#a5d6ff]' : 'bg-[#151b23] text-[#e6edf3]'}`}>{who}</div>
    <p className="px-3 py-2.5 text-[13.5px] leading-relaxed text-[#c9d1d9]">{text}</p>
  </div>
);
