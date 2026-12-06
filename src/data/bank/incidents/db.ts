import type { Authored } from '../author';

/** Production incidents: the database layer. */
export const DB_INCIDENTS: Authored[] = [
  {
    id: 'inc-1',
    title: 'Connection Pool Exhausted After a Release',
    difficulty: 'Solid',
    tags: ['DB layer', 'HikariCP', 'Spring', 'RCA'],
    scenario:
      'Twenty minutes after a release, checkout requests fail with “HikariPool-1 – Connection is not available, request timed out after 30000ms”. Database CPU is only 20%. The release added a fraud check: a call to an external API from inside the order service.',
    question: 'The database looks healthy but the app can’t get connections. How do you find the cause, stop the bleeding and prevent it?',
    points: [
      'Mitigate first: roll back, or switch the fraud check off with its flag. The pool frees up within seconds.',
      'Evidence: Hikari metrics show active connections pinned at max and pending threads climbing; a thread dump shows threads holding connections while waiting on the HTTP call.',
      'Root cause: the external call sits inside @Transactional, so each connection is held for the whole API latency. A slow API turns 10 connections into a queue.',
      'Fix: make remote calls outside the transaction, add HTTP and statement timeouts, and alert on pending connections, not just DB CPU.',
    ],
    answer: `### Triage
- Low DB CPU plus "connection is not available" means the **pool** is the bottleneck, not the database.
- Check Hikari metrics: \`hikaricp_connections_active\` pinned at max, \`hikaricp_connections_pending\` rising, connection usage time jumped right after the deploy.
- Roll back or turn the feature off. Mitigation comes before diagnosis.

### Finding the cause
- A thread dump shows many threads in \`SocketInputStream.read\` (the fraud API) *inside* a \`@Transactional\` frame, while others wait in \`HikariPool.getConnection\`.
- Little's law: 10 connections ÷ 2 s hold time = 5 requests/s maximum. Before the release the hold time was about 20 ms.
- \`leakDetectionThreshold\` would have logged the long-held connections with stack traces.

### Fix and prevention
- Call the external API **before** the transaction starts (or after commit). Transactions should contain database work only.
- Timeouts everywhere: HTTP read timeout, a pool \`connectionTimeout\` that fails fast, a statement timeout.
- Alert on pending threads and connection hold time.
- Load-test new remote dependencies with realistic latency, including the slow tail.`,
    pitfalls: [
      'Raising maximumPoolSize: it only moves the queue into the database and runs into max_connections.',
      'Blaming the database because the error message mentions connections.',
      'Debugging live for an hour instead of rolling back first.',
    ],
    followUps: [
      ['How would you have caught this before production?', 'A load test with the fraud API stubbed at realistic p99 latency, plus a dashboard of connection hold time per endpoint.'],
      ['When is a bigger pool the right answer?', 'When connections are held briefly and the database has spare capacity. Remember the total is pool size × pods.'],
    ],
    why: 'One of the most common Spring production incidents. It tests whether you read metrics before guessing and know what @Transactional really holds on to.',
  },
  {
    id: 'inc-2',
    title: 'Database CPU at 100% After a Deploy',
    difficulty: 'Solid',
    tags: ['DB layer', 'Indexes', 'Query plans', 'RCA'],
    scenario:
      'A release adds an “orders by customer email” search. Within an hour the primary database sits at 100% CPU, every endpoint slows down and the gateway starts returning 504s. The new endpoint gets only 3 requests per second.',
    question: 'How do you prove which query is responsible, and how do you recover without making it worse?',
    points: [
      'Find the query, don’t guess: pg_stat_statements (or the slow query log) sorted by total time puts the new query on top.',
      'EXPLAIN ANALYZE shows a sequential scan over 40M rows: there’s no index on email, or lower(email) defeats the one that exists.',
      'Mitigate: disable the endpoint or roll back, then build the index with CREATE INDEX CONCURRENTLY so writes aren’t blocked.',
      'Prevent: check plans for new queries against production-sized data, and set statement timeouts.',
    ],
    answer: `### Triage
- Every endpoint is slow, so it's a shared resource. DB CPU at 100% points at the database.
- \`pg_stat_statements\` ordered by \`total_exec_time\` (MySQL: the slow log or performance_schema digests). A query at 3 req/s that takes 4 s each burns several cores.
- \`pg_stat_activity\` shows many active copies of the same statement.

### Root cause
- \`EXPLAIN (ANALYZE, BUFFERS)\` → \`Seq Scan on orders\` filtering on \`lower(email)\`. Either no index, or an index on \`email\` that the function call can't use.
- Staging had 10k rows, so the scan looked instant there.

### Recovery
- Feature flag off or roll back first. Load drops immediately.
- \`CREATE INDEX CONCURRENTLY idx_orders_email ON orders (lower(email));\` A plain CREATE INDEX blocks writes for the whole build.
- Cancel runaway queries (\`pg_cancel_backend\`) if they keep piling up.

### Prevention
- \`statement_timeout\` per role, so one query can't eat the server.
- EXPLAIN new queries against a production-sized copy; review plans in code review.
- Alert on top-query regressions, not only on CPU.`,
    pitfalls: [
      'Scaling out the app pods: more pods send more copies of the slow query.',
      'Building the index without CONCURRENTLY on a busy table and blocking every write.',
      'Trusting timings from tiny staging data.',
    ],
    followUps: [
      ['Why can an index exist and still not be used?', 'A function on the column, an implicit type cast, a leading wildcard (LIKE ‘%x’), low selectivity, or stale statistics that make the planner prefer a scan.'],
      ['What does CREATE INDEX CONCURRENTLY cost?', 'It is slower, scans the table twice, can’t run inside a transaction, and if it fails it leaves an INVALID index you must drop.'],
    ],
    why: 'Tests the “measure, then act” habit: finding the query with evidence rather than restarting things.',
  },
  {
    id: 'inc-3',
    title: 'Deadlock Errors After a New Batch Job',
    difficulty: 'Hard',
    tags: ['DB layer', 'Deadlocks', 'Transactions', 'RCA'],
    scenario:
      'A nightly job now updates account balances in bulk. Since it went live, the payments API logs “deadlock detected” a few hundred times between 01:00 and 01:20, and some customer payments fail.',
    question: 'How do you find out which transactions deadlock, and how do you fix it for good?',
    points: [
      'Read the database’s deadlock report: Postgres logs both statements and the locks they held; MySQL’s SHOW ENGINE INNODB STATUS shows the latest deadlock.',
      'Typical cause: the job and the API lock the same rows in different orders. The job goes by account id; the API locks payer, then payee.',
      'Fix: lock rows in one consistent order everywhere, keep transactions short, and commit the job in small batches.',
      'Retry the deadlock victim once with a short backoff. Deadlocks will happen; they just shouldn’t be common.',
    ],
    answer: `### Evidence
- Postgres: the deadlock log entry lists both processes, their statements and the lock each waited for. Turn on \`log_lock_waits\`.
- MySQL: \`SHOW ENGINE INNODB STATUS\` → "LATEST DETECTED DEADLOCK"; enable \`innodb_print_all_deadlocks\` to keep them all.
- Line the errors up with the job schedule: they only happen while the job runs.

### Root cause
- A transfer does \`UPDATE account ... WHERE id = payer\`, then \`... WHERE id = payee\`.
- The job updates thousands of accounts in **one** transaction in id order. The API holds A and wants B; the job holds B and wants A. That's a cycle.
- One huge transaction holds thousands of locks for minutes, so collisions are guaranteed.

### Fix
- **Consistent lock order**: always lock the lower account id first (sort ids before updating).
- **Small transactions**: the job commits every 500 rows, so locks are held for milliseconds.
- **Retry the victim**: catch the deadlock exception (Spring translates it to \`CannotAcquireLockException\` / \`PessimisticLockingFailureException\`) and retry once or twice.
- For work queues, \`SELECT ... FOR UPDATE SKIP LOCKED\` avoids fighting over the same rows.`,
    pitfalls: [
      'Raising lock timeouts: deadlocks are detected straight away, so timeouts don’t matter.',
      'Adding retries without fixing the lock order.',
      'One giant transaction for the whole batch “for consistency”.',
    ],
    followUps: [
      ['How is a deadlock different from a lock wait timeout?', 'A deadlock is a cycle the database detects and breaks at once by killing one side. A lock wait timeout is a transaction waiting too long behind a slow holder.'],
      ['How do you test the fix?', 'Reproduce with two concurrent transactions in an integration test (Testcontainers), then watch the deadlock metric after release.'],
    ],
    why: 'Deadlocks appear in every system that mixes batch and online writes. Interviewers want lock ordering and transaction size, not just “add retries”.',
  },
  {
    id: 'inc-4',
    title: 'A Schema Migration That Took Production Down',
    difficulty: 'Hard',
    tags: ['DB layer', 'Deployment', 'Migrations', 'Flyway'],
    scenario:
      'A deploy runs a Flyway migration that adds a NOT NULL column with a default, plus an index, to the 200M-row orders table. The deploy hangs, every query touching orders queues up, and the site is down for 12 minutes.',
    question: 'What happened inside the database, and how should this migration have been written?',
    points: [
      'The ALTER needed an exclusive lock. It queued behind a long-running query, and every new query then queued behind the ALTER.',
      'Depending on the version, the default can force a full table rewrite, and a plain CREATE INDEX blocks writes for the whole build.',
      'Safe pattern: set lock_timeout and retry, add the column as nullable, backfill in batches, add the NOT NULL check as NOT VALID then VALIDATE, build indexes CONCURRENTLY.',
      'Ship schema changes separately from app changes (expand–contract), and rehearse migrations on production-sized data.',
    ],
    answer: `### What happened
- \`ALTER TABLE\` takes an **ACCESS EXCLUSIVE** lock. A reporting query held a conflicting lock, so the ALTER waited, and Postgres queues new lock requests **behind** the waiting ALTER. Everything stalled before the ALTER even started.
- Depending on the engine and version, a column with a default can rewrite the table, and a non-concurrent \`CREATE INDEX\` blocks writes until it finishes.

### During the incident
- Find the blocker with \`pg_stat_activity\` and \`pg_blocking_pids()\`, then cancel either the migration or the blocking query.

### Writing it safely
1. \`SET lock_timeout = '3s'\` so the migration fails fast instead of freezing traffic; retry it later.
2. Add the column as nullable.
3. Backfill in batches of a few thousand rows.
4. \`ADD CONSTRAINT ... CHECK (col IS NOT NULL) NOT VALID\`, then \`VALIDATE CONSTRAINT\`, which doesn't block writes.
5. \`CREATE INDEX CONCURRENTLY\` in its own migration, outside a transaction.

### Process
- Expand–contract: schema first, code second, cleanup last. Every step is backward compatible.
- Rehearse migrations against a restored copy of production to measure time and locks.`,
    pitfalls: [
      'Running long migrations automatically on startup from every pod.',
      'No lock_timeout, so the migration waits forever and blocks everyone behind it.',
      'Assuming “it took 2 seconds in staging” means anything at 200M rows.',
    ],
    followUps: [
      ['Should migrations run on application startup?', 'Fine for small, fast changes. Risky ones belong in a separate pipeline step, so one pod doesn’t hold locks while the others fail health checks.'],
      ['How does MySQL differ?', 'Many changes are online (INPLACE or INSTANT), but metadata locks queue the same way; big tables often use gh-ost or pt-online-schema-change.'],
    ],
    why: 'Zero-downtime schema change is a core senior skill, and the lock-queue behaviour separates people who have been burned from those who haven’t.',
  },
  {
    id: 'inc-5',
    title: 'Users Don’t See What They Just Saved',
    difficulty: 'Solid',
    tags: ['DB layer', 'Read replicas', 'Consistency', 'RCA'],
    scenario:
      'After moving read endpoints to a read replica, support tickets say “I updated my address and the page still shows the old one”. Refreshing a few seconds later fixes it. Replica lag graphs show 0.5–3 s at peak.',
    question: 'Explain the root cause and the ways to fix it without giving up the replica.',
    points: [
      'Replication is asynchronous: the write commits on the primary, and the next read lands on a replica that hasn’t applied it yet.',
      'Read-your-writes: read from the primary for a few seconds after a user writes, or route “my own data” endpoints to the primary.',
      'Or carry a position token (LSN or GTID) and only read from a replica that has caught up to it.',
      'Monitor replica lag and take lagging replicas out of rotation.',
    ],
    answer: `### Why it happens
- The primary commits and returns 200; the client immediately reloads the profile; the read goes to a replica 2 s behind.
- Lag grows with write bursts, long queries on the replica, or IO limits.

### Fixes, simplest first
- **Sticky to primary after a write**: flag the user or session for a few seconds after any write (cookie or Redis) and send their reads to the primary.
- **Route by endpoint**: data the user has just edited reads from the primary; browse and search pages use replicas.
- **Causal tokens**: return the commit position (Postgres \`pg_current_wal_lsn()\`, MySQL GTID); reads go to a replica whose replayed position has passed it.
- **Return the new state in the write response**, so the UI doesn't need an immediate read.

### Operations
- Alert on replication lag and remove lagging replicas from the pool.
- In Spring, routing is often \`AbstractRoutingDataSource\` keyed on \`@Transactional(readOnly = true)\`. Decide explicitly which reads may be stale.`,
    pitfalls: [
      'Sending every read to replicas without deciding which can tolerate stale data.',
      'Fixing it with a sleep in the client.',
      'Not monitoring lag, so a stuck replica serves data that is hours old.',
    ],
    followUps: [
      ['Would synchronous replication solve it?', 'Only if the replica must also apply the change before commit returns (remote_apply in Postgres), and then every write is slower and depends on replica health.'],
      ['How does this relate to CAP?', 'Async replicas trade consistency for latency and availability. Read-your-writes is a session guarantee you add on top.'],
    ],
    why: 'A very common incident after “just add a read replica”. It tests whether you know replication is asynchronous and what session consistency means.',
  },
  {
    id: 'inc-6',
    title: '“Too Many Connections” After Scaling Out',
    difficulty: 'Solid',
    tags: ['DB layer', 'Kubernetes pods', 'HikariCP', 'Capacity'],
    scenario:
      'To handle a sale, the team scales the order service from 6 to 30 pods. Within minutes new pods fail health checks with “FATAL: sorry, too many clients already”, and some existing pods start erroring too. The database has max_connections = 300.',
    question: 'Why did adding capacity cause an outage, and how should connections be sized across many pods?',
    points: [
      'Each pod opens its own pool: 30 pods × 20 connections = 600, double the database limit, before counting other services.',
      'Mitigate: scale back, or roll out a smaller pool size per pod as a config change. The database itself is fine.',
      'Size from the database down: the connections the DB can serve well, divided by the maximum pod count, is the pool per pod. Often 5–10 is plenty.',
      'At larger scale put a pooler (PgBouncer, RDS Proxy) in front, and cap autoscaling at what the database can take.',
    ],
    answer: `### Root cause
- Total connections = pods × pool size, summed over every service using the database. HikariCP keeps \`minimumIdle\` connections open even when idle.
- Postgres connections are processes; hundreds of them hurt performance long before \`max_connections\` is hit.

### Mitigation
- Scale down to a safe pod count, or roll out a lower \`maximumPoolSize\` (say 8). It's a config change, not code.

### Sizing properly
- Start from the database: e.g. 200 usable connections, shared by orders (up to 25 pods), billing and admin tools.
- Pool per pod = that service's budget ÷ its max replicas. Small pools are fine when transactions are short.
- Set the autoscaler's \`maxReplicas\` with the connection budget in mind.

### At larger scale
- **PgBouncer** in transaction mode (or RDS Proxy) multiplexes thousands of client connections onto a few hundred server connections. Session state (SET, advisory locks, some prepared statements) then behaves differently.`,
    pitfalls: [
      'Raising max_connections to 2000: memory and context switching make the database slower.',
      'Picking a pool size by habit (50!) without multiplying by replicas.',
      'Autoscaling the app with no ceiling while the database stays fixed.',
    ],
    followUps: [
      ['Why can a smaller pool be faster?', 'The database only does as much in parallel as its cores and disks allow. Extra connections just queue inside it with more contention; queuing in the app pool is cheaper and visible.'],
      ['What breaks with PgBouncer transaction pooling?', 'Anything tied to a session: SET variables, advisory locks, LISTEN/NOTIFY, and server-side prepared statements on older setups.'],
    ],
    why: 'A classic Kubernetes-era incident linking pods, the app and the database. It shows whether you think in system-wide budgets.',
  },
  {
    id: 'inc-7',
    title: 'A Reporting Query Slowed Down Checkout',
    difficulty: 'Solid',
    tags: ['DB layer', 'OLTP vs OLAP', 'Read replicas', 'RCA'],
    scenario:
      'Every Monday at 09:00 checkout latency triples for about 30 minutes. Nothing is deployed then. The finance team refreshes a dashboard at 09:00 that aggregates a year of orders on the same database.',
    question: 'How do you confirm the link, and how do you separate reporting from transactional traffic?',
    points: [
      'Confirm with data: at 09:00 the slow query log shows long aggregate queries, and DB CPU and IO spike exactly then.',
      'Heavy analytics compete with checkout for CPU, IO and cache; a year-long scan evicts the hot pages checkout depends on.',
      'Quick fixes: run the report on a replica, give the reporting role a statement timeout, schedule it off-peak.',
      'Real fix: a separate analytics store (pre-aggregated tables, or a warehouse fed by CDC) so reports never touch the primary.',
    ],
    answer: `### Confirming
- A weekly pattern with no deploy points at a scheduled job. Line up the latency graph with database metrics and the top queries for that window.
- Look for big sequential scans, sorts spilling to disk and a falling cache hit ratio.

### Why it hurts
- Checkout needs small, index-driven queries and a warm cache. A year-long aggregate reads gigabytes, evicts the cache and saturates IO.
- On Postgres a long query can also hold back vacuum (bloat) and hold locks that DDL waits behind.

### Fixes
- Short term: move reports to a **replica**, set \`statement_timeout\` on a separate reporting role and pool, schedule at night.
- Medium term: **pre-aggregate**: a daily summary table or a materialized view refreshed off-peak.
- Long term: stream changes (CDC into Kafka) to a **warehouse** built for analytics.`,
    pitfalls: [
      'Only scaling up the primary: the next report grows to fill it.',
      'Moving the report to a replica the app also reads from, without watching lag.',
      'Blaming “Monday traffic” without checking scheduled jobs.',
    ],
    followUps: [
      ['How can a long query on a replica still affect the primary?', 'With hot_standby_feedback on, the replica stops vacuum on the primary from cleaning rows it still reads, causing bloat. With it off, replica queries get cancelled instead.'],
      ['What is the trade-off of a materialized view?', 'Fast reads of precomputed data, but it’s only as fresh as the last refresh, and each refresh is itself a heavy query.'],
    ],
    why: 'Tests pattern recognition from time-correlated symptoms, and knowing why transactional and analytical work should be separated.',
  },
];
