import type { ChoiceOption, Mission } from './types';
import { LC_EASY } from './leetcode-easy';
import { LC_MEDIUM } from './leetcode-medium';
import { LC_HARD } from './leetcode-hard';

/**
 * A classic interview problem, paraphrased (the statements are our own words;
 * numbers and titles follow the well-known LeetCode list). Each one becomes a
 * three-objective mission: choose the approach, assemble the solution, dry-run it.
 */
export interface LcProblem {
  num: number;
  title: string;
  level: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  statement: string[];
  examples: string[];
  constraints: string[];
  approaches: ChoiceOption[];
  /** First line(s) of the solution, shown fixed. */
  head: string[];
  /** Solution lines in order; the player rebuilds these. */
  body: string[];
  /** Last line(s), shown fixed. Defaults to a closing brace. */
  tail?: string[];
  decoy: { text: string; why: string };
  /** Why the assembled solution works and what it costs. */
  solutionWhy: string;
  dryRun: { prompt: string; options: ChoiceOption[] };
}

const PLACES = [
  'The flat, HSR Layout · 01:12 IST',
  'Office pantry · 08:05, before stand-up',
  'Purple Line metro · 19:40 IST',
  'Chai tapri, Whitefield · 22:15 IST',
  'Parents’ dining table · 23:50 IST',
  'Co-working pod, Koramangala · 07:30 IST',
  'Night bus to Pune · 02:05 IST',
  'Office terrace · 13:10, lunch skipped',
];

const BRIEFS: Record<LcProblem['level'], string[]> = {
  Easy: [
    'Warm-up rep. Ananya’s rule: say the approach out loud before writing a single line, then prove it on a nasty input.',
    'An easy one, so there’s no excuse for sloppy code. Approach, code, dry run. Clean and quick.',
    'Every loop asks this one or its cousin. Nail it in under three minutes and move on.',
  ],
  Medium: [
    'This is the level most product-company screens live at. Pick the right pattern and the code writes itself.',
    'Interviewers love this one because brute force is obvious and the optimal pattern isn’t. Find the pattern.',
    'Medium. The clock is real. Approach first, then build it line by line, then trace the tricky input.',
  ],
  Hard: [
    'Bar-raiser material. Most candidates freeze. Stay calm, pick the pattern, and prove it on paper.',
    'A hard one. Getting it right in the time is rare, and the panel knows it. Show your thinking.',
  ],
};

const SECONDS: Record<LcProblem['level'], number> = { Easy: 150, Medium: 210, Hard: 240 };

const toMission = (p: LcProblem, i: number): Mission => ({
  id: `lc-${p.num}`,
  activity: 'grind',
  codename: `OPERATION ${p.title.toUpperCase()}`,
  title: `${p.num}. ${p.title}`,
  location: PLACES[i % PLACES.length],
  from: { name: 'Ananya', role: 'Senior Engineer · Mentor', avatar: '\u{1F469}\u{1F3FD}‍\u{1F4BB}' },
  brief: BRIEFS[p.level][i % BRIEFS[p.level].length],
  level: p.level,
  tags: p.tags,
  seconds: SECONDS[p.level],
  intel: [
    { label: 'Problem', lines: p.statement },
    { label: 'Examples', lang: 'text', lines: p.examples },
    { label: 'Constraints', lines: p.constraints },
  ],
  steps: [
    { kind: 'choice', objective: 'Choose the approach', prompt: 'Which approach would you explain to the interviewer?', options: p.approaches },
    {
      kind: 'order',
      objective: 'Assemble the solution',
      prompt: 'Tap the lines in order. One line in the pool has a bug: leave it out.',
      head: p.head,
      tail: p.tail ?? ['}'],
      pieces: p.body,
      decoys: [p.decoy],
      mono: true,
      why: p.solutionWhy,
    },
    { kind: 'choice', objective: 'Dry-run the edge case', prompt: p.dryRun.prompt, options: p.dryRun.options },
  ],
  debrief: {
    win: `${p.title}: solved, explained and traced. That’s exactly how it should sound in the room.`,
    lose: `${p.title} beat you this time. Read the explanations, and it’ll be muscle memory by interview day.`,
  },
});

export const LC_PROBLEMS: LcProblem[] = [...LC_EASY, ...LC_MEDIUM, ...LC_HARD];

export const LC_MISSIONS: Mission[] = LC_PROBLEMS.map(toMission);
