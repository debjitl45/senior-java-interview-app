/**
 * Real companies, for Training: what their rounds lean on, and which questions
 * in the bank to prepare for them.
 *
 * The mapping follows what candidates commonly report online. It is a study
 * plan, not an official or leaked list, and the page says so. Names are plain
 * text on purpose: no logos and no brand colours. (The game has its own cast
 * of parody companies, see src/game/data/companies.)
 */
import type { AccentKey } from './types';
import type { Topic } from '../game/types';

export type CompanyKind = 'Big tech' | 'Indian product' | 'Finance & payments' | 'IT services';

export interface CompanyPrep {
  id: string;
  name: string;
  kind: CompanyKind;
  /** One line for the card. */
  leans: string;
  /** The usual loop, as candidates describe it. */
  loop: string[];
  /** What to expect that is different here. */
  tip: string;
  /** What to practise on the linked DSA sheets. */
  dsa: string;
  /** Closest to what candidates report being asked: do these first. */
  first: string[];
  /** The rest of the study plan, by what the rounds lean on. */
  more: string[];
  /** On topic, but only once the plan is done. */
  extra: string[];
  /** What Ananya’s quick-fire questions draw on in a mock for this company. */
  drills: Topic[];
}

export const KIND_ACCENT: Record<CompanyKind, AccentKey> = {
  'Big tech': 'cyan',
  'Indian product': 'orange',
  'Finance & payments': 'emerald',
  'IT services': 'purple',
};

/** ids('core', 1, 2) → ['core-1', 'core-2'] */
const ids = (prefix: string, ...n: number[]): string[] => n.map((x) => `${prefix}-${x}`);

/* ---------------- Building blocks shared by several companies ---------------- */

const JAVA_FIRST = [...ids('core', 1, 2, 3, 5, 11, 4), ...ids('col', 1, 6, 15, 5), ...ids('jvm', 16, 17, 20), ...ids('str', 13, 14, 16, 22)];
const JAVA_DEEP = [...ids('core', 8, 9, 10, 12, 13, 14, 17), ...ids('col', 2, 3, 8, 17, 23), ...ids('jvm', 9, 18, 24), 'lld-2', 'conc-60'];
const THREADS = ids('conc', 8, 9, 10, 18, 19, 24, 25, 28, 49, 63, 67);
const SPRING = [...ids('spring', 5, 16, 17, 20, 51, 57, 58, 4, 9, 22, 6, 65), ...ids('per', 15, 1, 3, 19, 7)];
const SERVICES = [...ids('rest', 2, 3, 4, 12, 13), 'arch-17', 'ops-15', ...ids('spring', 10, 64), ...ids('kafka', 1, 2, 3, 5), 'sec-1'];
const SQL = [...ids('sql', 1, 2, 3, 4, 5, 6, 9, 11, 17), ...ids('per', 13, 17, 6)];
const SQL_DEEP = [...ids('sql', 7, 8, 10, 12, 13, 15, 16, 18), ...ids('per', 2, 18, 26, 29)];
const TREES = ['cs-2', 'col-24', 'col-27', 'str-36'];
/** The basics of running a Spring service: images, Kubernetes, pipelines and Git. */
const SHIPPING = ids('ops', 1, 2, 3, 4, 5, 6, 7, 8, 9);
const GRAPHS = ids('cs', 3, 4, 5, 6);
const DP = ids('cs', 7, 8, 9);
const PATTERNS = ids('lld', 1, 3, 4, 5, 6, 7);
const MACHINE = ids('lld', 10, 11, 12, 13, 16, 17, 19);
const SCALE = [...ids('arch', 13, 14, 18, 19, 20, 45), 'per-43'];
const PAYMENTS = [...ids('arch', 5, 2, 1, 44, 55, 65), 'inc-25', 'kafka-14'];
const STORIES = ids('beh', 1, 2, 3, 4, 12, 13);
const HR = ids('beh', 1, 2, 7, 8, 13);

/* ---------------- For whoever has more time ---------------- */

const JAVA_EXTRA = [...ids('col', 4, 16, 18, 21, 22, 30, 31, 49, 50, 7, 10), ...ids('str', 15, 17, 19, 46, 18, 26, 27, 29), ...ids('mod', 4, 9, 12, 15, 16, 17, 18, 19, 41)];
const STREAMS_EXTRA = ids('str', 7, 8, 9, 24, 25, 28, 30, 31, 47, 3, 6, 10, 48, 50);
const MODERN_EXTRA = ids('mod', 5, 20, 21, 22, 23, 24, 11, 33, 1, 28);
const COLLECTIONS_EXTRA = ids('col', 13, 25, 26, 29, 32, 34, 41, 9, 11, 35, 36, 37, 40, 54);
const THREADS_BASICS = ids('conc', 20, 21, 22, 23, 53, 56, 61);
const THREADS_EXTRA = [...THREADS_BASICS, ...ids('conc', 30, 31, 32, 42, 50, 62, 65, 66, 5, 11, 14, 33, 34, 35, 37, 39, 41), 'mod-13'];
const JVM_EXTRA = [...ids('jvm', 19, 21, 22, 23, 26, 44, 2, 5, 14, 25, 34, 42), ...ids('prof', 6, 8, 11, 15, 19)];
const SPRING_BASICS = ids('spring', 21, 52, 56, 59, 60, 8, 11, 23, 24, 25, 27, 29, 30, 31, 53);
const SPRING_EXTRA = [...ids('spring', 26, 33, 40, 54, 61, 62, 1, 3, 32, 34, 35, 41, 44, 13, 49), 'conc-64'];
const REST_BASICS = [...ids('rest', 1, 5, 6, 7, 14), 'arch-16', 'arch-27'];
const REST_EXTRA = [...ids('rest', 8, 10, 11, 15, 16, 17, 19, 20), 'arch-15', 'arch-23'];
const JPA_EXTRA = ids('per', 16, 20, 21, 23, 24, 26, 32, 37, 38, 8, 22, 25, 36);
const KAFKA_EXTRA = [...ids('kafka', 6, 7, 12, 15, 16, 17, 19), 'arch-21', 'arch-22', 'arch-36', 'arch-37', 'spring-39'];
const TESTS_BASICS = ids('tst', 12, 13, 14, 15, 16, 20);
const TESTS_EXTRA = [...TESTS_BASICS, ...ids('tst', 5, 17, 18, 19, 23, 25, 39, 7, 21, 22, 24, 29, 40)];
const SECURITY_EXTRA = ids('sec', 11, 38, 14, 15, 17, 20, 21, 22, 28, 30, 5, 8, 18, 19, 27, 33);
const ON_CALL = [...ids('inc', 8, 35, 2, 5, 6, 7, 9, 36, 28, 21, 24, 3, 4), ...ids('prof', 14, 18, 20)];
const KUBERNETES = [...ids('inc', 13, 27, 12, 14, 15, 18, 20, 10, 16, 17, 19), ...ids('prof', 12, 36), 'arch-38', 'arch-47'];

export const COMPANY_PREP: CompanyPrep[] = [
  {
    id: 'google',
    name: 'Google',
    kind: 'Big tech',
    leans: 'Graphs, dynamic programming and clean code under follow-ups',
    loop: ['Phone screen: one or two DSA problems', 'Two or three coding rounds', 'System design (from about 5 years)', '“Googleyness” and leadership', 'Team matching'],
    tip: 'The first solution is only the start. Each round adds a twist (“now it’s a stream”, “now it doesn’t fit in memory”), so talk through your reasoning and complexity all the time.',
    dsa: 'Graphs, topological sort, dynamic programming, intervals, tries',
    first: [...GRAPHS, ...DP, 'cs-10', 'col-52', 'arch-59', 'arch-71', 'beh-9', 'beh-11'],
    more: [...TREES, 'cs-1', ...ids('col', 44, 42, 53, 43, 38), 'cs-15', ...ids('arch', 62, 61, 66, 67, 63, 42, 6, 69), ...SCALE, 'conc-52', 'conc-48', 'conc-10', 'lld-19', ...STORIES],
    extra: [...ids('arch', 35, 10, 33, 39, 15), ...ids('col', 45, 54, 30, 49, 50, 14), 'conc-14', 'conc-33', 'conc-61', 'conc-40', 'inc-38', 'prof-18', 'prof-27', 'inc-22', 'tst-22'],
    drills: ['dsa', 'design', 'java'],
  },
  {
    id: 'amazon',
    name: 'Amazon',
    kind: 'Big tech',
    leans: 'Leadership Principles in every round, plus DSA, LLD and scale',
    loop: ['Online assessment', 'Two DSA rounds', 'Low-level design', 'High-level design (senior roles)', 'Bar raiser'],
    tip: 'About half of each round is behavioural. Prepare two stories per principle with numbers, and expect three or four follow-ups on each.',
    dsa: 'Trees, graphs and connected components, heaps, sliding window, two pointers',
    first: ['beh-10', 'beh-5', 'beh-4', 'beh-9', 'cs-6', 'cs-3', 'lld-12', 'arch-57', 'arch-70', 'lld-16', 'cs-10'],
    more: [...STORIES, 'beh-6', 'beh-11', ...TREES, 'cs-1', 'cs-5', 'cs-8', ...ids('col', 23, 38, 2, 43), ...ids('lld', 11, 13, 14, 1, 4), ...ids('arch', 56, 5, 30, 25, 26, 24, 66), ...SCALE, 'arch-6', ...ids('cs', 11, 12, 13), 'ops-10', 'ops-11', 'ops-12', 'ops-14', 'inc-37', 'inc-34'],
    extra: [...ON_CALL, ...KUBERNETES, 'prof-37', 'inc-38', ...ids('arch', 35, 10, 4, 39, 21, 22), 'col-49', 'col-50', 'tst-9', 'sec-38', 'spring-29'],
    drills: ['dsa', 'design', 'cloud'],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    kind: 'Big tech',
    leans: 'Trees, LLD with patterns, and design you can defend',
    loop: ['Online assessment', 'Two or three rounds mixing DSA and LLD', 'System design', 'Final round with a senior leader (“As Appropriate”)'],
    tip: 'Rounds mix a problem with a design question, and code must run or nearly run. The last interviewer often digs into one of your projects.',
    dsa: 'Binary trees and views, linked lists, strings, graphs, dynamic programming',
    first: ['cs-2', 'arch-60', 'lld-14', 'lld-19', 'lld-2', 'lld-3', 'cs-3', 'arch-62', 'arch-67', 'beh-2'],
    more: [...PATTERNS, 'lld-11', 'lld-15', ...TREES, 'cs-5', 'cs-7', 'cs-8', 'cs-14', ...ids('conc', 10, 28, 49, 52, 8), ...ids('col', 2, 23, 38), 'cs-11', ...ids('arch', 26, 30, 51, 42, 71, 6, 68), ...SCALE, ...STORIES],
    extra: [...ids('arch', 29, 35, 38, 39, 48, 15, 27), ...ids('col', 45, 49, 50, 21), ...ids('conc', 14, 20, 56, 61, 11), 'prof-8', 'prof-19', 'inc-38', ...ids('sec', 11, 38, 21, 20), 'tst-14', 'tst-17'],
    drills: ['dsa', 'design', 'java'],
  },
  {
    id: 'oracle',
    name: 'Oracle',
    kind: 'Big tech',
    leans: 'Core Java, trees, and SQL on a realistic schema',
    loop: ['Online test or phone screen', 'Java and DSA round', 'SQL, database and design round', 'Hiring manager round', 'Cloud teams (OCI): about five rounds with system design'],
    tip: 'You are expected to write SQL by hand and explain why the plan is good. Know OOP and Java 8 properly, and expect a puzzle now and then.',
    dsa: 'Binary trees and BSTs, linked lists, arrays and strings, stacks',
    first: ['cs-2', ...ids('sql', 1, 2, 10, 15, 16, 14), 'per-26', 'per-29', 'core-1', 'core-3', 'str-20', 'conc-10', 'per-39'],
    more: [...JAVA_FIRST, ...JAVA_DEEP, ...TREES, ...SQL, ...SQL_DEEP, ...ids('per', 27, 28, 34, 10), ...THREADS, 'cs-3', 'cs-14', ...ids('core', 15, 16, 18), ...SHIPPING, 'arch-20', 'arch-19', ...HR],
    extra: [...JAVA_EXTRA, ...COLLECTIONS_EXTRA, ...MODERN_EXTRA, ...JVM_EXTRA, ...JPA_EXTRA, ...ids('per', 30, 33, 12), ...THREADS_BASICS, 'mod-10', 'mod-42', 'inc-2', 'inc-3', 'inc-7'],
    drills: ['java', 'db', 'dsa'],
  },
  {
    id: 'uber',
    name: 'Uber',
    kind: 'Big tech',
    leans: 'Graphs, machine coding with threads, and real-time design',
    loop: ['CodeSignal-style online assessment', 'Two DSA rounds, often trees and graphs', 'Low-level design or machine coding, with concurrency', 'High-level design', 'Hiring manager'],
    tip: 'Two threads touching the same thing come up in the coding round. Say out loud what is shared, what locks it, and what happens when a driver doesn’t answer.',
    dsa: 'Graphs, shortest paths, BFS on grids, trees, union-find, heaps',
    first: [...GRAPHS, 'arch-54', 'lld-20', 'arch-58', 'arch-26', 'conc-48', 'conc-52', 'arch-63'],
    more: ['cs-1', 'cs-7', 'cs-8', 'cs-15', ...TREES, 'lld-10', 'lld-13', 'lld-16', 'lld-19', ...ids('conc', 8, 10, 13, 15, 27, 36, 47, 67), ...ids('arch', 57, 32, 34, 31, 71, 24, 50, 6, 7), ...SCALE, 'per-45', ...ids('kafka', 3, 10, 11, 13), 'inc-23', 'beh-9', ...STORIES],
    extra: [...ids('arch', 10, 4, 33, 35), ...KAFKA_EXTRA, ...THREADS_EXTRA, 'conc-40', 'conc-43', 'conc-51', ...ids('inc', 30, 38, 17, 19, 22, 29), 'prof-27', 'prof-18', 'prof-22', 'col-45'],
    drills: ['dsa', 'concurrency', 'design'],
  },
  {
    id: 'walmart',
    name: 'Walmart Global Tech',
    kind: 'Big tech',
    leans: 'Kafka and Redis internals, Spring, locking and inventory design',
    loop: ['Online test or DSA screen', 'Java and Spring round', 'Design round (LLD and HLD)', 'Hiring manager'],
    tip: 'Interviewers go into how things work inside: how a consumer group rebalances, what Redis does when memory is full, when optimistic locking fails.',
    dsa: 'Arrays, strings, sliding window, trees, priority queues',
    first: ['arch-70', 'per-4', 'per-43', 'arch-26', ...ids('kafka', 8, 13, 14, 10, 9), 'spring-19', 'spring-6', 'lld-11', 'arch-56'],
    more: [...SPRING, ...ids('spring', 37, 10, 28, 18), ...ids('kafka', 1, 2, 3, 4, 5, 11, 18), ...ids('per', 5, 9, 27, 2), 'inc-26', 'inc-11', ...THREADS, ...ids('col', 2, 3, 23), 'str-16', 'arch-20', 'arch-34', 'arch-2', 'arch-7', 'cs-1', ...SHIPPING, ...STORIES],
    extra: [...KAFKA_EXTRA, ...SPRING_EXTRA, ...ids('arch', 29, 52, 4), ...ON_CALL, ...KUBERNETES, ...JVM_EXTRA, 'per-30', 'per-24', 'per-8', 'conc-51', 'inc-30'],
    drills: ['java', 'cloud', 'design'],
  },
  {
    id: 'atlassian',
    name: 'Atlassian',
    kind: 'Big tech',
    leans: 'Practical code you extend live, a rate limiter, and five values',
    loop: ['Recruiter call and coding screen', 'Data structures round', 'Code design round', 'System design', 'Values and manager rounds'],
    tip: 'The code design round grows a small working solution step by step, so keep it simple and testable. Prepare one story for each of the company’s five values.',
    dsa: 'Hash maps, trees, intervals, design-style problems (rate limiter, LRU)',
    first: ['conc-48', 'arch-26', 'lld-16', 'lld-19', 'col-23', 'lld-18', 'beh-5', 'beh-3', 'arch-67'],
    more: [...ids('lld', 1, 4, 5, 9, 15), ...ids('col', 38, 52, 53, 24), 'cs-1', 'cs-2', 'cs-3', ...ids('tst', 1, 2, 8), ...ids('arch', 30, 9, 51, 8, 68, 69), 'ops-8', ...SCALE, 'per-41', 'ops-6', 'beh-9', 'beh-11', ...STORIES],
    extra: [...TESTS_EXTRA, ...ids('arch', 35, 39, 48, 49, 38), 'prof-37', 'inc-35', 'inc-30', ...REST_EXTRA, 'spring-46', 'col-50', 'col-31', 'conc-61', 'tst-30', 'tst-27'],
    drills: ['dsa', 'design', 'web'],
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    kind: 'Big tech',
    leans: 'Medium DSA, LLD such as a booking system, and your CV',
    loop: ['Online assessment with two problems', 'DSA round', 'Low-level design round', 'Hiring manager'],
    tip: 'Prepare LLD even if you’re told there won’t be any, and write the design down before you code. Have a real answer ready for how you use AI at work.',
    dsa: 'Heaps, intervals, arrays and strings, BFS on grids, dynamic programming',
    first: ['lld-13', 'lld-18', 'lld-11', 'col-24', 'col-52', 'per-5', 'per-41', 'beh-14', 'beh-2', 'conc-57'],
    more: [...PATTERNS, 'lld-10', 'lld-16', 'lld-19', 'cs-1', 'cs-2', 'cs-3', 'cs-7', 'cs-8', ...ids('col', 2, 6, 23), ...ids('conc', 10, 28, 25, 24), ...ids('arch', 26, 28, 8, 30, 68, 69), ...SCALE, 'cs-11', ...ids('sec', 2, 9), ...STORIES],
    extra: [...ids('arch', 29, 48, 49, 36), ...SECURITY_EXTRA, ...ids('col', 16, 21, 49, 50), ...THREADS_BASICS, 'tst-14', 'tst-17', 'tst-35', 'per-23', 'per-38', 'sec-29'],
    drills: ['dsa', 'java', 'design'],
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    kind: 'Indian product',
    leans: 'A 90-minute machine coding round, then DSA and design',
    loop: ['Machine coding: about 90 minutes and a review', 'DSA round', 'System design (senior roles)', 'Hiring manager'],
    tip: 'Running code with clean classes beats a perfect diagram. In the review they ask you to add a feature, so put interfaces where the problem hints at change.',
    dsa: 'Graphs, topological sort, binary search, dynamic programming, heaps',
    first: ['lld-10', 'lld-17', 'lld-13', 'lld-12', 'lld-1', 'lld-4', 'arch-56', 'arch-53', 'cs-5'],
    more: [...PATTERNS, ...MACHINE, 'lld-8', 'lld-9', 'cs-1', 'cs-3', 'cs-7', 'cs-8', ...ids('conc', 27, 67, 10, 24), ...ids('col', 2, 3, 38, 24), ...ids('arch', 70, 59, 5, 26, 34, 6), ...SCALE, 'inc-26', 'per-4', ...STORIES],
    extra: [...ids('arch', 35, 4, 52, 33, 48), 'conc-14', 'conc-61', 'conc-40', 'conc-32', 'per-30', 'inc-30', 'inc-6', 'inc-2', 'tst-13', 'tst-14', 'col-45', 'kafka-15', 'arch-22'],
    drills: ['dsa', 'design', 'java'],
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    kind: 'Indian product',
    leans: 'Machine coding, rate limiting and payments that never double-charge',
    loop: ['Machine coding round', 'DSA round', 'System design', 'Hiring manager'],
    tip: 'Expect payment thinking everywhere: what is pending, what is retried, and how you prove the money moved only once.',
    dsa: 'Arrays, strings, graphs, dynamic programming, design-style problems',
    first: ['arch-55', 'lld-17', 'lld-10', 'arch-26', 'conc-48', 'arch-5', 'arch-44', 'lld-12'],
    more: [...PATTERNS, ...MACHINE, 'lld-8', ...PAYMENTS, ...ids('conc', 67, 10, 27), 'cs-1', 'cs-3', 'cs-7', ...ids('kafka', 3, 14, 18), 'inc-23', 'inc-31', 'rest-18', 'sql-18', ...SCALE, ...STORIES],
    extra: [...ids('inc', 3, 5, 30, 36, 28), ...ids('arch', 36, 4, 37, 22, 52), 'conc-14', 'conc-32', 'conc-61', 'per-30', 'per-36', 'sec-18', 'sec-20', 'sec-27', 'spring-35', 'kafka-15', 'tst-13'],
    drills: ['dsa', 'finance', 'design'],
  },
  {
    id: 'swiggy',
    name: 'Swiggy',
    kind: 'Indian product',
    leans: 'LLD of everyday apps, HLD, and Spring basics',
    loop: ['DSA or online round', 'Low-level design or machine coding, about 90 minutes', 'High-level design', 'Hiring manager'],
    tip: 'Problems come from their world: filters, coupons, bookings, tracking. Open the app before the interview and think about how you would build one screen.',
    dsa: 'Trees (including building from traversals), graphs, sliding window, heaps',
    first: ['arch-57', 'sql-16', 'lld-12', 'cs-7', 'arch-58', 'lld-13', 'lld-10', 'spring-16', 'spring-5', 'arch-59'],
    more: [...PATTERNS, 'lld-11', 'lld-8', 'lld-20', 'cs-1', 'cs-2', 'cs-3', ...ids('spring', 17, 19, 6, 57, 10), ...ids('per', 1, 5, 9), ...ids('kafka', 1, 2, 3, 11), ...ids('arch', 54, 56, 34, 70, 7), ...SCALE, 'inc-1', 'inc-26', ...STORIES],
    extra: [...ids('arch', 35, 52, 4, 33), ...ids('inc', 30, 6, 5, 28, 2, 19), ...SPRING_BASICS, 'kafka-15', 'kafka-6', 'rest-16', 'conc-61', 'conc-22', 'per-24', 'prof-18'],
    drills: ['dsa', 'design', 'web'],
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    kind: 'Indian product',
    leans: 'Machine coding, notification-style HLD, and your own projects',
    loop: ['Machine coding round', 'Low-level design and code review', 'System design', 'Hiring manager with a project deep dive'],
    tip: 'Code must be modular enough to extend while they watch. Know the reason behind each design decision in your own project, and its alternatives.',
    dsa: 'Hash maps, strings, tries, design-style problems (search engine, in-memory database)',
    first: ['arch-30', 'lld-10', 'lld-16', 'arch-51', 'rest-18', 'arch-5', 'arch-55', 'per-46', 'beh-2'],
    more: [...PATTERNS, 'lld-17', 'lld-15', 'lld-8', 'lld-9', ...PAYMENTS, ...ids('rest', 9, 12, 13), ...ids('col', 39, 44, 53), ...ids('conc', 67, 48), ...ids('per', 2, 4, 29), 'sql-18', 'sec-36', ...SCALE, 'inc-37', ...STORIES],
    extra: [...REST_BASICS, ...REST_EXTRA, ...ids('arch', 36, 48, 49, 23, 52), 'inc-36', 'inc-28', 'inc-5', 'sec-20', 'sec-18', 'sec-19', 'sec-27', 'per-30', 'per-16', 'tst-13', 'tst-25', 'spring-54', 'arch-39'],
    drills: ['design', 'finance', 'web'],
  },
  {
    id: 'goldman',
    name: 'Goldman Sachs',
    kind: 'Finance & payments',
    leans: 'Collections internals, immutability, concurrency and careful DSA',
    loop: ['HackerRank test', 'CoderPad round with two problems', 'Super day: several rounds on DSA, Java, design and projects', 'Hiring manager'],
    tip: 'They look inside the classes you use every day: how HashMap resizes, why String is immutable, how PriorityQueue keeps its order.',
    dsa: 'Arrays, strings, hashing, heaps, dynamic programming, binary search',
    first: ['col-2', 'col-17', 'col-24', 'jvm-17', 'core-5', 'conc-60', 'core-3', 'arch-64', 'col-39', 'conc-10', 'per-14'],
    more: [...JAVA_FIRST, ...JAVA_DEEP, ...THREADS, ...ids('conc', 47, 52, 15, 38, 3), ...ids('col', 38, 33, 28, 12), 'jvm-1', 'jvm-12', 'jvm-13', ...SQL, ...ids('core', 6, 7, 15, 16), 'cs-1', 'cs-7', 'cs-8', 'lld-11', ...PATTERNS, ...STORIES],
    extra: [...JAVA_EXTRA, ...COLLECTIONS_EXTRA, ...THREADS_EXTRA, ...JVM_EXTRA, ...MODERN_EXTRA, ...ids('conc', 1, 40, 29, 2), ...ids('str', 3, 6, 32), 'jvm-30', 'jvm-27', ...ids('prof', 3, 4, 5, 22, 25), 'tst-14'],
    drills: ['java', 'dsa', 'concurrency'],
  },
  {
    id: 'jpmorgan',
    name: 'JPMorgan Chase',
    kind: 'Finance & payments',
    leans: 'Java 8, Spring Boot, multithreading, messaging and transactions',
    loop: ['HackerRank or online test', 'Java and Spring round', 'Design or project round', 'Manager round'],
    tip: 'A typical question joins two systems: a message is consumed, the database commits, the acknowledgement fails. Know who does what again, and why that is safe.',
    dsa: 'Arrays, strings, hash maps, linked lists, easy to medium level',
    first: ['spring-57', 'arch-2', 'kafka-14', 'str-16', 'conc-24', 'conc-25', 'per-13', 'per-2', 'spring-5', 'col-3', 'arch-44'],
    more: [...JAVA_FIRST, ...JAVA_DEEP, ...ids('str', 1, 2, 4, 5, 20, 23), ...THREADS, ...SPRING, ...ids('spring', 28, 38, 15), ...SERVICES, ...SQL, ...PAYMENTS, ...ids('tst', 1, 2, 11), 'core-19', ...SHIPPING, ...STORIES],
    extra: [...JAVA_EXTRA, ...STREAMS_EXTRA, ...MODERN_EXTRA, ...THREADS_EXTRA, ...SPRING_BASICS, ...SPRING_EXTRA, ...KAFKA_EXTRA, ...JPA_EXTRA, ...TESTS_EXTRA, 'spring-45', 'spring-63', 'conc-29', 'conc-64', 'tst-4'],
    drills: ['java', 'concurrency', 'finance'],
  },
  {
    id: 'morganstanley',
    name: 'Morgan Stanley',
    kind: 'Finance & payments',
    leans: 'Core Java, multithreading, Spring container basics and simple DSA',
    loop: ['Online test', 'Two technical rounds of about an hour', 'Manager round with team fit', 'HR'],
    tip: 'Expect plain Java programs next to theory: rotate an array, then explain what the collection you used does inside.',
    dsa: 'Array rotation, strings, linked lists, stacks and queues',
    first: ['conc-16', 'conc-8', 'conc-28', 'spring-6', 'spring-16', 'col-2', 'core-1', 'arch-64', 'jvm-18', 'per-13'],
    more: [...JAVA_FIRST, ...JAVA_DEEP, ...THREADS, ...ids('conc', 13, 15, 26, 47), ...SPRING, ...SQL, ...ids('jvm', 1, 10, 12), 'cs-1', 'lld-1', 'lld-3', 'arch-17', 'core-16', 'ops-13', ...HR, 'beh-3', 'beh-4'],
    extra: [...JAVA_EXTRA, ...COLLECTIONS_EXTRA, ...THREADS_EXTRA, ...JVM_EXTRA, ...SPRING_BASICS, ...ids('spring', 1, 3, 13), ...STREAMS_EXTRA, 'conc-1', 'conc-29', 'conc-30', 'prof-5', ...TESTS_BASICS],
    drills: ['java', 'concurrency', 'db'],
  },
  {
    id: 'paypal',
    name: 'PayPal',
    kind: 'Finance & payments',
    leans: 'Idempotency, Kafka, Spring Boot and fraud-aware design',
    loop: ['Online test or CodePair', 'DSA and Java round', 'System or role design', 'Manager round'],
    tip: 'Every design ends with money, so bring up duplicates, retries and reconciliation before they do.',
    dsa: 'Arrays, strings, sliding window, trees, heaps',
    first: ['arch-5', 'arch-65', 'arch-55', 'arch-44', 'inc-25', 'kafka-14', 'rest-13', 'rest-18', 'arch-1', 'lld-4'],
    more: [...PAYMENTS, ...JAVA_DEEP, ...THREADS, ...SPRING, ...SERVICES, ...SQL, 'per-2', 'per-4', 'per-31', ...ids('sec', 2, 6, 10, 26), 'arch-26', 'arch-7', 'cs-6', 'cs-13', 'lld-8', ...SCALE, ...STORIES],
    extra: [...SPRING_EXTRA, ...KAFKA_EXTRA, ...REST_BASICS, ...REST_EXTRA, ...SECURITY_EXTRA, ...ON_CALL, ...MODERN_EXTRA, 'arch-4', 'arch-52', 'spring-7', 'conc-11'],
    drills: ['java', 'finance', 'design'],
  },
  {
    id: 'visa',
    name: 'Visa',
    kind: 'Finance & payments',
    leans: 'Core Java and Spring Boot, SQL, security and high availability',
    loop: ['Online assessment', 'Java, DSA and SQL rounds', 'Design round', 'Manager round'],
    tip: 'Availability and security are the themes: time limits, standby systems, what gets logged and what must never be.',
    dsa: 'Arrays, strings, hash maps, dynamic programming, trees',
    first: ['arch-65', 'arch-5', 'sec-26', 'sec-23', 'sec-16', 'arch-24', 'spring-10', 'sql-2', 'col-2', 'per-31'],
    more: [...JAVA_FIRST, ...JAVA_DEEP, ...THREADS, ...SPRING, ...SERVICES, ...SQL, 'sql-18', ...PAYMENTS, ...ids('sec', 2, 4, 6, 12, 13), ...ids('core', 18, 19), 'cs-11', 'arch-12', 'arch-60', 'inc-33', 'jvm-1', ...STORIES],
    extra: [...JAVA_EXTRA, ...SPRING_BASICS, ...REST_BASICS, ...SECURITY_EXTRA, ...ids('sec', 7, 24, 25, 31, 32, 34, 35, 39, 3), ...ON_CALL, 'arch-39', 'arch-38', 'tst-28', 'tst-14', 'jvm-19'],
    drills: ['java', 'finance', 'db'],
  },
  {
    id: 'mastercard',
    name: 'Mastercard',
    kind: 'Finance & payments',
    leans: 'Java 8, Spring Boot, microservices and consistency',
    loop: ['Online test or first technical round', 'Java, Spring and microservices round', 'Design and project round', 'Manager or HR round'],
    tip: 'They like to follow one request through your services: what is synchronous, what is an event, and what happens when one step fails.',
    dsa: 'Strings, arrays, hash maps, streams-style puzzles',
    first: ['arch-1', 'arch-2', 'arch-17', 'spring-10', 'str-2', 'str-16', 'arch-5', 'kafka-14', 'rest-9', 'spring-65'],
    more: [...JAVA_FIRST, ...JAVA_DEEP, ...THREADS, ...ids('str', 4, 5, 20, 23), ...SPRING, ...SERVICES, ...SQL, ...PAYMENTS, ...PATTERNS, ...ids('tst', 1, 2, 3), 'arch-11', 'arch-6', 'core-19', ...SHIPPING, ...STORIES],
    extra: [...JAVA_EXTRA, ...STREAMS_EXTRA, ...SPRING_BASICS, ...SPRING_EXTRA, ...REST_BASICS, ...REST_EXTRA, ...TESTS_EXTRA, ...SECURITY_EXTRA, ...KUBERNETES, ...ids('arch', 23, 29, 48, 49), 'spring-36'],
    drills: ['java', 'finance', 'web'],
  },
  {
    id: 'tcs',
    name: 'TCS',
    kind: 'IT services',
    leans: 'Core Java, Java 8, Spring Boot and everything on your CV',
    loop: ['Technical round (often with small string programs)', 'Manager round', 'HR round', 'Sometimes a client round'],
    tip: 'Most questions start from your CV. For each technology you list, prepare one sentence on what it does and one on where you used it.',
    dsa: 'String and array programs, streams one-liners, easy level',
    first: ['core-1', 'core-2', 'str-22', 'str-52', 'spring-51', 'spring-20', 'spring-5', 'jvm-15', 'col-2', 'sql-1', 'beh-2'],
    more: [...JAVA_FIRST, 'col-3', 'col-8', 'col-17', 'col-20', ...ids('conc', 16, 17, 18, 24, 58, 59), ...ids('str', 1, 4, 20, 21, 23, 45), ...SPRING, ...SERVICES, ...SQL, 'mod-14', 'mod-25', ...SHIPPING, 'cs-11', 'cs-12', 'core-18', 'tst-11', 'tst-2', ...HR],
    extra: [...JAVA_EXTRA, ...THREADS_BASICS, ...SPRING_BASICS, ...REST_BASICS, ...TESTS_BASICS, ...ids('inc', 9, 13, 14, 27), 'prof-12', 'prof-14', 'jvm-19', 'jvm-26', 'per-16', 'per-20', 'per-21', 'sec-11', 'sec-14', 'sec-15', 'arch-47', 'arch-21', 'kafka-7'],
    drills: ['java', 'basics', 'web', 'process'],
  },
  {
    id: 'infosys',
    name: 'Infosys',
    kind: 'IT services',
    leans: 'Java 8 coding, @Transactional, HashMap and microservices',
    loop: ['Technical round, sometimes with two or three small programs', 'Manager round about your project and how you think', 'HR round'],
    tip: 'Know the defaults: when @Transactional rolls back, what HashMap does with equal hashes, what a Spring bean’s scope is if you say nothing.',
    dsa: 'String programs, arrays, streams one-liners, easy level',
    first: ['spring-57', 'per-7', 'col-3', 'col-2', 'str-14', 'str-16', 'spring-51', 'core-3', 'core-11', 'ops-15', 'sql-1'],
    more: [...JAVA_FIRST, 'col-8', 'col-17', 'col-19', ...ids('conc', 16, 18, 19, 24, 58, 59), ...ids('str', 1, 2, 4, 20, 22, 23, 51, 52), ...SPRING, ...SERVICES, ...SQL, 'mod-14', 'per-44', 'jvm-15', ...SHIPPING, 'cs-11', 'cs-12', 'core-18', ...HR],
    extra: [...JAVA_EXTRA, ...STREAMS_EXTRA.slice(0, 7), ...THREADS_BASICS, ...SPRING_BASICS, ...REST_BASICS, ...TESTS_BASICS, ...ids('inc', 9, 13, 14, 27), 'prof-12', 'prof-14', 'jvm-19', 'per-20', 'per-21', 'per-24', 'sec-11', 'arch-23', 'arch-21', 'kafka-7', 'spring-54'],
    drills: ['java', 'basics', 'web', 'process'],
  },
  {
    id: 'services',
    name: 'Accenture, Cognizant & Capgemini',
    kind: 'IT services',
    leans: 'Java 8, Spring Boot, REST, microservices and SQL basics',
    loop: ['One or two technical rounds', 'Manager or client round', 'HR round'],
    tip: 'Clear basics and calm explanations win. In a client round, speak about the project’s goal and your part before the technology.',
    dsa: 'String and array programs, easy level',
    first: ['spring-17', 'spring-22', 'rest-2', 'rest-3', 'str-13', 'core-2', 'core-5', 'per-1', 'arch-14', 'ops-15', 'sql-3', 'beh-1'],
    more: [...JAVA_FIRST, ...ids('col', 2, 3, 8, 17), ...ids('conc', 16, 18, 24, 58, 59), ...ids('str', 1, 4, 20, 22, 23), ...SPRING, ...SERVICES, ...SQL, 'mod-14', ...SHIPPING, 'cs-11', 'tst-11', 'tst-2', 'arch-9', 'arch-13', ...HR],
    extra: [...JAVA_EXTRA, ...THREADS_BASICS, ...SPRING_BASICS, ...REST_BASICS, ...TESTS_BASICS, ...ids('inc', 9, 13, 14, 27), 'prof-12', 'prof-14', 'per-20', 'per-21', 'sec-11', 'sec-15', 'arch-23', 'arch-47', 'arch-21', 'kafka-7', 'spring-36', 'rest-17', 'spring-54'],
    drills: ['java', 'basics', 'web', 'process'],
  },
];

export const COMPANY_KINDS: CompanyKind[] = ['Big tech', 'Indian product', 'Finance & payments', 'IT services'];

const BY_ID = new Map(COMPANY_PREP.map((c) => [c.id, c]));
export const getCompanyPrep = (id: string): CompanyPrep | undefined => BY_ID.get(id);

const PLAN = new Map(COMPANY_PREP.map((c) => [c.id, new Set([...c.first, ...c.more])]));
/** A company’s study plan, without repeats. */
export const companyPlanIds = (id: string): Set<string> => PLAN.get(id) ?? new Set();

const ALL = new Map(COMPANY_PREP.map((c) => [c.id, new Set([...c.first, ...c.more, ...c.extra])]));
/** Everything worth reading for a company: the plan, and what comes after it. */
export const companyQuestionIds = (id: string): Set<string> => ALL.get(id) ?? new Set();

const TAGGED = new Map<string, CompanyPrep[]>();
for (const pass of ['first', 'more', 'extra'] as const)
  for (const c of COMPANY_PREP)
    for (const q of c[pass]) {
      const list = TAGGED.get(q) ?? [];
      if (!list.includes(c)) list.push(c);
      TAGGED.set(q, list);
    }
/** Companies a question is worth preparing for, closest match first. */
export const companiesFor = (questionId: string): CompanyPrep[] => TAGGED.get(questionId) ?? [];
