import type { Difficulty, Question } from '../types';
import type { BriefMap } from '../briefs/types';

/**
 * Authoring format for newer questions: the short answer and the follow-up
 * answers live right next to the question, so they can never drift out of
 * step with it (follow-up answers are paired, not index-matched by hand).
 */
export interface Authored {
  id: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  scenario: string;
  question: string;
  /** The short answer: three or four points, in the order you would say them. */
  points: string[];
  /** The deep dive, in the app's markdown. */
  answer: string;
  code?: string;
  pitfalls: string[];
  /** Each likely follow-up with its short answer. */
  followUps: [question: string, answer: string][];
  /** Why interviewers ask it. */
  why: string;
}

export interface QuestionSet {
  questions: Question[];
  briefs: BriefMap;
}

export const defineSet = (categoryId: string, items: Authored[]): QuestionSet => ({
  questions: items.map((a) => ({
    id: a.id,
    title: a.title,
    categoryId,
    difficulty: a.difficulty,
    tags: a.tags,
    scenario: a.scenario,
    question: a.question,
    idealAnswer: a.answer,
    ...(a.code ? { codeSnippet: a.code } : {}),
    pitfalls: a.pitfalls,
    followUpQuestions: a.followUps.map(([q]) => q),
    faangFocus: a.why,
  })),
  briefs: Object.fromEntries(
    items.map((a) => [a.id, { points: a.points, followUps: a.followUps.map(([, answer]) => answer) }]),
  ),
});
