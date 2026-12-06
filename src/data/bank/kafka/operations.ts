import type { Authored } from '../author';

/** Kafka in production: replication, throughput, lag, rebalances, duplicates. */
export const KAFKA_OPERATIONS: Authored[] = [
  {
    id: 'kafka-8',
    title: 'Replication, ISR and min.insync.replicas',
    difficulty: 'Solid',
    tags: ['Kafka', 'Replication', 'Durability'],
    scenario:
      'During a broker restart, producers on the payments topic start failing with NotEnoughReplicasException, while another team’s topic keeps accepting writes. The topics have different replication settings.',
    question: 'How does Kafka replication work, and why do some producers fail when a broker goes down?',
    points: [
      'Each partition has one leader and follower replicas on other brokers; followers fetch from the leader, and those keeping up form the in-sync replica set (ISR).',
      'With acks=all, a write succeeds only once every ISR member has it, and only if the ISR size is at least min.insync.replicas.',
      'Replication factor 3 with min.insync.replicas=2 tolerates one broker down for writes; with one replica left, writes fail rather than risk loss.',
      'unclean.leader.election.enable=false (the default) stops an out-of-sync replica becoming leader, choosing durability over availability.',
    ],
    answer: `### Leaders, followers, ISR
- Partition leader handles reads and writes; followers replicate it.
- A follower falls out of the **ISR** if it lags more than \`replica.lag.time.max.ms\` (30 s default).
- If the leader dies, a new leader is elected from the ISR.

### Why payments failed
- Payments topic: RF 3, \`min.insync.replicas=2\`. One broker was restarting and another replica was lagging, so ISR = 1 < 2 → \`NotEnoughReplicas\`. Correct behaviour: refusing writes it can't make durable.
- Other topic: maybe RF 2 or min ISR 1, so it kept accepting writes with weaker guarantees.

### Recommended production settings
| Setting | Value |
|---|---|
| replication.factor | 3 |
| min.insync.replicas | 2 |
| producer acks | all |
| unclean.leader.election.enable | false |

### Operating it
- Watch **UnderReplicatedPartitions** and **UnderMinIsr** metrics.
- Rolling restarts one broker at a time, waiting for under-replicated partitions to reach 0 before the next.
- Spread replicas across racks or zones with \`broker.rack\`.`,
    pitfalls: [
      'RF 3 with min.insync.replicas=1, which accepts writes with a single copy.',
      'Restarting brokers faster than replicas catch up.',
      'Enabling unclean leader election to "fix" availability and silently losing data.',
    ],
    followUps: [
      ['What happens to consumers when a leader fails?', 'They briefly get errors, refresh metadata and switch to the new leader; consumers only read records replicated to the ISR (up to the high watermark).'],
      ['What is the high watermark?', 'The offset up to which all ISR replicas have the data; consumers can only read below it, so they never see records that could be lost.'],
    ],
    why: 'Durability vs availability trade-offs come up whenever Kafka carries money or orders.',
  },
  {
    id: 'kafka-9',
    title: 'The Idempotent Producer',
    difficulty: 'Solid',
    tags: ['Kafka', 'Producer', 'Exactly-once'],
    scenario:
      'After a network blip, the analytics team sees a few order events duplicated in the topic. The producer has retries enabled, and acknowledgements were lost although the writes succeeded.',
    question: 'How do producer retries create duplicates, and how does the idempotent producer prevent them?',
    points: [
      'If a broker writes a batch but the acknowledgement is lost, the producer retries and the batch is written twice.',
      'With enable.idempotence=true, the producer gets a producer id and numbers each batch per partition; the broker drops a batch it has already written.',
      'It also keeps ordering with up to 5 in-flight requests. It’s on by default in Kafka 3.0+ clients (requires acks=all).',
      'It only covers retries within one producer session; duplicates from your app sending twice, or a restart, need idempotent consumers or transactions.',
    ],
    answer: `### How duplicates appear
1. Producer sends batch → broker writes it.
2. Response is lost (timeout, network).
3. Producer retries → broker writes it again.

### Idempotence
- \`enable.idempotence=true\` (default since 3.0, requires \`acks=all\`, retries > 0, \`max.in.flight.requests.per.connection\` ≤ 5).
- Each producer gets a **PID**; each batch carries a **sequence number** per partition.
- The broker remembers recent sequences and rejects duplicates or out-of-order gaps.

### What it doesn't cover
- Application-level resends (your code calling \`send()\` twice after a timeout it misread).
- A producer restarting with a new PID.
- Consumer-side duplicates from rebalances.

### Going further
- **Transactions** (\`transactional.id\`): atomic writes across partitions plus consumer offsets, for consume-transform-produce exactly-once.
- End-to-end: idempotent consumers (dedup by event id) are still the practical safety net.`,
    pitfalls: [
      'Disabling idempotence on older clients for "performance" and getting duplicates and reordering.',
      'Believing idempotence gives end-to-end exactly-once.',
      'Overriding acks to 1, which conflicts with idempotence.',
    ],
    followUps: [
      ['What does a Kafka transaction give you?', 'Atomic writes to several partitions plus the consumer’s offset commit; read_committed consumers never see aborted writes.'],
      ['Why does order survive retries with idempotence on?', 'Sequence numbers let the broker reject out-of-order batches, so a retried older batch can’t land after a newer one.'],
    ],
    why: 'Separates people who know exactly where duplicates come from from those who repeat “Kafka is exactly-once”.',
  },
  {
    id: 'kafka-10',
    title: 'How Many Partitions Should a Topic Have?',
    difficulty: 'Solid',
    tags: ['Kafka', 'Partitioning', 'Capacity planning'],
    scenario:
      'You are creating an orders topic. Current traffic is 2,000 messages per second, expected to grow 5× within a year. One consumer handles about 500 messages per second. A colleague suggests 1,000 partitions “to be safe”.',
    question: 'How do you choose the partition count, and what goes wrong with too few or too many?',
    points: [
      'Partitions cap consumer parallelism: needed ≈ target throughput ÷ per-consumer throughput, plus headroom (here 10,000 ÷ 500 = 20, so 24–30).',
      'Too few: you can’t scale consumers, and adding partitions later remaps keys and breaks per-key ordering during the change.',
      'Too many: more open files, more replication work, slower leader elections and rebalances, and more memory in producers and consumers.',
      'Size for one to two years of growth, choose a number that divides evenly by likely consumer counts, and measure rather than guess.',
    ],
    answer: `### Start from throughput
- Target: 10,000 msg/s within a year.
- One consumer: ~500 msg/s → at least **20** consumers in parallel → at least 20 partitions.
- Headroom → **24 or 30** (divides well by 2, 3, 4, 6…).
- Check producer side and per-partition throughput (one partition handles a lot of MB/s, rarely the limit).

### Too few
- Consumer group can't scale past the partition count.
- Adding partitions later: \`hash(key) % n\` changes, so new events for a key may go to a different partition than old ones, breaking ordering until old data drains.

### Too many
- Each partition = log segments and file handles on brokers, plus replication traffic.
- Slower controller failover and consumer rebalances.
- Producers keep a batch buffer per partition: more memory, smaller batches.
- 1,000 partitions for 2,000 msg/s is waste.

### In practice
- Measure per-consumer throughput with realistic processing.
- Prefer making consumers faster (batch DB writes) over huge partition counts.`,
    pitfalls: [
      'Picking a tiny number and discovering the ceiling under load.',
      'Absurdly high counts “just in case”.',
      'Increasing partitions on a keyed topic without planning for ordering.',
    ],
    followUps: [
      ['Can you reduce partitions?', 'No. You create a new topic with fewer partitions and migrate producers and consumers.'],
      ['Does more partitions mean more throughput automatically?', 'Only if consumers are the bottleneck and can scale out; a slow database behind the consumer stays the bottleneck.'],
    ],
    why: 'A practical design question with numbers; shows you can reason about capacity rather than guess.',
  },
  {
    id: 'kafka-11',
    title: 'Consumer Lag Keeps Growing',
    difficulty: 'Solid',
    tags: ['Kafka', 'Consumer lag', 'Monitoring', 'Production'],
    scenario:
      'An alert fires: consumer lag on the notifications topic has grown from near zero to 2 million records over an hour. Customers are receiving order emails hours late.',
    question: 'What is consumer lag, how do you investigate it, and how do you fix it?',
    points: [
      'Lag = latest offset in a partition minus the group’s committed offset; it grows when producers write faster than consumers process.',
      'Check whether lag is on all partitions (consumers too slow, or a traffic spike) or one (a hot key, or a stuck consumer or poison message).',
      'Look at processing time per record: slow downstream calls (email API, DB) are the usual cause; also rebalance loops that stop consumption.',
      'Fix: remove the slow step (batch, async with care, timeouts), scale consumers up to the partition count, and handle poison messages with a dead-letter topic.',
    ],
    answer: `### Measure it
- \`kafka-consumer-groups.sh --describe --group notifications\`: per-partition current offset, log-end offset, lag, owner.
- Dashboards: lag per partition (Burrow, Kafka exporter, Confluent metrics), records consumed per second, processing time.

### Diagnose by pattern
| Pattern | Likely cause |
|---|---|
| All partitions growing evenly | Consumers too slow for the traffic, or a traffic spike |
| One partition growing | Hot key, or one consumer stuck on a poison message |
| Lag flat but not consumed, no owner | Group crashed or rebalancing in a loop |
| Sawtooth | Rebalances from long processing (max.poll.interval.ms) |

### Common root causes
- Slow synchronous call per record (email provider at 800 ms each).
- A message that throws every time and is retried forever.
- Too few consumers for the partitions, or pods crash-looping.

### Fixes
- Timeouts on downstream calls; batch work (\`@KafkaListener\` with batch mode); bulk DB writes.
- Scale consumers (up to the partition count); raise listener \`concurrency\`.
- \`DefaultErrorHandler\` with limited retries plus a dead-letter topic.
- Catching up: temporarily scale out; for non-critical data, consider skipping ahead by resetting offsets (a business decision).`,
    pitfalls: [
      'Scaling consumers beyond the partition count.',
      'Ignoring a single stuck partition because the average looks fine.',
      'Infinite retries on a poison message blocking a partition.',
    ],
    followUps: [
      ['Should you alert on lag in records or in time?', 'Time lag (how old the oldest unprocessed record is) maps better to user impact than a raw record count.'],
      ['How do you stop one slow message from blocking the partition?', 'Limit retries, then publish it to a retry or dead-letter topic and move on; for long backoff use non-blocking retry topics.'],
    ],
    why: 'Lag is the number-one Kafka production alert; interviewers want a structured investigation, not “add more consumers”.',
  },
  {
    id: 'kafka-12',
    title: 'Schemas and Serialization: JSON, Avro and Schema Registry',
    difficulty: 'Solid',
    tags: ['Kafka', 'Serialization', 'Schema Registry', 'Avro'],
    scenario:
      'The order service renamed a JSON field from amount to totalAmount. Three downstream consumers started failing at once, and nobody knew who consumed the topic.',
    question: 'How do you evolve event formats safely, and what does a Schema Registry add?',
    points: [
      'Events are a public contract: renaming or removing fields breaks consumers you may not know about.',
      'Schema Registry stores versioned schemas (Avro, Protobuf, JSON Schema); producers register schemas and messages carry a small schema id.',
      'Compatibility rules (BACKWARD by default) reject breaking changes at produce time, before they reach consumers.',
      'Safe evolution: add optional fields with defaults, never rename or reuse, deprecate first; for a real break, publish a new version topic.',
    ],
    answer: `### Why plain JSON hurts
- No enforced contract; a rename is valid JSON but breaks every consumer.
- Each message repeats field names (bigger payloads).

### Schema Registry
- Producer serializer registers or looks up the schema and writes a **schema id** (a few bytes) with each message.
- Consumer deserializer fetches the schema by id (cached).
- **Compatibility** per subject:
  - BACKWARD (default): new consumers can read old data → you may delete fields and add optional ones.
  - FORWARD: old consumers can read new data.
  - FULL: both.
- A breaking schema is rejected at registration, failing the producer deploy instead of the consumers.

### Safe changes
- Add fields with defaults; make fields optional before removing them.
- Rename = add new + deprecate old, then remove later.
- Breaking change → new topic (\`orders.v2\`), dual-publish during migration.

### Format choice
- Avro: compact, strong evolution rules, common in Kafka.
- Protobuf: great tooling, shared with gRPC.
- JSON Schema: easiest for teams already on JSON.`,
    pitfalls: [
      'Treating event payloads as internal implementation details.',
      'Setting compatibility to NONE to get a deploy through.',
      'Using Java serialization for events.',
    ],
    followUps: [
      ['What happens if a consumer gets a message it can’t deserialize?', 'Without handling it loops on the error; use ErrorHandlingDeserializer to route it to a dead-letter topic.'],
      ['How do you find out who consumes a topic?', 'List consumer groups and their subscriptions, use ACLs per service, and keep a catalogue (AsyncAPI or a data catalogue) of topic owners and consumers.'],
    ],
    why: 'Contract evolution is where event-driven systems fail in practice; this shows you design for change.',
  },
  {
    id: 'kafka-13',
    title: 'Rebalance Storms and max.poll.interval.ms',
    difficulty: 'Solid',
    tags: ['Kafka', 'Rebalancing', 'Consumer', 'Production'],
    scenario:
      'A consumer processes batches of 500 records, each calling a slow API. Logs show constant rebalances, and the same records get processed again and again. Lag climbs although every consumer is busy.',
    question: 'Why do these rebalances happen, and how do you stop them?',
    points: [
      'If a consumer doesn’t call poll() within max.poll.interval.ms (5 minutes by default), it’s considered failed and removed from the group, triggering a rebalance.',
      'Its partitions move to others, offsets for unfinished work were never committed, so records are processed again: a duplicates-and-rebalance loop.',
      'Fix: process less per poll (max.poll.records), make processing faster (timeouts, batching), or raise the interval to match real worst-case processing time.',
      'Use the cooperative sticky assignor and static membership (group.instance.id) to make rebalances cheaper during deploys.',
    ],
    answer: `### Two timeouts
- **Heartbeats** (background thread, \`session.timeout.ms\` 45 s default): detect dead processes.
- **Poll interval** (\`max.poll.interval.ms\` 300 s default): detects a live but stuck consumer. Exceed it and the consumer leaves the group.

### What happened
- 500 records × ~1 s API call = ~8 minutes per poll > 5 minutes.
- Consumer is kicked out → rebalance → partitions reassigned → uncommitted records re-read → same slowness → repeat.

### Fixes
- \`max.poll.records=50\` so each loop finishes well within the interval.
- Timeouts on the API call; batch API requests if possible.
- Raise \`max.poll.interval.ms\` if processing is legitimately long.
- Idempotent processing so the replays that do happen are harmless.

### Cheaper rebalances
- \`partition.assignment.strategy=CooperativeStickyAssignor\`: incremental rebalancing, only moved partitions pause.
- **Static membership** (\`group.instance.id\` per pod): a restarting pod rejoins without a rebalance if it's back within the session timeout.

### Spot it
- Logs: "Member ... sending LeaveGroup request ... poll timeout has expired".
- Metrics: rebalance rate, join and sync times.`,
    pitfalls: [
      'Raising session.timeout.ms, which doesn’t affect the poll interval.',
      'Large max.poll.records combined with slow per-record work.',
      'Non-idempotent processing that turns replays into real duplicates.',
    ],
    followUps: [
      ['What is the difference between eager and cooperative rebalancing?', 'Eager revokes all partitions from everyone then reassigns; cooperative only moves the partitions that need to move, so others keep consuming.'],
      ['How does Spring Kafka expose these settings?', 'Through spring.kafka.consumer.max-poll-records and spring.kafka.consumer.properties for the rest.'],
    ],
    why: 'Rebalance loops are one of the most common Kafka incidents; knowing the poll-interval rule is a strong signal.',
  },
  {
    id: 'kafka-14',
    title: 'Duplicates Happen: Idempotent Consumers',
    difficulty: 'Solid',
    tags: ['Kafka', 'Idempotency', 'Delivery semantics'],
    scenario:
      'A payment-captured event was processed twice after a consumer rebalance, and a customer received two loyalty-point credits. The team asks how to make the consumer safe.',
    question: 'Why do consumers see duplicates, and how do you make processing idempotent?',
    points: [
      'At-least-once delivery means a record can be redelivered: crashes before commit, rebalances, producer retries, or replays after an offset reset.',
      'Give each event a unique id (or use a natural business key) and record which ids have been processed.',
      'Do the side effect and the dedup record in the same database transaction, or use a unique constraint so a second insert fails harmlessly.',
      'Design state changes as “set to” rather than “add to” where possible; upserts are naturally idempotent.',
    ],
    answer: `### Sources of duplicates
- Consumer processed records but crashed before committing offsets.
- Rebalance moved partitions mid-batch.
- Producer resent from application code; replays after offset resets.

### Patterns
1. **Processed-events table**:
   - Same DB transaction: insert \`event_id\` into \`processed_events\` (primary key) and apply the change.
   - A duplicate violates the key → skip.
2. **Natural idempotency**:
   - \`INSERT ... ON CONFLICT (payment_id) DO NOTHING\`.
   - "Set status = CAPTURED" instead of "increment counter".
3. **Versioned updates**: only apply if the event's version is newer than the stored one (also handles reordering).

### External side effects
- For emails or third-party calls, pass an idempotency key to the provider, or record "sent" before calling and accept rare at-most-once.

### Exactly-once in Kafka itself
- Kafka transactions give exactly-once only for Kafka-to-Kafka flows (consume → produce + offsets). As soon as a database or external API is involved, idempotency is your responsibility.`,
    code: `@KafkaListener(topics = "payments", groupId = "loyalty")
@Transactional
public void on(PaymentCaptured event) {
    int inserted = jdbc.update(
        "INSERT INTO processed_events(event_id) VALUES (?) ON CONFLICT DO NOTHING",
        event.eventId());
    if (inserted == 0) return;              // already handled: duplicate delivery

    loyalty.credit(event.customerId(), event.points());
}`,
    pitfalls: [
      'Checking “already processed?” in one transaction and writing in another (race condition).',
      'Using the Kafka offset as the dedup key: a replayed or re-published event gets a new offset.',
      'Assuming Kafka’s exactly-once covers database writes.',
    ],
    followUps: [
      ['How long do you keep processed event ids?', 'At least as long as duplicates can realistically arrive (retention plus replay windows), then purge old rows on a schedule.'],
      ['What if events can also arrive out of order?', 'Store a version or timestamp per entity and ignore events older than the current state.'],
    ],
    why: 'Every real Kafka consumer needs this; it shows you understand delivery semantics beyond buzzwords.',
  },
  {
    id: 'kafka-15',
    title: 'Scaling a Spring Kafka Consumer',
    difficulty: 'Solid',
    tags: ['Kafka', 'Spring Kafka', 'Concurrency', 'Scaling'],
    scenario:
      'One pod consumes a 12-partition topic with a single listener thread and can’t keep up. You can scale pods, raise listener concurrency, or process records on a thread pool inside the listener.',
    question: 'What are the options for scaling a Spring Kafka consumer, and which preserve ordering and safe commits?',
    points: [
      'Listener concurrency (concurrency = 4) starts several consumers in the same group in one pod; each owns some partitions, so per-partition order and commits stay correct.',
      'Scaling pods works the same way; total consumers across pods should not exceed the partition count.',
      'Handing records to your own thread pool breaks ordering and makes commits unsafe: offsets can be committed before the work finishes.',
      'If processing per record is slow, batch it or make it faster first; consider the Confluent parallel consumer for key-level parallelism.',
    ],
    answer: `### Option 1: listener concurrency
\`\`\`java
@KafkaListener(topics = "orders", groupId = "shipping", concurrency = "4")
\`\`\`
- 4 consumer threads in this pod; with 12 partitions each gets 3.
- Ordering per partition kept; Spring commits each thread's offsets after processing.

### Option 2: more pods
- 3 pods × concurrency 4 = 12 consumers = 12 partitions. Beyond that, extra consumers sit idle.

### Option 3: your own thread pool (avoid)
- The listener returns immediately, Spring commits the offset, then a worker fails → message lost.
- Records for the same key run in parallel → ordering broken.
- If you must: key-based parallelism with manual acknowledgement, or the **Confluent Parallel Consumer** library, which tracks per-record offsets.

### Make each record cheaper
- Batch listener (\`List<Order>\`) with bulk database writes.
- Timeouts and connection pools sized for the concurrency.

### Watch out
- Total threads × DB connections: 12 consumers each holding a DB connection needs a pool large enough.`,
    pitfalls: [
      'Async processing inside the listener with auto-commit semantics, losing messages on failure.',
      'Concurrency higher than the partition count.',
      'Forgetting that more consumers means more downstream load (DB pool, APIs).',
    ],
    followUps: [
      ['How does batch listening change error handling?', 'One bad record fails the batch; use DefaultErrorHandler with BatchListenerFailedException to indicate which record failed so the rest can be committed.'],
      ['What about virtual threads for listeners?', 'They help when processing blocks on I/O, but don’t change the partition rule: parallelism across partitions still caps the group.'],
    ],
    why: 'Very common practical question; the thread-pool trap reveals whether you understand commit semantics.',
  },
  {
    id: 'kafka-16',
    title: 'Producer Throughput: batch.size, linger.ms and Compression',
    difficulty: 'Solid',
    tags: ['Kafka', 'Producer', 'Performance'],
    scenario:
      'A clickstream producer sends 50,000 small events per second. Broker CPU is high, network usage is heavy, and producer latency spikes. Each event is about 300 bytes of JSON.',
    question: 'How do you tune a Kafka producer for throughput, and what are the trade-offs?',
    points: [
      'The producer groups records per partition into batches; bigger batches mean fewer requests and better compression.',
      'linger.ms waits a few milliseconds for a batch to fill (default 5 ms in Kafka 4.0, 0 before); batch.size caps the batch bytes (16 KB default, often raised to 64–256 KB).',
      'compression.type=lz4 or zstd shrinks repetitive JSON several times, saving network and disk at a small CPU cost.',
      'Trade-off: a little latency for much higher throughput; keep buffer.memory and delivery.timeout.ms in mind so a slow cluster doesn’t block send().',
    ],
    answer: `### How the producer sends
- \`send()\` puts records into a per-partition buffer.
- A sender thread ships a batch when it's full (\`batch.size\`) or \`linger.ms\` has passed.
- Tiny batches = many requests = high broker CPU.

### Tuning for throughput
| Setting | Typical value | Effect |
|---|---|---|
| linger.ms | 5–20 | Fill batches before sending |
| batch.size | 64–256 KB | Larger requests |
| compression.type | lz4 or zstd | 3–5× smaller JSON |
| acks | all | Keep durability; batching hides the cost |

### Other levers
- Key choice: keyless records use the sticky partitioner, which builds fuller batches.
- Smaller payloads: Avro or Protobuf instead of verbose JSON.
- Measure: \`record-send-rate\`, \`batch-size-avg\`, \`compression-rate-avg\`, \`request-latency-avg\`.

### Backpressure
- If brokers are slow, the buffer (\`buffer.memory\`, 32 MB) fills and \`send()\` blocks up to \`max.block.ms\`: never call it on a latency-critical request thread without considering that.`,
    pitfalls: [
      'linger.ms=0 with tiny messages, overloading brokers with requests.',
      'Dropping to acks=1 for speed instead of batching properly.',
      'Not noticing send() can block when the buffer is full.',
    ],
    followUps: [
      ['Where does compression happen?', 'In the producer, per batch; brokers store it compressed (if the topic’s type matches) and consumers decompress.'],
      ['How do you tune the consumer side?', 'fetch.min.bytes and fetch.max.wait.ms for bigger fetches, max.poll.records for batch size, and bulk processing downstream.'],
    ],
    why: 'Practical performance tuning; shows you understand batching instead of reaching for weaker durability.',
  },
  {
    id: 'kafka-17',
    title: 'ZooKeeper Is Gone: What Is KRaft?',
    difficulty: 'Solid',
    tags: ['Kafka', 'KRaft', 'Architecture'],
    scenario:
      'Your platform team announces the move to Kafka 4.x and says “ZooKeeper is gone”. An interviewer asks what replaced it and why it matters.',
    question: 'What is KRaft, and what changed when Kafka removed ZooKeeper?',
    points: [
      'Kafka used ZooKeeper to store cluster metadata and elect the controller; KRaft moves this into Kafka itself, using a Raft-based metadata log.',
      'A small quorum of controller nodes (often 3) replicate the metadata log; one is the active controller.',
      'Benefits: one system to run and secure, much faster controller failover, and support for far more partitions.',
      'Kafka 4.0 supports only KRaft; existing clusters migrate through a bridge release (3.x) before upgrading.',
    ],
    answer: `### Before
- ZooKeeper held brokers, topics, partition leaders and configuration.
- One broker acted as the controller and loaded everything from ZooKeeper on failover: slow with many partitions.
- Two distributed systems to deploy, monitor and secure.

### KRaft
- Metadata is stored in an internal Kafka topic (\`__cluster_metadata\`), replicated by a **Raft** quorum of controller nodes.
- Brokers follow the metadata log, so they always have an up-to-date copy.
- Controllers can run on dedicated nodes (recommended in production) or combined with brokers (small clusters, dev).

### Why it matters
- Simpler operations: no ZooKeeper ensemble.
- Controller failover in seconds even with very large partition counts.
- Kafka 4.0+ is KRaft-only.

### For application developers
- Clients never talked to ZooKeeper in modern versions, so producers and consumers are unaffected; only \`bootstrap.servers\` matters.`,
    pitfalls: [
      'Thinking client code must change for KRaft.',
      'Running a single controller in production (no quorum).',
      'Mixing up controllers (metadata) with partition leaders (data).',
    ],
    followUps: [
      ['How many controllers should a production cluster have?', 'Usually three (tolerates one failure) or five (tolerates two), on separate machines or zones.'],
      ['What does the active controller do?', 'Handles broker registration, topic creation and partition leader elections, and writes those changes to the metadata log.'],
    ],
    why: 'Modern Kafka knowledge; a quick way to show you’re current rather than repeating ZooKeeper-era answers.',
  },
  {
    id: 'kafka-18',
    title: 'Retries and Dead-Letter Topics Without Breaking Order',
    difficulty: 'Hard',
    tags: ['Kafka', 'Error handling', 'Retries', 'Ordering'],
    scenario:
      'The inventory consumer calls a warehouse API that sometimes fails for minutes. Blocking retries stall the whole partition; moving failed events to a retry topic lets later events for the same product overtake them, corrupting stock levels.',
    question: 'How do you design retries and dead-letter handling, and how do you keep per-key ordering when it matters?',
    points: [
      'Separate transient errors (timeouts, 503) from permanent ones (validation, deserialization); permanent errors go straight to a dead-letter topic.',
      'Blocking retries (DefaultErrorHandler with backoff) keep order but stall the partition; fine for short outages.',
      'Non-blocking retry topics (@RetryableTopic) keep the partition flowing but lose ordering for that key.',
      'To keep order with non-blocking retries, park the key: once a key has an event in retry, route its later events to the retry path too, until it clears.',
    ],
    answer: `### Classify failures
- **Permanent**: bad payload, failed validation → no retry; send to the dead-letter topic with error headers.
- **Transient**: timeouts, 5xx, DB failover → retry with backoff.

### Blocking retries (ordering preserved)
- \`DefaultErrorHandler(new DeadLetterPublishingRecoverer(template), new ExponentialBackOff(...))\`.
- Same partition waits; set a max elapsed time below \`max.poll.interval.ms\`.
- Best when outages are short and order matters.

### Non-blocking retries (throughput preserved)
- \`@RetryableTopic(attempts = "4", backoff = @Backoff(delay = 1000, multiplier = 4))\` creates \`orders-retry-0\`, \`orders-retry-1\`, … and a DLT.
- The main partition keeps flowing, but a later event for the same key can be processed first.

### Keeping per-key order with non-blocking retries
- Track "parked" keys (a DB table or compacted topic).
- If a key is parked, send new events for that key to the retry path behind the failed one.
- Unpark when the retry succeeds; alert if it lands in the DLT.
- Or make events order-independent: versioned updates where an older event can't overwrite newer state.

### Operating the DLT
- Alert on DLT growth; include original topic, partition, offset and exception in headers.
- Provide a replay tool once the cause is fixed.`,
    pitfalls: [
      'Retrying permanent errors, wasting time and blocking partitions.',
      'Using retry topics on order-sensitive data without parking keys.',
      'A DLT nobody monitors, which is just silent data loss.',
    ],
    followUps: [
      ['What headers does Spring add to dead-lettered records?', 'Original topic, partition, offset, timestamp and exception class, message and stack trace (kafka_dlt-* headers).'],
      ['How would you replay messages from the DLT?', 'A small tool or consumer that reads the DLT and republishes to the original topic after the fix, idempotently and ideally per key.'],
    ],
    why: 'Senior-level error handling: shows you understand the trade-off between availability and ordering.',
  },
  {
    id: 'kafka-19',
    title: 'Kafka Streams: KStream vs KTable',
    difficulty: 'Hard',
    tags: ['Kafka', 'Kafka Streams', 'Stream processing'],
    scenario:
      'Product wants a live count of orders per customer and an enriched order stream with customer tier attached. A teammate proposes a consumer that keeps everything in a HashMap.',
    question: 'How would you build this with Kafka Streams, and what is the difference between a KStream and a KTable?',
    points: [
      'A KStream is a stream of independent events (every order); a KTable is a changelog where each key has its latest value (current customer tier).',
      'Counting orders per customer is groupByKey().count(), producing a KTable backed by a fault-tolerant local state store.',
      'Enrichment is a stream-table join: each order looks up the customer’s current tier; both topics must be co-partitioned (same key and partition count).',
      'State stores are backed up to compacted changelog topics, so a restarted instance rebuilds its state instead of losing a HashMap.',
    ],
    answer: `### Concepts
| | KStream | KTable |
|---|---|---|
| Meaning | Every record is an event | Latest value per key |
| Example | Orders placed | Customer profile / tier |
| Same key twice | Two events | Second replaces first |

### Topology
\`\`\`java
KStream<String, Order> orders = builder.stream("orders");          // key = customerId
KTable<String, Customer> customers = builder.table("customers");    // compacted, key = customerId

orders.groupByKey().count(Materialized.as("orders-per-customer"))
      .toStream().to("order-counts");

orders.join(customers, (order, customer) -> order.withTier(customer.tier()))
      .to("orders-enriched");
\`\`\`

### Why not a HashMap consumer
- **State**: Streams keeps it in RocksDB, logged to a changelog topic; restarts and rebalances restore it.
- **Scaling**: partitions spread across instances, each owning its part of the state.
- **Exactly-once**: \`processing.guarantee=exactly_once_v2\` for consume-process-produce.

### Gotchas
- **Co-partitioning**: both topics must use the same key and partition count, or repartition first (\`selectKey\` triggers it).
- **GlobalKTable**: for small reference data, a full copy on each instance avoids co-partitioning.
- Windowed aggregations for "orders in the last 5 minutes".`,
    pitfalls: [
      'Joining topics that aren’t co-partitioned.',
      'Keeping state in memory without changelogs.',
      'Using a KStream for data that is really “latest value per key”.',
    ],
    followUps: [
      ['When would you use a GlobalKTable?', 'For small, slowly changing reference data (countries, product categories) that every instance needs in full, avoiding repartitioning.'],
      ['How does Kafka Streams scale?', 'Run more instances with the same application.id; tasks (one per input partition) and their state are spread across them.'],
    ],
    why: 'Stream processing comes up in data-heavy teams; KStream vs KTable is the core concept they check.',
  },
];
