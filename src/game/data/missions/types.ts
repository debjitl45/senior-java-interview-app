import type { ActivityId } from '../../types';

/** Activities that play as a mission. Recharge and date night are not puzzles: they show a short comic instead (`data/stories`). */
export type MissionActivity = Extract<ActivityId, 'grind' | 'impress' | 'network' | 'present'>;

export type Stars = 0 | 1 | 2 | 3;

/** A block of read-only evidence: a problem statement, a stack trace, a deployment file, a profile. */
export interface Intel {
  label: string;
  /** Mono blocks keep their indentation and get line numbers. */
  lang?: 'java' | 'yaml' | 'log' | 'sql' | 'text';
  lines: string[];
  /** Line number of the first line, for code excerpts (defaults to 1). */
  start?: number;
}

export interface ChoiceOption {
  text: string;
  /** Full marks. At least one option per step is correct; equally good alternatives can all be. */
  correct?: boolean;
  /** Half marks: it works, but it isn't what a strong engineer would do. */
  partial?: boolean;
  /** Shown after the pick, for every option. */
  why: string;
}

/**
 * Each step is a small puzzle with an objective, scored 0–2:
 * - choice: pick the best option (partial answers score 1)
 * - order: rebuild something in sequence by tapping pieces; wrong taps cost points
 * - spot: tap the guilty line in a block of code, config or logs; wrong taps cost points
 */
export type MissionStep =
  | { kind: 'choice'; objective: string; prompt: string; intel?: Intel; options: ChoiceOption[] }
  | {
      kind: 'order';
      objective: string;
      prompt: string;
      /** Fixed lines shown above the slots (e.g. a method signature). */
      head?: string[];
      /** Fixed lines shown below the slots (e.g. the closing brace). */
      tail?: string[];
      /** The pieces in the correct order. Identical pieces are interchangeable. */
      pieces: string[];
      /** Plausible but wrong pieces mixed into the pool. */
      decoys?: { text: string; why: string }[];
      /** Wrong taps that still earn partial credit; one more fails the objective. Default 4. */
      allowedMistakes?: number;
      mono?: boolean;
      why: string;
    }
  | { kind: 'spot'; objective: string; prompt: string; intel: Intel; /** Indexes into intel.lines that count as the culprit. */ answer: number[]; /** As for order steps. */ allowedMistakes?: number; why: string };

export interface Mission {
  id: string;
  activity: MissionActivity;
  /** All-caps operation name for the briefing card. */
  codename: string;
  title: string;
  /** "Koramangala PG · 01:40 IST" */
  location: string;
  /** Who hands Sachin the mission, if anyone. */
  from?: { name: string; role: string; avatar: string };
  brief: string;
  /** Evidence available for the whole mission (the problem statement, the contact's profile). */
  intel?: Intel[];
  /** Mission clock. When it runs out the remaining objectives fail. */
  seconds: number;
  steps: MissionStep[];
  debrief: { win: string; lose: string };
  /** Difficulty label for the briefing (LeetCode Easy/Medium/Hard, Sev-2, etc.). */
  level?: string;
  tags?: string[];
}
