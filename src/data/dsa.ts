/**
 * Where to practise data structures and algorithms. Links only: these sheets
 * are maintained by their authors, so their problems are not copied here.
 */
export interface DsaLink {
  name: string;
  url: string;
  by: string;
  /** What it is good for. */
  use: string;
  size: string;
}

export interface DsaGroup {
  title: string;
  hint: string;
  links: DsaLink[];
}

export const DSA_GROUPS: DsaGroup[] = [
  {
    title: 'Short on time',
    hint: 'Two to eight weeks, one list from start to end',
    links: [
      { name: 'Blind 75', by: 'LeetCode community', url: 'https://leetcode.com/discuss/general-discussion/460599/blind-75-leetcode-questions', size: '75 problems', use: 'The classic minimum. One or two problems for each pattern.' },
      { name: 'Grind 75', by: 'Tech Interview Handbook', url: 'https://www.techinterviewhandbook.org/grind75', size: 'You choose', use: 'Enter your weeks and hours and get a schedule, by the author of Blind 75.' },
      { name: 'LeetCode 75', by: 'LeetCode', url: 'https://leetcode.com/studyplan/leetcode-75/', size: '75 problems', use: 'An official study plan, grouped by pattern.' },
      { name: 'Striver’s SDE Sheet', by: 'takeUforward', url: 'https://takeuforward.org/interviews/strivers-sde-sheet-top-coding-interview-problems/', size: 'About 190 problems', use: 'The list most Indian product-company candidates revise from.' },
    ],
  },
  {
    title: 'Starting from the basics',
    hint: 'Three to six months, topic by topic',
    links: [
      { name: 'Striver’s A2Z Sheet', by: 'takeUforward', url: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/', size: 'About 450 problems', use: 'From loops to segment trees, with an article and a video for each step.' },
      { name: 'NeetCode roadmap', by: 'NeetCode', url: 'https://neetcode.io/roadmap', size: '150 core problems', use: 'Shows which topic needs which, with video explanations.' },
      { name: 'Top Interview 150', by: 'LeetCode', url: 'https://leetcode.com/studyplan/top-interview-150/', size: '150 problems', use: 'The usual interview topics in depth.' },
    ],
  },
  {
    title: 'When you want it harder',
    hint: 'For Google, Uber and coding contests',
    links: [
      { name: 'CSES Problem Set', by: 'University of Helsinki', url: 'https://cses.fi/problemset/', size: 'About 400 problems', use: 'Excellent for graphs, trees and dynamic programming.' },
      { name: 'LeetCode contests', by: 'LeetCode', url: 'https://leetcode.com/contest/', size: 'Weekly', use: 'Four problems in 90 minutes: the closest thing to an online assessment.' },
    ],
  },
];

/** How to use a sheet, in the order that works. */
export const DSA_HABITS: [title: string, body: string][] = [
  ['One sheet', 'Choose one and finish it. Three half-done lists teach less than one complete one.'],
  ['25 minutes', 'Try alone for 25 minutes, then read the solution, close it and write it yourself.'],
  ['Say it aloud', 'Explain the approach and its complexity before you type. That is what is graded.'],
  ['Come back', 'Repeat each problem after 3 days and after 2 weeks. If it takes over 15 minutes, it isn’t learnt yet.'],
];
