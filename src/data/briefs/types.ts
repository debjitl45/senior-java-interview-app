/**
 * A brief model answer for flip-card practice: the points a strong answer
 * hits, and a short answer for each follow-up. The long deep dive in the
 * question bank stays the reference; this is what you check yourself against.
 */
export interface Brief {
  /** Three or four short points, in the order you'd say them. */
  points: string[];
  /** One short answer per follow-up question, in the same order. */
  followUps: string[];
}

export type BriefMap = Record<string, Brief>;
