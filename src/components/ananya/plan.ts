import { QUESTIONS, type Difficulty, type Question } from '../../data/questions';
import { companyPlanIds, getCompanyPrep } from '../../data/companies';
import type { MockLevel } from '../../game/data/play/mock';
import { pickMock, pickMockHr, sample, weightedPick, type Rng } from '../../game/engine';
import type { Topic } from '../../game/types';

/** What a round can be about when it isn’t for one company. */
export interface Focus {
  id: string;
  label: string;
  emoji: string;
  /** Library domains for the questions you answer aloud. */
  categories: string[];
  /** Topics for the quick-fire questions. */
  drills: Topic[];
}

export const FOCUS: Focus[] = [
  { id: 'java', label: 'Core Java', emoji: '☕', categories: ['core', 'collections', 'streams', 'modern'], drills: ['java', 'basics'] },
  { id: 'threads', label: 'Threads', emoji: '⚡', categories: ['concurrency'], drills: ['concurrency'] },
  { id: 'spring', label: 'Spring & APIs', emoji: '🍃', categories: ['spring', 'rest', 'security', 'testing'], drills: ['web'] },
  { id: 'data', label: 'SQL & databases', emoji: '🗃️', categories: ['sql', 'persistence'], drills: ['db'] },
  { id: 'cs', label: 'Trees, graphs & CS', emoji: '🌳', categories: ['cs'], drills: ['dsa'] },
  { id: 'lld', label: 'LLD & patterns', emoji: '🧩', categories: ['lld'], drills: ['java', 'design'] },
  { id: 'design', label: 'System design', emoji: '🗺️', categories: ['architecture', 'kafka'], drills: ['design'] },
  { id: 'ops', label: 'DevOps & incidents', emoji: '🐳', categories: ['devops', 'incidents', 'profiling', 'jvm'], drills: ['cloud'] },
  { id: 'people', label: 'Behavioural', emoji: '💬', categories: ['behavioral'], drills: ['process'] },
];

export interface MockBrief {
  company?: string;
  focus: string[];
  level: MockLevel;
  length: MockLength;
}

export type MockLength = 'short' | 'full';

export const LENGTHS: Record<MockLength, { label: string; hint: string; quick: number; talk: number; opener: boolean }> = {
  short: { label: 'One round', hint: '3 quick, 2 aloud, HR · about 10 min', quick: 3, talk: 2, opener: false },
  full: { label: 'The full loop', hint: 'Introduction, 4 quick, 4 aloud, HR · about 25 min', quick: 4, talk: 4, opener: true },
};

export type Step =
  | { kind: 'talk'; id: string; opener?: boolean; /** Which follow-up she asks. */ push: number }
  | { kind: 'mcq'; id: string }
  | { kind: 'hr'; id: string };

const RUNGS: Record<MockLevel, Difficulty[]> = {
  easy: ['Core', 'Solid'],
  real: ['Core', 'Solid', 'Hard'],
  brutal: ['Hard', 'Expert', 'Master'],
};

const OPENERS = ['beh-1', 'beh-2'];

/** HR questions about Sachin’s own story (his gap, his payslip, his two years): those stay in the campaign. */
const SACHINS_OWN = ['hr-intro', 'hr-others', 'hr-gap', 'hr-payslip', 'hr-stay'];

/** Aloud questions: on topic, on level, fresh before asked, and spread over the domains. */
const pickTalk = (brief: MockBrief, asked: string[], count: number, rng: Rng): Question[] => {
  const company = brief.company ? getCompanyPrep(brief.company) : undefined;
  const plan = company && companyPlanIds(company.id);
  const domains = new Set(FOCUS.filter((f) => brief.focus.includes(f.id)).flatMap((f) => f.categories));
  const pool = QUESTIONS.filter((q) => !q.rarelyAsked && !OPENERS.includes(q.id) && (plan ? plan.has(q.id) : domains.has(q.categoryId)));
  const onLevel = pool.filter((q) => RUNGS[brief.level].includes(q.difficulty));
  const from = onLevel.length >= count ? onLevel : pool;

  const picked: Question[] = [];
  while (picked.length < Math.min(count, from.length)) {
    const left = from.filter((q) => !picked.includes(q));
    const weight = (q: Question) => {
      const again = picked.filter((p) => p.categoryId === q.categoryId).length;
      // For a company, what its candidates report most comes up more often.
      return (company?.first.includes(q.id) ? 4 : 1) * (asked.includes(q.id) ? 0.05 : 1) * 0.3 ** again;
    };
    picked.push(weightedPick(left, weight, rng) ?? left[0]);
  }
  const ladder: Difficulty[] = ['Core', 'Solid', 'Hard', 'Expert', 'Master'];
  return picked.sort((a, b) => ladder.indexOf(a.difficulty) - ladder.indexOf(b.difficulty));
};

export const planRound = (brief: MockBrief, asked: string[], rng: Rng): Step[] => {
  const { quick, talk, opener } = LENGTHS[brief.length];
  const drills = brief.company ? getCompanyPrep(brief.company)!.drills : [...new Set(FOCUS.filter((f) => brief.focus.includes(f.id)).flatMap((f) => f.drills))];
  const aloud = (id: string, followUps: number, first = false): Step => ({ kind: 'talk', id, push: Math.floor(rng() * Math.max(1, followUps)), ...(first ? { opener: true } : {}) });
  return [
    ...(opener ? [aloud(sample(OPENERS, rng), 2, true)] : []),
    ...pickMock(asked, drills, brief.level, quick, rng).map((id): Step => ({ kind: 'mcq', id })),
    ...pickTalk(brief, asked, talk, rng).map((q) => aloud(q.id, q.followUpQuestions.length)),
    { kind: 'hr', id: pickMockHr(asked, rng, (q) => !SACHINS_OWN.includes(q.id)) },
  ];
};
