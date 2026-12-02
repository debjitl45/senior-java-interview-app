import type { BriefMap } from './types';

export const PERSISTENCE_BRIEFS: BriefMap = {
  'per-1': {
    points: [
      'Load N parents, touch a lazy association on each, and Hibernate fires one query per parent: 1 + N.',
      'JOIN FETCH loads parents and children in one query — watch out for duplicates and pagination.',
      '@EntityGraph picks what to fetch per query; batch fetching (@BatchSize, default_batch_fetch_size) loads children in IN-batches.',
      'DTO projections fetch only the needed columns — the best default for reads. Catch N+1 with SQL logging or query-count tests.',
    ],
    followUps: [
      'Rows aren’t parents once a collection is joined, so the paging can’t happen in SQL — Hibernate loads everything and pages in memory.',
      'Fetching two List (bag) collections at once creates a Cartesian product Hibernate can’t untangle; fetch them separately, use Set, or batch fetching.',
      'Count statements (Hibernate Statistics or datasource-proxy) in an integration test and assert the expected number.',
    ],
  },
  'per-2': {
    points: [
      'READ UNCOMMITTED allows dirty reads; READ COMMITTED stops them; REPEATABLE READ stops non-repeatable reads; SERIALIZABLE stops all anomalies.',
      'Under READ COMMITTED two transactions can both see “slot free” and both insert — a check-then-act race.',
      'Best fix: let the database enforce it with a unique or exclusion constraint.',
      'Otherwise: an atomic conditional update, SELECT … FOR UPDATE, optimistic versioning, or SERIALIZABLE with retries.',
    ],
    followUps: [
      'Two transactions read the same data and update different rows, together breaking an invariant; with no write-write conflict, snapshots allow it.',
      'SSI runs on snapshots without blocking readers, tracks read-write dependencies and aborts one transaction on a dangerous cycle — so you must retry.',
      'Optimistic when conflicts are rare; measure the retry rate and latency — high retries mean go pessimistic or redesign.',
    ],
  },
  'per-3': {
    points: [
      'Four states: transient (new), managed (in the persistence context), detached (context closed), removed.',
      'The persistence context is a first-level cache — one instance per id — and keeps a snapshot of each managed entity.',
      'At flush, dirty checking compares entities with their snapshots and issues UPDATEs automatically.',
      'merge copies a detached entity onto a managed copy and returns it — use the return value. save() on an unknown id inserts.',
    ],
    followUps: [
      'Before commit, before queries that touch affected tables (AUTO mode), and on an explicit flush(); AUTO keeps queries consistent with pending changes.',
      'Staleness, cross-node invalidation and memory; worth it for read-mostly reference data.',
      'With assigned ids Spring Data can’t tell new from existing, so isNew() avoids merge’s extra SELECT.',
    ],
  },
  'per-4': {
    points: [
      'Optimistic: a version column checked on update; a conflict fails and is retried — cheap when conflicts are rare.',
      'Pessimistic: SELECT … FOR UPDATE makes others wait — steady under contention, but holds locks.',
      'On hot rows, optimistic locking turns into retry storms and wasted work.',
      'Hybrid: keep optimistic by default, detect hot keys and lock or queue them, retry with jitter, or split the hot row.',
    ],
    followUps: [
      'Split one hot row into N rows, update a random one, and sum them on read.',
      'OPTIMISTIC checks the version at commit; FORCE_INCREMENT also bumps it even if the entity didn’t change, protecting the whole aggregate.',
      'Set lock and statement timeouts, and alert on lock waits and long-running transactions.',
    ],
  },
  'per-5': {
    points: [
      'A database has limited cores and disks; more connections add context switching, lock contention and memory pressure.',
      'Past a point, throughput falls and latency climbs — congestion collapse.',
      'Size it small: start near cores × 2 (plus disks) or use Little’s law, then measure.',
      'Let requests queue in the application with a timeout, not inside the database; with many instances, add PgBouncer.',
    ],
    followUps: [
      'Connections ≈ queries per second × average query time — 500 qps × 20 ms = 10, plus headroom.',
      'Session state doesn’t survive between transactions: server-side prepared statements, SET variables, advisory locks, LISTEN.',
      'Active connections climb and never fall back while throughput stays flat; wait times and timeouts rise.',
    ],
  },
  'per-6': {
    points: [
      'The planner usually picks one index per table; three single-column indexes rarely combine well.',
      'A composite index works left to right — the leftmost-prefix rule.',
      'Order its columns: equality predicates first, then ranges, then ORDER BY columns.',
      'Covering indexes skip table lookups; functions on columns, type mismatches and leading wildcards defeat indexes. Check with EXPLAIN ANALYZE.',
    ],
    followUps: [
      'After a range, entries are sorted by the range column first, so later columns aren’t ordered across it.',
      'When the query matches a large share of rows or the table is small — sequential reads beat random lookups.',
      'Every write must update each index (more I/O, WAL and bloat); keep it if important reads gain more than writes lose.',
    ],
  },
  'per-7': {
    points: [
      'Self-invocation bypasses the proxy, so the inner @Transactional is ignored — move the method to another bean.',
      'By default only unchecked exceptions and Errors roll back; use rollbackFor for checked ones.',
      'Propagation: REQUIRED (join or create), REQUIRES_NEW (suspend, new connection), NESTED (savepoint), plus SUPPORTS, MANDATORY, NEVER, NOT_SUPPORTED.',
      'Also: private methods aren’t proxied, and catching the exception inside hides the failure.',
    ],
    followUps: [
      'A JDK proxy exposes only interface methods; CGLIB (Boot’s default) subclasses the class and can’t intercept final methods.',
      'NESTED sets a savepoint on the same connection; REQUIRES_NEW uses a second connection that commits independently.',
      'Manual flush, no dirty checking and no snapshots; the JDBC connection may be marked read-only.',
    ],
  },
  'per-8': {
    points: [
      'During a rolling deploy old and new code run together, so every schema state must work with both.',
      'Expand–contract: add the new column, dual-write and backfill in batches, switch reads, stop using the old, drop it — separate deploys.',
      'Safe DDL: additive only, no in-place renames, indexes built concurrently, short lock timeouts.',
      'Tools: Flyway or Liquibase, plus gh-ost or pt-osc for big MySQL tables.',
    ],
    followUps: [
      'Data written after the migration can’t be reversed safely; roll forward with a fix instead.',
      'Check query stats (pg_stat_statements), search the code, and leave the column unused for a while before dropping it.',
      'It builds a shadow table, copies rows in chunks, replays live changes from the binlog, then swaps the tables atomically.',
    ],
  },
  'per-9': {
    points: [
      'Patterns: cache-aside (most common), read-through, write-through, write-behind, refresh-ahead.',
      'Invalidate by deleting the key after the commit, not by updating it; versions or CDC make it reliable.',
      'Stampedes: single-flight per key, probabilistic early expiry, stale-while-revalidate.',
      'TTLs with jitter are the safety net — and measure hit rate and staleness.',
    ],
    followUps: [
      'Invalidations follow the committed changelog, so no write path can forget them; consistency becomes eventual with a small lag.',
      'Each reader independently refreshes early with rising probability near expiry, so refreshes spread out without locks.',
      'For very hot keys where the network hop matters, if a few seconds of staleness are fine.',
    ],
  },
  'per-10': {
    points: [
      'Concatenation mixes code and data, so input can change the query’s structure.',
      'A PreparedStatement sends SQL with placeholders and the values separately — values never become SQL.',
      'Identifiers such as table or column names and sort direction can’t be parameters — map them through an allowlist.',
      'Build dynamic filters with placeholders (Criteria, jOOQ), and give the DB user least privilege.',
    ],
    followUps: [
      'The database can reuse the parsed plan for the same statement text.',
      'Parse it into a syntax tree, allowlist fields and operators, then generate parameterised SQL.',
      'Data stored safely is later concatenated into another query, so reviewing only the input path misses it.',
    ],
  },
  'per-11': {
    points: [
      'Writing to the database and publishing to a broker separately can lose events or publish phantom ones.',
      'Outbox: store the business change and an event row in the same local transaction.',
      'A relay publishes outbox rows — CDC such as Debezium (preferred) or a polling publisher.',
      'Delivery is at-least-once: give events ids, make consumers idempotent, and keep per-aggregate order via the partition key.',
    ],
    followUps: [
      'It reads the transaction log in commit order and stores its position, resuming from there after a restart.',
      'Use the aggregate id as the partition key, so one consumer handles each aggregate in order.',
      'Consumers record processed event ids in the same transaction as their changes, so duplicates are skipped.',
    ],
  },
  'per-12': {
    points: [
      'OFFSET re-reads every skipped row (O(n²)); use keyset pagination: WHERE id > :last ORDER BY id LIMIT n.',
      'The persistence context grows without bound — flush and clear per chunk, or use a StatelessSession or streaming JDBC.',
      'Write with JDBC batching (and no IDENTITY ids).',
      'Protect the live system: throttle, keep transactions short, run off-peak, and checkpoint so it can restart.',
    ],
    followUps: [
      'Its driver uses a cursor for fetchSize only inside a transaction; otherwise it loads the whole result set.',
      'When the transformation fits in SQL — the data never leaves the database, so it’s far faster.',
      'JobRepository stores job and step executions plus the ExecutionContext (e.g. reader position), so a restart resumes after the last chunk.',
    ],
  },
  'per-13': {
    points: [
      'Atomicity: debit and credit both happen or neither does.',
      'Consistency: constraints hold — no negative balance, valid foreign keys.',
      'Isolation: concurrent transfers don’t see each other’s half-done work; levels trade safety for speed.',
      'Durability: once committed it survives a crash, thanks to the write-ahead log.',
    ],
    followUps: [
      'READ COMMITTED with row locks taken in a consistent order, or atomic conditional updates; SERIALIZABLE with retries also works.',
      'A commit can be acknowledged before the replica has it, so a failover can lose recent transactions.',
    ],
  },
  'per-14': {
    points: [
      'DataSource hands out pooled connections; Connection → PreparedStatement → ResultSet.',
      'The pool ran dry because connections weren’t closed when exceptions were thrown.',
      'Use try-with-resources for the Connection, PreparedStatement and ResultSet.',
      'For transactions: setAutoCommit(false), commit, and roll back in the catch block.',
    ],
    followUps: [
      'How many rows the driver pulls per round trip.',
      'It translates SQLExceptions, using SQL state and vendor codes, into Spring’s DataAccessException hierarchy.',
    ],
  },
  'per-15': {
    points: [
      'JPA (Jakarta Persistence) is a specification: annotations plus the EntityManager API.',
      'Hibernate is the main implementation, with extras such as filters, batch fetching and natural ids.',
      'Spring Data JPA sits on top: repositories, derived queries, paging.',
      'Flushing, lazy loading and dirty checking still follow JPA/Hibernate rules underneath.',
    ],
    followUps: [
      'persist vs merge, flush, clear, detach, refresh and lock control.',
      'For example @BatchSize, StatelessSession, @Formula, filters for multi-tenancy, natural ids.',
    ],
  },
  'per-16': {
    points: [
      'Prefer surrogate keys; enforce natural keys with unique constraints.',
      'IDENTITY learns the id only after the INSERT, so Hibernate can’t batch inserts.',
      'SEQUENCE with an allocationSize preallocates ids, so JDBC batching works.',
      'Random UUIDv4 scatters inserts across the B-tree (page splits, cache misses); UUIDv7 is time-ordered.',
    ],
    followUps: [
      'How many ids Hibernate hands out per sequence call; it must match the sequence’s increment, or ids collide or skip.',
      'A 48-bit Unix millisecond timestamp, then version bits and random bits — sortable by time.',
    ],
  },
  'per-17': {
    points: [
      'INNER keeps matches only; LEFT keeps every left row; RIGHT and FULL OUTER keep unmatched rows too; CROSS is every combination.',
      'Missing customers: use LEFT JOIN to keep customers without orders.',
      'Duplicate rows: joining two one-to-many tables multiplies rows — aggregate separately or use EXISTS.',
      'Trap: a WHERE filter on the right table turns a LEFT JOIN into an INNER one — put it in ON.',
    ],
    followUps: [
      'When you only check presence: it stops at the first match and never multiplies rows.',
      'Fetch-joining two collections multiplies rows the same way — fetch them in separate queries.',
    ],
  },
  'per-18': {
    points: [
      'Normalise so each fact is stored once: atomic values (1NF), no partial or transitive dependencies (2NF, 3NF).',
      'Point-in-time data isn’t duplication: an order’s shipping address at purchase must not change later.',
      'So copying the address onto the order is right — it’s history, not current data.',
      'Denormalise deliberately for read speed, with a clear way to keep the copies consistent.',
    ],
    followUps: [
      'Update it in the same transaction or a trigger, or asynchronously from events with periodic reconciliation.',
      'A central fact table with foreign keys to dimension tables, used for analytics.',
    ],
  },
  'per-19': {
    points: [
      'Lazy associations are proxies loaded on first access, which needs an open persistence context.',
      'LazyInitializationException means a lazy field was touched after the session closed.',
      'EAGER everywhere loads data every time and causes N+1 and huge joins.',
      'Fix: fetch what you need inside the transaction (fetch join, entity graph) or return DTOs.',
    ],
    followUps: [
      'Lazy loads of the same association are grouped into IN queries of that size.',
      'Fetch each collection in its own query, or use batch fetching.',
    ],
  },
  'per-20': {
    points: [
      'The owning side holds the foreign key, and only its changes are written.',
      'mappedBy marks the inverse side — Hibernate ignores changes made only there.',
      'The bug: adding the child only to parent.children never sets child.parent, so nothing is saved.',
      'Keep both sides in sync with helper methods such as addChild().',
    ],
    followUps: [
      'For bags (unindexed lists) it can’t identify single rows, so it recreates the collection; use a Set or @OrderColumn.',
      'When the relationship carries its own data — quantity, role, timestamps.',
    ],
  },
  'per-21': {
    points: [
      'Cascading passes operations (persist, merge, remove) from parent to children.',
      'orphanRemoval deletes a child once it’s removed from the parent’s collection.',
      'Cascade only from an aggregate root to the entities it owns — never on @ManyToOne.',
      'Cascaded removes load and delete children one by one; bulk-delete large sets.',
    ],
    followUps: [
      'REMOVE deletes children when the parent is deleted; orphanRemoval also deletes a child dropped from the collection.',
      'Hibernate tracks the original collection instance; replacing it breaks tracking — modify the existing collection instead.',
    ],
  },
  'per-22': {
    points: [
      'It’s hard because ids are null until persisted and entities may be proxies.',
      'Best option: a business key that never changes.',
      'With generated ids: equal only when both ids are non-null and equal, with a constant hashCode per class.',
      'Handle proxies with instanceof; avoid Lombok @Data (all fields, lazy loads, recursion).',
    ],
    followUps: [
      'When entities never go into sets or maps across persistence contexts and you never compare detached copies.',
      'It stays valid when the id is assigned later; the cost is slower hash collections, fine for small ones.',
    ],
  },
  'per-23': {
    points: [
      'JPQL: entity-based, portable — good for static queries.',
      'Criteria, Specifications or Querydsl for dynamic queries.',
      'Native SQL for database features such as window functions and CTEs.',
      'For a read-only dashboard use DTO projections — no dirty-checking snapshots. Entities for writes, projections for reads.',
    ],
    followUps: [
      'Spring Data backs the interface with a proxy over the query result, selecting only the needed columns.',
      'For complex, reusable read logic or aggregations, mapped as a read-only entity.',
    ],
  },
  'per-24': {
    points: [
      'First-level cache: per EntityManager, always on, one instance per id.',
      'Second-level cache: shared across sessions, stores entity data by id — for read-mostly reference data.',
      'Query cache: stores the ids a query returned, invalidated by any change to its tables.',
      'Enable L2 selectively; rarely use the query cache.',
    ],
    followUps: [
      'It soft-locks entries during an update, so other readers go to the database until the commit.',
      'An application cache gives explicit keys and invalidation and can store DTOs; L2 is transparent but entity-shaped.',
    ],
  },
  'per-25': {
    points: [
      'Set hibernate.jdbc.batch_size.',
      'IDENTITY ids silently disable insert batching — use SEQUENCE with pooled allocation.',
      'Turn on order_inserts and order_updates so statements group.',
      'Flush and clear every N entities, and enable driver rewrites (reWriteBatchedInserts, rewriteBatchedStatements).',
    ],
    followUps: [
      'isNew() sees a non-null id, so it merges — a SELECT per entity. Implement Persistable or call persist.',
      'Modify in chunks with batch_size and order_updates, or run a bulk UPDATE or JDBC batch.',
    ],
  },
  'per-26': {
    points: [
      'Read the plan from the innermost node outward; EXPLAIN ANALYZE shows actual time, rows and loops.',
      'Scans: Seq, Index, Index Only, Bitmap. Joins: Nested Loop, Hash, Merge.',
      'A big gap between estimated and actual rows points to stale or missing statistics.',
      'Actions: a composite index, ANALYZE, extended statistics, or a query rewrite.',
    ],
    followUps: [
      'Shared hits vs reads — how many pages came from cache versus disk.',
      'When it would read a large share of the table anyway, or the table is tiny.',
    ],
  },
  'per-27': {
    points: [
      'Two transactions each hold a lock the other needs; the database spots the cycle and aborts one.',
      'Prevent it with a consistent lock order, such as by id.',
      'Lock what you need up front and keep transactions short.',
      'Deadlocks are retryable: retry the whole transaction with backoff, and read the database’s deadlock logs.',
    ],
    followUps: [
      'Put @Retryable on a method outside the @Transactional one (or loop with TransactionTemplate), catching deadlock exceptions.',
      'Rarely — it takes no read locks — but the UPDATEs still lock rows and can deadlock.',
    ],
  },
  'per-28': {
    points: [
      'PostgreSQL MVCC keeps multiple row versions: an UPDATE writes a new tuple and readers use snapshots.',
      'Old versions become dead tuples; VACUUM removes them once no running transaction can see them.',
      'A six-hour open transaction kept every old version alive — bloat and slow queries.',
      'Fixes: kill long and idle transactions (idle_in_transaction_session_timeout), tune autovacuum, rely on HOT updates.',
    ],
    followUps: [
      'Transaction ids are 32-bit; if VACUUM doesn’t freeze old rows, ids wrap and the database stops to protect data.',
      'InnoDB updates rows in place and keeps old versions in the undo log, so no table bloat — but long transactions grow the undo log.',
    ],
  },
  'per-29': {
    points: [
      'Composite column order follows the leftmost-prefix rule.',
      'Equality columns first, then sort columns, then the range column.',
      'Covering indexes (INCLUDE) answer the query without touching the table.',
      'Partial indexes cover only the rows you query (WHERE status = ‘OPEN’); every index costs writes.',
    ],
    followUps: [
      'Hash for equality only; GIN for arrays, JSONB and full-text; BRIN for huge, naturally ordered tables like time series.',
      'If many rows match, an index on that column alone barely helps — combine it in a composite or partial index.',
    ],
  },
  'per-30': {
    points: [
      'SELECT … FOR UPDATE SKIP LOCKED lets each worker claim different rows without waiting.',
      'Claim in a short transaction (status plus lease), process, then mark it done.',
      'Robustness: lease timeouts for crashed workers, at-least-once processing, retries with a dead state.',
      'Index status and run time; it suits moderate volumes and needs no broker.',
    ],
    followUps: [
      'Add a priority column and ORDER BY priority, created_at, with a matching index.',
      'Workers LISTEN on a channel and inserts NOTIFY it, so they wake at once; keep a slow poll as a fallback.',
    ],
  },
  'per-31': {
    points: [
      'Lost update: two transactions read-modify-write the same row. Write skew: they read overlapping data and write different rows.',
      'Repeatable Read (snapshot isolation) only catches write-write conflicts on the same row, so write skew slips through.',
      'Prevent it with SERIALIZABLE (SSI) plus retries, or lock the rows you read with FOR UPDATE.',
      'Or materialise the conflict into a row both must update, or use a constraint.',
    ],
    followUps: [
      'New rows that match an earlier search; write skew often involves one (check “none exists”, then insert).',
      'InnoDB uses gap and next-key locks for locking reads, blocking some phantoms; plain reads still use snapshots.',
    ],
  },
  'per-32': {
    points: [
      'Teams use soft deletes for undo and audit.',
      'Costs: every query must filter, unique constraints break (needing partial unique indexes), tables grow, and legal erasure isn’t met.',
      'Alternatives: archive tables, audit or history tables, or a status with real business meaning.',
      'Fine for small tables with an explicit undo need.',
    ],
    followUps: [
      'Move the row back in one transaction — insert into the main table, delete from the archive — checking constraints.',
      'Encrypt personal data with a per-user key and delete the key, making the data unreadable everywhere, backups included.',
    ],
  },
  'per-33': {
    points: [
      'Audit columns (created/updated by and at) show only the latest change.',
      'History tables keep every version — via Hibernate Envers, triggers, SQL:2011 system-versioned tables, or CDC.',
      'Bitemporal data tracks valid time (when it was true) and transaction time (when it was recorded).',
      'Event sourcing stores every change as an event; choose by the queries you need.',
    ],
    followUps: [
      'AuditReader.find(Entity.class, id, date), or query at the revision for that date.',
      'When the business needs to replay and reason about changes, not just record them.',
    ],
  },
  'per-34': {
    points: [
      'PostgreSQL declarative partitioning splits a table by range, list or hash.',
      'Benefits: retention by dropping old partitions, and partition pruning for queries.',
      'Pitfalls: queries must filter on the partition key, unique constraints must include it, and too many partitions slow planning.',
      'Partitioning lives inside one database — it isn’t sharding.',
    ],
    followUps: [
      'Use one shared sequence or UUIDs; unique constraints must include the partition key.',
      'Create the partitioned table, dual-write (or trigger), backfill in batches, then swap the names.',
    ],
  },
  'per-35': {
    points: [
      'Hibernate queues changes and flushes them in a fixed order: inserts, updates, collection changes, deletes last.',
      'So deleting a row and inserting one with the same unique value runs the insert first — constraint violation.',
      'Fixes: update the existing row, flush after the delete, or use deferrable constraints.',
      'AUTO flush also runs before queries that touch affected tables.',
    ],
    followUps: [
      'By default Hibernate flushes everything before a native query, unless you declare the tables it touches.',
      'A bulk DELETE then batched inserts, or diff the collections and update only what changed.',
    ],
  },
  'per-36': {
    points: [
      'Leaked connections never return to the pool; idle-in-transaction sessions hold locks and block VACUUM.',
      'Find leaks with HikariCP’s leakDetectionThreshold stack traces.',
      'Find idle transactions in pg_stat_activity (state, xact_start), then the code holding them.',
      'Fix: try-with-resources, short transactions, no remote calls inside them, idle_in_transaction_session_timeout.',
    ],
    followUps: [
      'Its snapshot may still need old row versions, so VACUUM can’t remove them.',
      'connectionTimeout of a few seconds, maxLifetime below the network or database idle limit, and leak detection near the longest expected use.',
    ],
  },
  'per-37': {
    points: [
      'JPA shines for rich domain models whose state changes on aggregates.',
      'SQL-first tools (jOOQ, JdbcTemplate, JdbcClient) shine for complex queries, reporting and bulk data.',
      'Decide by workload: commands on aggregates → JPA; queries and bulk work → SQL.',
      'Mixing both in one app is normal.',
    ],
    followUps: [
      'Both use the same DataSource and Spring transaction manager, so they share one connection and transaction.',
      'A fluent API over JdbcTemplate with named parameters and simple row mapping.',
    ],
  },
  'per-38': {
    points: [
      'Check-then-insert is a race: two requests both pass the check.',
      'Use database constraints for invariants: unique, foreign key, check and exclusion constraints.',
      'Application validation still gives early, friendly error messages.',
      'Do both, and translate constraint violations into clear errors; constraints also make writes idempotent.',
    ],
    followUps: [
      'Shard by the unique key so duplicates land on the same shard, or keep a global lookup table.',
      'For upserts — idempotent writes where a duplicate should update instead of fail.',
    ],
  },
  'per-39': {
    points: [
      'A B+ tree keeps keys sorted in pages: leaves hold entries, inner pages route.',
      'Sequential keys append to the rightmost leaf, which stays in memory.',
      'Random keys land on random leaves that may need disk reads, causing page splits and bloat.',
      'In clustered tables (InnoDB) the table itself is ordered by key — prefer sequential ids or UUIDv7.',
    ],
    followUps: [
      'Rows are stored in primary-key order; InnoDB and SQL Server do this by default, PostgreSQL doesn’t.',
      'Free space left in each page absorbs inserts and updates before a split is needed.',
    ],
  },
  'per-40': {
    points: [
      'Changes go to the WAL and are flushed to durable storage before commit returns; recovery replays it.',
      'Group commit flushes many transactions with one fsync.',
      'synchronous_commit = off acknowledges before the flush — fast, but recent commits can be lost (no corruption).',
      'Volatile disk caches can lose or tear writes and corrupt data; async replicas can miss acknowledged commits.',
    ],
    followUps: [
      'After a checkpoint, the first change to a page logs the whole page so a torn page can be repaired.',
      'Frequent checkpoints shorten recovery but add I/O and full-page writes.',
    ],
  },
  'per-41': {
    points: [
      'Shared schema with tenant_id: cheap and simple, but cross-tenant leaks are a risk — add row-level security.',
      'Schema per tenant: better isolation, harder migrations at scale.',
      'Database per tenant: strongest isolation and regional placement, highest cost.',
      'Hybrid: shared pools for small tenants, dedicated databases for big ones, routed through a tenant catalog.',
    ],
    followUps: [
      'Set the tenant in a session variable at the start of each transaction (SET LOCAL); policies filter on it.',
      'Copy the data, stream changes with CDC, switch routing in the catalog, then verify and clean up.',
    ],
  },
  'per-42': {
    points: [
      'B-trees update in place: fast reads, but random writes and write amplification.',
      'LSM trees buffer writes in a memtable and flush sorted SSTables sequentially: fast writes.',
      'Reads may check several SSTables (Bloom filters help); compaction merges them at an I/O cost.',
      'Write-heavy telemetry favours LSM — you trade read, write and space overhead (the RUM conjecture).',
    ],
    followUps: [
      'Deletes are markers that reads must skip over until compaction removes them.',
      'Each level holds non-overlapping SSTables, so a read checks at most one file per level.',
    ],
  },
};
