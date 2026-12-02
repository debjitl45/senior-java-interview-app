import type { BriefMap } from './types';

export const ARCHITECTURE_BRIEFS: BriefMap = {
  'arch-1': {
    points: [
      '2PC: a coordinator asks everyone to prepare, then commit — atomic but blocking, and a coordinator failure leaves locks held.',
      'A saga is a chain of local transactions, each with a compensating action if a later step fails.',
      'Choreography: services react to each other’s events (flow is implicit). Orchestration: a coordinator drives each step (explicit, easier to monitor).',
      'Sagas lack isolation: use semantic locks (PENDING states), commutative updates, and put risky steps last.',
    ],
    followUps: [
      'The outbox: write the event to a table in the same local transaction and relay it to Kafka by CDC or polling.',
      'Its state is persisted, so on restart it resumes from the last recorded step — which is why steps must be idempotent.',
    ],
  },
  'arch-2': {
    points: [
      'Dual write: updating the database and publishing to a broker can’t be atomic — events get lost or invented.',
      'Outbox: write the event row in the same local ACID transaction as the business change.',
      'Polling publisher: query unsent rows on a schedule — simple, but adds latency and load.',
      'Log tailing (CDC, e.g. Debezium) reads the transaction log — low latency. Delivery is at-least-once, so consumers must be idempotent.',
    ],
    followUps: [
      'Keep the outbox table generic (id, aggregate, type, JSON payload) so changes live in the payload, versioned via a schema registry.',
      'Claim rows with SELECT … FOR UPDATE SKIP LOCKED, or elect one leader to publish.',
    ],
  },
  'arch-3': {
    points: [
      'The client sends a unique Idempotency-Key; the server looks it up first.',
      'First seen: atomically store the key as in-progress, process the payment, then save the response.',
      'Seen and done: return the saved response, no second charge. Seen and in flight: don’t execute — return 409 or wait.',
      'Store keys in the payments database (durable, same transaction) or Redis (fast, SETNX with TTL); let 5xx be retried.',
    ],
    followUps: [
      'A retry could charge twice — so back Redis with a unique constraint in the payments DB, and pass the key to the processor.',
      'Store only minimal, non-sensitive response data (never card numbers), encrypted, with a short TTL.',
    ],
  },
  'arch-4': {
    points: [
      'Event sourcing stores state as a sequence of events and rebuilds it by replaying them (with snapshots).',
      'CQRS splits the write model (commands and aggregates) from read models projected from the events.',
      'Evolve schemas with tolerant readers, upcasting old events, and versioned event types.',
      'Pros: full audit trail, temporal queries, decoupled projections. Cons: complexity, eventual consistency, hard migrations.',
    ],
    followUps: [
      'Keep personal data out of events, or encrypt it with a per-user key and delete the key (crypto-shredding).',
      'Event sourcing is a storage pattern inside a service; event-driven architecture is how services talk to each other.',
    ],
  },
  'arch-5': {
    points: [
      'After a timeout the client can’t know whether the charge happened, so retries are unavoidable.',
      'The client generates a key; the server inserts it under a unique constraint before charging and stores the response body and status.',
      'Retries get the stored response; concurrent retries hit the in-progress record and get 409.',
      'Edge cases: the same key with a different payload (compare a hash, reject), records stuck in progress after crashes, and TTLs.',
    ],
    followUps: [
      'Pass a derived idempotency key to the processor so its side is deduplicated too.',
      'Longer than the client’s retry window (often 24 hours or more); partition by date and drop old partitions.',
      'Write the payment, the idempotency record and the PaymentCompleted outbox row in one transaction.',
    ],
  },
  'arch-6': {
    points: [
      'CAP: during a network partition a system must choose consistency (linearizability) or availability.',
      '“Pick two of three” misleads — partitions aren’t optional, so the choice only applies during one.',
      'PACELC: with no partition you still trade latency against consistency — the everyday choice.',
      'Choose per operation: linearizable where it matters, otherwise read-your-writes, monotonic reads or causal consistency.',
    ],
    followUps: [
      'Merges are commutative, associative and idempotent, so replicas converge in any order; the cost is metadata and limited data types.',
      'Each read needs a quorum round trip (or a leader lease / ReadIndex), adding latency.',
      'Pin a session to one replica, or track the last version seen and read only from replicas at least that fresh.',
    ],
  },
  'arch-7': {
    points: [
      'Order is guaranteed only within a partition, and each partition goes to exactly one consumer in a group.',
      'Rebalance storms: processing exceeds max.poll.interval.ms, so the consumer is considered dead — smaller batches or faster work.',
      'Duplicates after a rebalance: offsets were committed late — commit after processing and make processing idempotent.',
      'Out-of-order events: key by order id so they share a partition; add cooperative rebalancing and static membership.',
    ],
    followUps: [
      'Only partitions that move are revoked instead of stopping everyone; it takes more rounds, so rebalances run a little longer.',
      'Read-process-write inside Kafka (idempotent producer plus transactions with offsets) — not external effects like DB writes or emails.',
      'Keys remap to new partitions and ordering breaks; migrate to a new topic, or drain before switching.',
    ],
  },
  'arch-8': {
    points: [
      'Breaking: removing or renaming fields, changing types or meaning, new required inputs. Additions are safe if clients ignore unknown fields.',
      'Version in the URI path (/v1) or a header or media type — and keep major versions rare.',
      'Evolve by expand–contract: add the new field, migrate clients, then remove the old one.',
      'With 400 integrators: measure usage, announce deprecation with Sunset headers and dates, and contract only near zero use.',
    ],
    followUps: [
      'Log which fields each client sends and reads, in the gateway or serialiser, tagged by client id.',
      'BACKWARD (or FULL), so new consumers read old data and producers can’t ship breaking changes.',
      'When many old clients need a small translation and you want service code clean — as a temporary bridge.',
    ],
  },
  'arch-9': {
    points: [
      'Diagnosis: a distributed monolith — service boundaries don’t match change boundaries, so every feature touches many services.',
      'Microservices buy independent deploys and scaling, fault isolation and team autonomy.',
      'They cost network failures, distributed transactions, operational load and harder debugging.',
      'Here: merge the tightly coupled services into a modular monolith and extract only with a clear reason.',
    ],
    followUps: [
      'Find services that change in the same commits and PRs — that change coupling marks merge candidates.',
      'Different scaling needs, separate team ownership, a different release cadence, or isolating a risky component.',
      'Enforce boundaries with ArchUnit or Spring Modulith tests, explicit module APIs, and clear owners.',
    ],
  },
  'arch-10': {
    points: [
      'Latency targets mean serving reads from inside the user’s region.',
      'Tiers: CDN/edge cache, then regional Redis plus an in-process cache, then regional read replicas.',
      'Measure replication lag as a metric; give read-your-writes via version tokens or by routing recent writers to the primary.',
      'Fail over with health-based global load balancing; protect the origin with request coalescing and rate limits.',
    ],
    followUps: [
      'Alert on lag per replica and route reads away from (or to the primary instead of) a lagging one.',
      'Split-brain and lost writes; use consensus or fencing and a single authority for promotion.',
      'The version is part of the key, so a change creates a new key and the old ones simply expire.',
    ],
  },
  'arch-11': {
    points: [
      'A trace is a tree of spans, each with an id, a parent id, timing and attributes.',
      'Context travels in W3C Trace Context headers on every hop, including message headers.',
      'Sampling is head-based (decided up front) or tail-based (kept after completion, e.g. slow or failed) — always keep errors.',
      'Metrics say something is wrong, traces say where, logs say why — link them with trace ids and exemplars.',
    ],
    followUps: [
      'Example trace ids attached to metric points, so you can jump from a latency spike straight to a trace.',
      'Put the context in the messages and use span links to tie the later work back to the original trace.',
      'Usually a few percent CPU; bound it with sampling and by limiting instrumented libraries and attribute sizes.',
    ],
  },
  'arch-12': {
    points: [
      'The failure: an optional dependency took down a critical page because every call was treated as mandatory.',
      'Classify features as critical, important or optional — agreed with product.',
      'Render the critical shell first; call optional parts with tight timeouts, fallbacks (stale data, defaults) and circuit breakers.',
      'Shed load by priority, treat timeouts as a budget, and prove it with chaos tests.',
    ],
    followUps: [
      'Split the end-to-end budget across calls with headroom, and pass the remaining deadline downstream.',
      'Shed optional and background traffic first; protect critical flows like login and checkout.',
      'They follow measured latency, so the limit tracks real capacity as conditions change.',
    ],
  },
  'arch-13': {
    points: [
      'Vertical scaling: a bigger machine — simple, but capped and a single point of failure.',
      'Horizontal scaling: more instances behind a load balancer — needs stateless services.',
      'Logins broke because sessions lived in one instance’s memory.',
      'Fix: move sessions to Redis or the DB, or use stateless tokens; sticky sessions only as a stopgap.',
    ],
    followUps: [
      'Caches you can rebuild — anything whose loss costs only performance.',
      'Every new instance brings its own pool, so the total can exceed the DB’s limit; size per instance or add PgBouncer.',
    ],
  },
  'arch-14': {
    points: [
      'L4 balances TCP connections — fast and protocol-agnostic. L7 understands HTTP — routing by path or header, retries, TLS.',
      'Algorithms: round robin, least connections or requests, weighted, consistent hashing, power of two choices.',
      'Active health checks probe instances; passive outlier detection ejects ones returning errors.',
      'A health check should reflect the ability to serve, not deep dependencies.',
    ],
    followUps: [
      'Usually at the edge or load balancer, for certificates and L7 routing — re-encrypting internally (or mTLS) for zero trust.',
      'With long-lived HTTP/2 connections, L4 balances connections, not requests, so load skews — use L7.',
    ],
  },
  'arch-15': {
    points: [
      'Cache-Control sets public or private, max-age, and s-maxage for CDNs.',
      'ETag or Last-Modified validation lets the server answer 304 Not Modified.',
      'Versioned asset URLs can be cached forever; purge the CDN when other content changes.',
      'Pitfalls: caching personalised responses (use private or Vary) and ignoring cookies.',
    ],
    followUps: [
      'Cache the shared page at the CDN and load the personal part separately, client-side or via edge includes.',
      'The CDN sends one request to the origin for many simultaneous misses on the same key.',
    ],
  },
  'arch-16': {
    points: [
      'Model resources (nouns), not actions; HTTP methods are the verbs.',
      'Safe methods (GET, HEAD) change nothing; idempotent ones (GET, PUT, DELETE) can be repeated with the same result.',
      'POST isn’t idempotent, and PATCH may not be.',
      'Use proper status codes, and retry only idempotent operations.',
    ],
    followUps: [
      'Send an idempotency key header and store the result under it.',
      'PUT replaces the whole resource; PATCH changes part of it (JSON Merge Patch or JSON Patch).',
    ],
  },
  'arch-17': {
    points: [
      'Synchronous (REST, gRPC) when the caller needs the result now.',
      'It creates temporal coupling: if the callee is down, the caller fails.',
      'Asynchronous (queues, events) for side effects and work that can happen later — decoupled and resilient.',
      'So: validate and accept the order synchronously; do emails, analytics and fulfilment asynchronously.',
    ],
    followUps: [
      'Return 202 Accepted with a status resource that the client polls, or push updates.',
      'Choreography: services react to events. Orchestration: a coordinator directs the steps.',
    ],
  },
  'arch-18': {
    points: [
      'Relational: ACID transactions, joins, flexible queries, enforced schema — the default.',
      'NoSQL families — document, key-value, wide-column, graph, search — each suit specific access patterns.',
      'Choose by access patterns, consistency needs and scale.',
      'Start relational unless massive scale, a fluid schema or graph traversal clearly demands otherwise.',
    ],
    followUps: [
      'Single-table design: customer id as partition key, order date or id as sort key, plus GSIs for other access patterns.',
      'Different stores for different jobs; it costs operations, cross-store consistency and skills.',
    ],
  },
  'arch-19': {
    points: [
      'Leader-follower: writes go to the leader and followers replicate them.',
      'Asynchronous replication lags, so users can read stale data right after writing.',
      'Synchronous replication avoids losing writes but adds latency.',
      'Read-your-writes: send a user’s reads to the leader for a short window after they write, or track versions.',
    ],
    followUps: [
      'Read and write quorums overlap, so every read sees at least one copy of the latest write.',
      'A follower is promoted; risks are losing unreplicated writes and split brain — fence the old leader.',
    ],
  },
  'arch-20': {
    points: [
      'Strategies: range (good scans, hotspot risk), hash (even spread), directory (flexible), or by geography or tenant.',
      'Pick the shard key from the dominant access pattern: high cardinality and even load.',
      'Cross-shard queries, transactions, joins and resharding all get harder.',
      'Before sharding, try indexes, caching, read replicas and bigger machines.',
    ],
    followUps: [
      'Use many logical shards or consistent hashing; copy data, stream changes, then switch routing.',
      'Snowflake-style ids (timestamp + node id + sequence) or UUIDv7.',
    ],
  },
  'arch-21': {
    points: [
      'Brokers (RabbitMQ, SQS) deliver and remove messages — good for task queues and routing.',
      'Logs (Kafka) keep partitioned, retained records; consumers track offsets and can replay.',
      'Kafka orders per partition and scales by adding partitions.',
      'A common misuse: Kafka as a task queue with per-message acks and priorities.',
    ],
    followUps: [
      'Target throughput ÷ per-consumer throughput, plus room to grow — it’s hard to change later.',
      'Retry topics with increasing delays, where the consumer waits until each message is due, then a DLT.',
    ],
  },
  'arch-22': {
    points: [
      'At-most-once: commit before processing — messages can be lost.',
      'At-least-once: commit after processing — messages can repeat.',
      'Exactly-once delivery across systems isn’t generally possible; effectively-once = at-least-once + idempotency.',
      'Idempotent consumers use natural idempotency, keys, or processed-id tables; Kafka EOS covers read-process-write inside Kafka.',
    ],
    followUps: [
      'Longer than the maximum redelivery window, such as topic retention or the retry period.',
      'Record a send key before or with sending and skip if it exists; use the provider’s idempotency if offered.',
    ],
  },
  'arch-23': {
    points: [
      'A gateway handles cross-cutting concerns: routing, auth, rate limits, TLS, observability.',
      'A BFF is one backend per frontend, owned by that team, that aggregates and shapes data.',
      'Keep them separate — no business logic in the gateway.',
      'GraphQL is an alternative for flexible aggregation.',
    ],
    followUps: [
      'Coarse checks (authenticated, scopes) at the gateway; fine-grained decisions in the services that own the data.',
      'Call in parallel with timeouts, return partial data clearly marked, and use fallbacks.',
    ],
  },
  'arch-24': {
    points: [
      'Retries at every layer multiply: three retries across three layers is 64 requests — a retry storm.',
      'Mis-nested timeouts: an outer timeout shorter than the inner work wastes that work.',
      'Retry at one layer only, within a retry budget, with backoff and jitter, for idempotent retryable errors.',
      'Propagate deadlines downstream and add circuit breakers.',
    ],
    followUps: [
      'Allow retries only up to a share (say 10%) of recent requests, tracked per client.',
      'A duplicate request sent after a delay (around p95), taking whichever answers first — it cuts tail latency rather than recovering errors.',
    ],
  },
  'arch-25': {
    points: [
      'Estimate first: read-heavy (around 100:1), billions of small records.',
      'Codes: a counter (ranges per node) encoded in base62, or a hash of the URL with collision handling.',
      'Store code → URL in a key-value store; redirect with 301 (cacheable) or 302 (keeps analytics).',
      'Scale reads with caches and a CDN; add analytics, expiry and abuse checks.',
    ],
    followUps: [
      'Random codes, or shuffle/encrypt the counter, plus rate limiting.',
      'Store an expiry time, check it on read, and clean up with TTLs or a background job.',
    ],
  },
  'arch-26': {
    points: [
      'Algorithms: fixed window, sliding log, sliding window counter, token bucket (allows bursts).',
      'Keep state in Redis and update it atomically with a Lua script.',
      'Scale with local pre-aggregation and sharding by key.',
      'Return 429 with Retry-After; decide upfront whether to fail open or closed when Redis is down.',
    ],
    followUps: [
      'Look up the limit for each plan from config, keyed by API key or account.',
      'Give each request a cost and take that many tokens from the bucket.',
    ],
  },
  'arch-27': {
    points: [
      'REST: simple, cacheable, universal — good for public APIs.',
      'gRPC: Protobuf over HTTP/2 — fast, typed, streaming — good for internal calls.',
      'GraphQL: clients ask for exactly what they need — good for many-screen mobile apps.',
      'So: internal → gRPC, public partner → REST, mobile → GraphQL (or a BFF).',
    ],
    followUps: [
      'Never reuse field numbers, add new fields as optional, and reserve removed numbers and names.',
      'Persisted queries over GET for CDN caching, normalised client caches, and DataLoader on the server.',
    ],
  },
  'arch-28': {
    points: [
      'Offset pagination makes the database produce and discard every skipped row — slow on deep pages.',
      'Inserts and deletes shift offsets, so items get skipped or repeated.',
      'Cursor (keyset) pagination: WHERE (sort_key, id) > last values, returned as an opaque cursor.',
      'Offset is fine for small data or admin screens that need page numbers.',
    ],
    followUps: [
      'Encode the sort column and an id tie-breaker in the cursor, and index each supported sort.',
      'Estimate it from planner stats, cache it, or drop it and just show “more results”.',
    ],
  },
  'arch-29': {
    points: [
      'Put a routing layer in front and move functionality piece by piece to new services.',
      'Map the domain; start where change is frequent and coupling is low.',
      'Modularise inside the monolith first, then extract the data along with the code.',
      'Shift traffic gradually behind an anti-corruption layer, then delete the old code.',
    ],
    followUps: [
      'Avoid it by moving the whole consistency boundary together, or use a saga with compensation.',
      'Shadow traffic or parallel runs that compare responses, plus contract tests.',
    ],
  },
  'arch-30': {
    points: [
      'Producers send notification requests to one notification service.',
      'It applies preferences, templates, deduplication and rate limits, then queues per channel.',
      'Channel workers (email, SMS, push) send via providers with retries and fallbacks.',
      'Track delivery status, and run campaign fan-out separately.',
    ],
    followUps: [
      'Give transactional messages their own high-priority queues and workers, isolated from bulk campaigns.',
      'Assign variants deterministically per user, log which one was sent, and compare opens and clicks.',
    ],
  },
  'arch-31': {
    points: [
      'Store each job with its schedule, next run time, status and lease.',
      'Workers claim due jobs atomically (SKIP LOCKED or conditional updates) with a lease.',
      'Scale by partitioning jobs; a timing wheel gives in-memory precision.',
      'Execution is at-least-once, so jobs must be idempotent; handle missed runs and time zones.',
    ],
    followUps: [
      'A circular array of time slots; each tick moves one slot and fires its tasks — O(1) scheduling.',
      'Fencing tokens plus idempotent job logic, and heartbeats that extend the lease.',
    ],
  },
  'arch-32': {
    points: [
      'Locks expire: a holder paused by GC or the network keeps working after losing the lock — and can’t know it.',
      'Fencing tokens: each grant gets a rising number and the resource rejects older ones.',
      'For correctness use consensus systems (ZooKeeper, etcd, Consul); Redis locks are for efficiency only.',
      'Better still, avoid locks: idempotency, partitioning, database constraints.',
    ],
    followUps: [
      'The lock key is tied to a lease, and its creation revision is a rising number that works as a fencing token.',
      'Each partition goes to one consumer in the group, making it the single owner of that partition’s data.',
    ],
  },
  'arch-33': {
    points: [
      'Read-your-writes violation: users don’t see their own update. Monotonic reads violation: data appears, then vanishes.',
      'Two more guarantees: monotonic writes and writes-follow-reads.',
      'Cheap fixes: a sticky replica per session, version tokens, or leader reads just after a write.',
      'Strong consistency everywhere costs latency and availability.',
    ],
    followUps: [
      'It also orders operations that depend on each other, across different users.',
      'Writes return a session token that reads send back, so replicas serve data at least that fresh.',
    ],
  },
  'arch-34': {
    points: [
      'Partitioning spreads different keys — one hot key still lands on one partition.',
      'Read-hot: replicate the key, cache it in-process, or use a CDN.',
      'Write-hot counters: split into sub-counters summed on read, or buffer and batch writes.',
      'Detect hot keys automatically and adapt.',
    ],
    followUps: [
      'Show the author the aggregate plus their own recent actions, or read the authoritative store just for them.',
      'It shifts throughput to hot partitions and splits them automatically.',
    ],
  },
  'arch-35': {
    points: [
      'Fan-out on write: push each post into followers’ feed caches — fast reads, costly for celebrities.',
      'Fan-out on read: build the feed when it’s read — cheap writes, slow reads.',
      'Hybrid: push for normal users, pull for celebrities, merged at read time.',
      'Pieces: post store, social graph, feed cache, ranking, pagination.',
    ],
    followUps: [
      'Filter their posts out at read time, and clean the feed cache asynchronously.',
      'Rank candidates at read time; cache candidate lists rather than final ranked results, or cache briefly.',
    ],
  },
  'arch-36': {
    points: [
      'Events are a public API and may be replayed, so old events must stay readable.',
      'Compatibility: backward (new readers, old data), forward (old readers, new data), full (both).',
      'Use Avro or Protobuf with a schema registry that enforces compatibility.',
      'Add optional fields; for breaking changes create a new event type or topic version.',
    ],
    followUps: [
      'Fields are identified by number, not name, so new numbers can be added and old readers skip unknown ones.',
      'Publish v1 and v2 side by side, move consumers to v2, then retire v1.',
    ],
  },
  'arch-37': {
    points: [
      'Producer retries can duplicate — the idempotent producer (producer id + sequence numbers) stops that.',
      'Consume-process-produce can duplicate — transactions commit the output and consumer offsets atomically.',
      'Consumers use read_committed to skip aborted records.',
      'The limit: it holds only inside Kafka; external side effects still need idempotency.',
    ],
    followUps: [
      'Each transactional.id has an epoch; a new instance bumps it and the broker rejects the old one.',
      'Store results and consumer offsets in the same Postgres transaction, or upsert idempotently.',
    ],
  },
  'arch-38': {
    points: [
      'Rolling update: replace instances gradually.',
      'Blue-green: switch traffic between two environments — instant rollback.',
      'Canary: send a small slice first and compare errors and latency against the baseline.',
      'Feature flags separate deploy from release; all of these need backward-compatible changes and good metrics.',
    ],
    followUps: [
      'Run it in its own consumer group on a copy or subset of the data, compare output, then roll out.',
      'Add the new form, migrate, then remove the old one, so both versions can run side by side.',
    ],
  },
  'arch-39': {
    points: [
      'SLI: what you measure (success rate, latency). SLO: the target. Error budget: 1 − SLO.',
      '100% is impossible, too costly, and users can’t tell.',
      'Spend the budget on releases; slow down when it runs out.',
      'Alert on symptoms with multi-window burn-rate alerts, not on causes.',
    ],
    followUps: [
      'Actual error rate ÷ the error rate the SLO allows; 1 means you use the budget exactly over the period.',
      'Measure for a few weeks, set a target just below current performance that meets user needs, then revise.',
    ],
  },
  'arch-40': {
    points: [
      'Nodes are followers, candidates or leaders; time is split into terms.',
      'A follower that hears no heartbeat before its timeout stands for election; votes go only to candidates whose log is at least as up to date.',
      'The leader replicates log entries; an entry is committed once a majority stores it.',
      'Safety: any new leader already has every committed entry — Raft favours consistency over availability.',
    ],
    followUps: [
      'Joint consensus or one server at a time, so two majorities can never decide independently.',
      'Snapshot the state machine and discard old entries so the log doesn’t grow forever.',
    ],
  },
  'arch-41': {
    points: [
      'Wall clocks drift and can jump backwards, so timestamps can’t order events reliably.',
      'Lamport timestamps give a consistent order; vector clocks detect concurrent events.',
      'Hybrid logical clocks combine physical time with a logical counter.',
      'Spanner bounds uncertainty with TrueTime; never order events or time durations with the wall clock.',
    ],
    followUps: [
      'If neither vector is ≤ the other in every entry, the writes were concurrent.',
      'It uses hybrid logical clocks with a maximum offset; reads inside the uncertainty window restart at a higher timestamp.',
    ],
  },
  'arch-42': {
    points: [
      'Partition with consistent hashing and virtual nodes, or hash slots as in Redis Cluster.',
      'Replicate each partition, with automatic failover.',
      'Evict with LRU or LFU plus TTLs, sized to memory.',
      'Clients should be topology-aware, pool connections and handle failover.',
    ],
    followUps: [
      'Enough slots for fine distribution, yet the slot bitmap stays small enough to send in every heartbeat.',
      'Publish invalidations through a replicated stream or CDC to each region, plus short TTLs.',
    ],
  },
  'arch-43': {
    points: [
      'Active-active replicates asynchronously, so concurrent conflicting writes can happen.',
      'Avoid conflicts by giving each entity a home region for writes.',
      'Otherwise resolve: last-writer-wins (loses data), application merge, or CRDTs that converge.',
      'Operationally: monitor replication, test failover, and practise evacuating a region.',
    ],
    followUps: [
      'Each add gets a unique tag and a remove deletes only tags it has seen, so a concurrent add survives — add wins.',
      'Send those writes to one region or a consensus-backed store, or reserve names per region.',
    ],
  },
  'arch-44': {
    points: [
      'Double-entry: every transaction’s entries sum to zero — debits equal credits.',
      'Model: append-only transactions and entries; balances are derived or cached.',
      'Write path: check the idempotency key, then one DB transaction writes the entries and an outbox event.',
      'External money moves asynchronously — reconcile against bank and processor reports; shard by account.',
    ],
    followUps: [
      'A saga through an intermediate holding account, or route both legs through one coordinator.',
      'Match ledger entries to settlement files by reference and amount; anything unmatched raises an alert.',
    ],
  },
  'arch-45': {
    points: [
      'Requests: 10 billion a day ≈ 115k rps on average; peaks around 5× ≈ 555k; plan for ~850k with headroom.',
      'Servers: peak rps ÷ per-instance capacity (say 2,000 rps) ≈ 425 instances, plus redundancy.',
      'Storage: 1 KB × 1 billion records a day ≈ 1 TB/day, times replication and retention.',
      'Method: state assumptions, round the numbers, use Little’s law, sanity-check the result.',
    ],
    followUps: [
      'Load-test one instance with realistic traffic until the latency SLO breaks.',
      '115k rps × 5 KB ≈ 575 MB/s (about 4.6 Gbps) on average, roughly five times that at peak.',
    ],
  },
  'arch-46': {
    points: [
      'A cell is an independent, full-stack copy of the service serving a subset of customers.',
      'A failure or bad deploy hits only one cell — a limited blast radius.',
      'Design: a thin cell router, no cross-cell calls, and a way to migrate customers between cells.',
      'Adopt it gradually and deploy cell by cell.',
    ],
    followUps: [
      'Each customer gets a random k of n nodes, so two customers sharing all their nodes is very unlikely (1 in C(n, k)).',
      'Copy the data, replicate ongoing changes, flip routing at the cell router, then clean up.',
    ],
  },
  'arch-47': {
    points: [
      'Config lives in the environment, not in code.',
      'Logs are event streams to stdout, collected by the platform.',
      'Processes are stateless and share nothing; state lives in backing services.',
      'Disposability — fast startup, graceful shutdown — is what makes scaling and safe deploys possible.',
    ],
    followUps: [
      'Inject them at runtime from a secret manager (Vault, cloud secrets) — never in images or repos.',
      'Observability (metrics, traces), security (identity, supply chain) and API contracts.',
    ],
  },
  'arch-48': {
    points: [
      'Domain logic sits at the centre, free of frameworks.',
      'Ports are interfaces the domain defines; adapters implement them for web, database and messaging.',
      'Dependencies always point inward.',
      'You gain testability and swappable infrastructure — but stay pragmatic, not every service needs full layers.',
    ],
    followUps: [
      'Fine for simple services; rich domains keep separate domain models so persistence concerns don’t leak in.',
      'With in-memory fakes of the ports — no Spring, no database.',
    ],
  },
  'arch-49': {
    points: [
      'A bounded context is a part of the system with its own model and language.',
      'Context maps describe how contexts relate, with anti-corruption layers to translate.',
      'An aggregate is one consistency boundary changed in one transaction; refer to other aggregates by id.',
      'Bounded contexts make natural service boundaries.',
    ],
    followUps: [
      'Event storming with domain experts: map the events, then group them by language and ownership.',
      'When an invariant must hold instantly across both (money, for instance) — then they belong in one aggregate.',
    ],
  },
  'arch-50': {
    points: [
      'Under overload queues grow, latency climbs, clients retry, and goodput collapses.',
      'Admission control: cap concurrency and reject early with 429 or 503 plus Retry-After.',
      'Use adaptive concurrency limits, drop requests whose deadline has passed, and favour critical traffic.',
      'LIFO queueing serves fresh requests first; clients need backoff and retry budgets.',
    ],
    followUps: [
      'It raises the limit while latency stays near baseline and cuts it when latency rises (AIMD- or Vegas-style).',
      'Old requests have probably timed out on the client already; serving new ones keeps useful work flowing.',
    ],
  },
  'arch-51': {
    points: [
      'Clients hold a persistent WebSocket to a connection gateway.',
      'The server persists each message, then routes it to the recipients’ gateways, or sends a push notification if offline.',
      'Order per conversation with sequence numbers; store messages partitioned by conversation.',
      'Groups fan out to members; presence comes from heartbeats; add read receipts and media.',
    ],
    followUps: [
      'Track every connection per user, deliver to each, and sync read state across devices.',
      'Drain gradually: stop new connections and ask clients to reconnect with backoff.',
    ],
  },
  'arch-52': {
    points: [
      'Dual writes to the database and the search index can’t be atomic, so they drift.',
      'CDC (Debezium) reads the write-ahead log and streams only committed changes.',
      'The indexer needs idempotent upserts, per-key ordering, denormalisation, and a backfill path.',
      'An outbox plus CDC gives cleaner, intentional events than raw table CDC.',
    ],
    followUps: [
      'Build a new index from a snapshot plus the change stream, then switch an alias.',
      'Debezium picks up the schema change; consumers must handle old and new shapes, ideally via a schema registry.',
    ],
  },
};
