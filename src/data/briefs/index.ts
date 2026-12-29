import type { Question } from '../types';
import type { Brief, BriefMap } from './types';
import { JVM_BRIEFS } from './jvm';
import { CONCURRENCY_BRIEFS } from './concurrency';
import { COLLECTIONS_BRIEFS } from './collections';
import { STREAMS_BRIEFS } from './streams';
import { MODERN_BRIEFS } from './modern';
import { SPRING_BRIEFS } from './spring';
import { PERSISTENCE_BRIEFS } from './persistence';
import { ARCHITECTURE_BRIEFS } from './architecture';
import { TESTING_BRIEFS } from './testing';
import { SECURITY_BRIEFS } from './security';
import { PROFILING_BRIEFS } from './profiling';
import { INCIDENTS } from '../bank/incidents';
import { REST } from '../bank/rest';
import { KAFKA } from '../bank/kafka';
import { CONCURRENCY_EXTRA } from '../bank/extra/concurrency';
import { SPRING_EXTRA } from '../bank/extra/spring';
import { ARCHITECTURE_EXTRA } from '../bank/extra/architecture';
import { PERSISTENCE_EXTRA } from '../bank/extra/persistence';
import { CORE } from '../bank/core';
import { SQL } from '../bank/sql';
import { LLD } from '../bank/lld';
import { DEVOPS } from '../bank/devops';
import { CS } from '../bank/cs';
import { BEHAVIORAL } from '../bank/behavioral';

export type { Brief } from './types';

/** Short model answers: the main points in the order you’d say them, plus a one-line answer per follow-up. */
export const BRIEFS: BriefMap = {
  ...JVM_BRIEFS,
  ...CONCURRENCY_BRIEFS,
  ...COLLECTIONS_BRIEFS,
  ...STREAMS_BRIEFS,
  ...MODERN_BRIEFS,
  ...SPRING_BRIEFS,
  ...PERSISTENCE_BRIEFS,
  ...ARCHITECTURE_BRIEFS,
  ...TESTING_BRIEFS,
  ...SECURITY_BRIEFS,
  ...PROFILING_BRIEFS,
  ...CONCURRENCY_EXTRA.briefs,
  ...SPRING_EXTRA.briefs,
  ...REST.briefs,
  ...KAFKA.briefs,
  ...INCIDENTS.briefs,
  ...ARCHITECTURE_EXTRA.briefs,
  ...PERSISTENCE_EXTRA.briefs,
  ...CORE.briefs,
  ...SQL.briefs,
  ...LLD.briefs,
  ...DEVOPS.briefs,
  ...CS.briefs,
  ...BEHAVIORAL.briefs,
};

/** Bullet lines of the deep dive, trimmed to their first sentence — a safety net for a question added without a brief. */
const fallback = (q: Question): Brief => ({
  points: q.idealAnswer
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^[*-]\s/.test(l))
    .map((l) => l.replace(/^[*-]\s+/, '').replace(/\*\*|`/g, '').split(/(?<=\.)\s/)[0])
    .slice(0, 4),
  followUps: [],
});

export const getBrief = (q: Question): Brief => BRIEFS[q.id] ?? fallback(q);
