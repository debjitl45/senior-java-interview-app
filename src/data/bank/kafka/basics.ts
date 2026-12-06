import type { Authored } from '../author';

/** Kafka fundamentals. */
export const KAFKA_BASICS: Authored[] = [
  {
    id: 'kafka-1',
    title: 'Kafka in One Picture: Topics, Partitions, Brokers and Offsets',
    difficulty: 'Core',
    tags: ['Kafka', 'Basics'],
    scenario:
      'Your team is replacing direct REST calls between the order and shipping services with Kafka. A new joiner asks you to explain how Kafka actually stores and delivers messages.',
    question: 'Explain topics, partitions, brokers and offsets, and how producers and consumers use them.',
    points: [
      'A topic is a named stream of records, split into partitions; each partition is an append-only, ordered log stored on brokers (servers).',
      'Every record in a partition gets an increasing offset. Ordering is guaranteed only within a partition.',
      'Producers append records to partitions (chosen by key hash, or spread when there is no key); consumers read sequentially and track the offset they’ve processed.',
      'Records stay for the retention period whether or not they were read, so many independent consumers can read the same data and replay it.',
    ],
    answer: `### The building blocks
- **Broker**: a Kafka server. A cluster has several for capacity and fault tolerance.
- **Topic**: a category of records, e.g. \`orders\`.
- **Partition**: a topic is split into partitions, each an **append-only log**. Partitions are spread across brokers and replicated.
- **Offset**: position of a record in its partition (0, 1, 2…).

### Producing
- A record has a key, a value, headers and a timestamp.
- Same key → same partition (hash of the key), so records for one order stay in order.

### Consuming
- Consumers **pull** records and remember their position by committing offsets to Kafka (the \`__consumer_offsets\` topic).
- Reading doesn't delete anything: retention (time or size) decides when old data goes.
- Different consumer groups each get the full stream; within a group, partitions are divided among members.

### Why it matters
- Decouples services in time: shipping can be down for an hour and catch up later.
- Replay: a new service can read history from the beginning.`,
    pitfalls: [
      'Assuming ordering across a whole topic: it’s per partition only.',
      'Thinking messages are deleted once consumed, as in a traditional queue.',
      'Choosing keys carelessly, which breaks ordering or creates hot partitions.',
    ],
    followUps: [
      ['How is Kafka different from a traditional queue like RabbitMQ?', 'Kafka keeps a replayable log and consumers track their own position; classic queues delete messages once acknowledged and route them through exchanges.'],
      ['What happens if a consumer is down for a while?', 'Records wait in the log (within retention); when the consumer comes back it continues from its last committed offset.'],
    ],
    why: 'The entry question for any Kafka discussion; clear mental models of partitions and offsets make every later answer easier.',
  },
  {
    id: 'kafka-2',
    title: 'Consumer Groups: How Partitions Are Shared',
    difficulty: 'Core',
    tags: ['Kafka', 'Consumer groups', 'Scaling'],
    scenario:
      'The shipping service runs 3 pods consuming the orders topic, which has 6 partitions. The team scales to 10 pods to go faster, but throughput doesn’t improve and 4 pods sit idle.',
    question: 'How do consumer groups divide work, and why didn’t scaling to 10 pods help?',
    points: [
      'Consumers with the same group.id form a group; each partition is assigned to exactly one consumer in the group at a time.',
      'So the maximum parallelism of a group equals the number of partitions: with 6 partitions, consumers 7 to 10 get nothing.',
      'Different groups (say shipping and analytics) each receive every record independently.',
      'To scale further, add partitions (planned carefully, because it changes key placement) or process faster within each consumer.',
    ],
    answer: `### The rules
- A **consumer group** is identified by \`group.id\`.
- Each partition goes to **one** consumer in the group; one consumer can own several partitions.
- When members join or leave, the group **rebalances** partitions among the live members.

### The scaling limit
- 6 partitions, 3 pods → 2 partitions each.
- 6 partitions, 10 pods → 6 busy, 4 idle. Extra consumers are useful only as hot standbys.

### Multiple groups
- \`shipping\` and \`analytics\` groups both read all of \`orders\`, each with its own offsets: publish once, consume many times.

### Getting more throughput
- More partitions (do it early; adding them later remaps keys to partitions and breaks per-key ordering for a while).
- Faster processing per record: batch database writes, avoid slow synchronous calls.
- Concurrency inside a consumer only with care, since it can break ordering.`,
    pitfalls: [
      'Running more consumers than partitions and expecting more throughput.',
      'Two services accidentally sharing one group.id and each seeing only half the data.',
      'Adding partitions without thinking about key ordering.',
    ],
    followUps: [
      ['What triggers a rebalance?', 'A consumer joining or leaving, missing heartbeats (session.timeout.ms), or taking too long between polls (max.poll.interval.ms), and partition changes on subscribed topics.'],
      ['How do you check how partitions are assigned?', 'kafka-consumer-groups.sh --describe --group shipping shows each partition’s owner, committed offset and lag.'],
    ],
    why: 'Consumer groups are the core of Kafka scaling; the “more pods than partitions” trap is a classic interview check.',
  },
  {
    id: 'kafka-3',
    title: 'Message Keys and Ordering',
    difficulty: 'Core',
    tags: ['Kafka', 'Ordering', 'Partitioning'],
    scenario:
      'Order events (CREATED, PAID, SHIPPED) are published without a key. The shipping service sometimes processes SHIPPED before PAID for the same order and rejects it.',
    question: 'Why are events arriving out of order, and how do you guarantee ordering where it matters?',
    points: [
      'Without a key, records spread across partitions, and there is no ordering between partitions, so events for one order can be read in any order.',
      'Use the order id as the key: the same key always goes to the same partition, so that order’s events stay in sequence.',
      'Ordering also depends on the producer (idempotence on, or max.in.flight 1 with retries) and on the consumer processing a partition sequentially.',
      'Pick keys with many distinct values to avoid hot partitions; ordering is only needed per entity, not globally.',
    ],
    answer: `### Why it happens
- Keyless records are spread across partitions (sticky partitioner: batches go to one partition, then another).
- PAID lands on partition 2, SHIPPED on partition 5; consumers read partitions independently.

### The fix: key by entity
- \`producer.send(new ProducerRecord<>("orders", orderId, event))\`.
- Default partitioner: \`hash(key) % partitions\`, so all events for an order go to one partition and keep their order.

### Ordering end to end
- **Producer**: with retries, an older batch can be retried after a newer one succeeds. \`enable.idempotence=true\` (default since Kafka 3.0) keeps order with up to 5 in-flight requests.
- **Consumer**: process each partition's records in order; parallelising inside a consumer must keep per-key order (e.g. a queue per key).
- **Partition count changes** remap keys, so plan the count up front.

### Choosing keys
- Order id, customer id, account id: whatever entity needs ordering.
- Avoid low-cardinality keys (country, status) that pile traffic onto a few partitions.`,
    pitfalls: [
      'Expecting global order across a topic.',
      'Keys with few values, creating hot partitions.',
      'Parallel processing inside a consumer that silently breaks per-key order.',
    ],
    followUps: [
      ['How would you get total ordering across all events?', 'Use a single partition, which caps throughput at one consumer; usually per-entity ordering is enough.'],
      ['What is a hot partition and how do you fix it?', 'One partition getting far more traffic, often from a skewed key; fix with better keys, or by adding a suffix to split one huge key when strict order allows.'],
    ],
    why: 'Ordering is the most misunderstood Kafka guarantee; interviewers check that you know it’s per partition and driven by keys.',
  },
  {
    id: 'kafka-4',
    title: 'Producer acks: 0, 1 and all',
    difficulty: 'Core',
    tags: ['Kafka', 'Producer', 'Durability'],
    scenario:
      'A payments team discovers that a few hundred events were lost when a broker crashed, although the producer reported success. The producer was configured with acks=1.',
    question: 'What do the acks settings mean, and which would you use for payments?',
    points: [
      'acks=0: the producer doesn’t wait for any response; fastest, and messages can be lost silently.',
      'acks=1: the partition leader writes the record and replies; if the leader dies before followers copy it, the record is lost.',
      'acks=all: the leader waits until all in-sync replicas have the record; combined with min.insync.replicas=2 and replication factor 3, an acknowledged write survives one broker loss.',
      'For payments use acks=all with idempotence enabled (the default in modern clients), and handle send failures in code.',
    ],
    answer: `### The settings
| acks | Waits for | Risk |
|---|---|---|
| 0 | Nothing | Silent loss, no retries possible |
| 1 | Leader write | Loss if the leader fails before replication |
| all (-1) | All in-sync replicas | Durable while min.insync.replicas is met |

### What happened
- With \`acks=1\`, the leader acknowledged, then crashed before followers fetched the records. A follower became leader without them, so they were gone.

### Durable setup
- Topic: replication factor **3**, \`min.insync.replicas=2\`.
- Producer: \`acks=all\`, \`enable.idempotence=true\` (defaults since Kafka 3.0 clients), sensible \`delivery.timeout.ms\`.
- If fewer than 2 replicas are in sync, writes fail with \`NotEnoughReplicas\`: you trade availability for durability.

### In code
- \`send()\` is asynchronous: check the returned future or callback (or \`KafkaTemplate.send(...).whenComplete\`), and don't treat "sent" as "stored" until it completes.`,
    pitfalls: [
      'acks=all with min.insync.replicas=1, which is no stronger than acks=1 when replicas fall behind.',
      'Ignoring the result of send(), so failures are invisible.',
      'Assuming defaults are durable on older clients (acks=1 was the default before Kafka 3.0).',
    ],
    followUps: [
      ['What does min.insync.replicas do?', 'It’s the minimum number of in-sync replicas that must have a write for acks=all to succeed; below it, producers get errors instead of silently weaker durability.'],
      ['What is the cost of acks=all?', 'Higher latency per batch, since it waits for followers; throughput stays good with batching.'],
    ],
    why: 'Durability settings are a frequent source of data loss; this checks you know exactly what an acknowledgement means.',
  },
  {
    id: 'kafka-5',
    title: 'Committing Offsets: Auto vs Manual',
    difficulty: 'Core',
    tags: ['Kafka', 'Consumer', 'Offsets', 'Delivery semantics'],
    scenario:
      'A consumer with enable.auto.commit=true reads a batch, crashes halfway through saving it to the database, and restarts. Some records were never saved, and nobody noticed.',
    question: 'How do offset commits work, and how do you avoid losing or duplicating messages?',
    points: [
      'The committed offset is where the group resumes after a restart or rebalance.',
      'Auto-commit commits periodically in the background, possibly before processing finishes, so a crash can skip records (lost) or replay them (duplicates).',
      'Commit after processing (manual commit) for at-least-once delivery: a crash means some records are processed again, never skipped.',
      'Because duplicates are possible, make processing idempotent. Spring Kafka commits after the listener returns by default (AckMode BATCH).',
    ],
    answer: `### Commit semantics
- Commit **before** processing → at-most-once (a crash loses records).
- Commit **after** processing → at-least-once (a crash replays records).
- Exactly-once needs transactions or idempotent writes.

### Auto-commit
- Plain Kafka client: \`enable.auto.commit=true\` commits on poll every \`auto.commit.interval.ms\`. Offsets from the last poll can be committed while you're still processing them in another thread, or after a crash the replay window is up to 5 s.

### Manual commit
- \`enable.auto.commit=false\`, then \`commitSync()\` or \`commitAsync()\` after processing a batch.
- **Spring Kafka** disables Kafka auto-commit and commits itself: \`AckMode.BATCH\` (default, after each poll's records are processed), \`RECORD\`, or \`MANUAL\` with an \`Acknowledgment\` parameter.

### Design for duplicates
- At-least-once means duplicates on rebalances and crashes: use upserts, unique constraints or a processed-ids table.`,
    pitfalls: [
      'Auto-commit with asynchronous processing, losing records on crash.',
      'Committing each record synchronously, killing throughput.',
      'Assuming exactly-once just because manual commits are used.',
    ],
    followUps: [
      ['What does auto.offset.reset do?', 'Where to start when the group has no committed offset: earliest (replay everything retained) or latest (only new records).'],
      ['How do you reprocess messages after a bug fix?', 'Reset the group’s offsets (kafka-consumer-groups.sh --reset-offsets to a time or offset) with consumers stopped, and make sure processing is idempotent.'],
    ],
    why: 'Commit timing defines delivery semantics; this is where most real data-loss bugs with Kafka come from.',
  },
  {
    id: 'kafka-6',
    title: 'Retention vs Log Compaction',
    difficulty: 'Core',
    tags: ['Kafka', 'Retention', 'Compaction'],
    scenario:
      'One topic carries click events for analytics; another carries the latest price for each product, which new services need to bootstrap. Both use the default 7-day retention, and a new service that started today has no prices for products that haven’t changed in two weeks.',
    question: 'How do retention and log compaction differ, and which fits each topic?',
    points: [
      'Delete retention removes whole log segments older than retention.ms (or beyond retention.bytes), regardless of keys.',
      'Log compaction keeps at least the latest record for every key and removes older ones; a record with a null value (tombstone) deletes the key.',
      'Click events → time-based retention. Latest price per product → a compacted topic, so a new consumer reading from the start gets the current price of every product.',
      'Compaction runs in the background, so consumers may still see some older values; it’s not a database, but it’s a great changelog.',
    ],
    answer: `### Delete retention (\`cleanup.policy=delete\`)
- Segments older than \`retention.ms\` (default 7 days) or beyond \`retention.bytes\` are deleted.
- Good for event streams: clicks, logs, metrics, order events consumed within days.

### Compaction (\`cleanup.policy=compact\`)
- The log cleaner keeps the **latest value per key**; older values for the same key are removed over time.
- **Tombstone**: a record with the key and a \`null\` value marks deletion; it's removed after \`delete.retention.ms\`.
- Good for state: latest price per product, user profiles, configuration, Kafka Streams changelogs, \`__consumer_offsets\` itself.

### Combined
- \`compact,delete\`: keep the latest per key, but also drop anything older than retention.

### Caveats
- Compaction is eventual: the active segment isn't compacted, so duplicates per key remain for a while.
- Records must have keys.`,
    pitfalls: [
      'Using delete retention for topics that new consumers need to bootstrap state from.',
      'Compacted topics with null keys (rejected).',
      'Expecting compaction to happen immediately.',
    ],
    followUps: [
      ['How do you delete a key from a compacted topic?', 'Produce a tombstone: same key, null value. After compaction and delete.retention.ms, the key disappears.'],
      ['Can retention be infinite?', 'Yes (retention.ms=-1), with tiered storage making long retention cheaper; size the cluster or storage for it.'],
    ],
    why: 'Shows you understand Kafka as a log for both events and state, not just a message pipe.',
  },
  {
    id: 'kafka-7',
    title: 'Sending and Receiving With Spring Kafka',
    difficulty: 'Core',
    tags: ['Kafka', 'Spring Kafka', 'Spring Boot'],
    scenario:
      'You need to publish an OrderPlaced event from a Spring Boot order service and consume it in a shipping service. The team asks for the minimum correct setup.',
    question: 'How do you produce and consume Kafka messages in Spring Boot, and what must you configure?',
    points: [
      'Add spring-kafka; Spring Boot auto-configures a KafkaTemplate and listener container factory from spring.kafka.* properties.',
      'Produce with kafkaTemplate.send(topic, key, value) and handle the returned future, so failures aren’t ignored.',
      'Consume with @KafkaListener(topics, groupId); set serializers and deserializers (JSON or Avro) and trusted packages for JSON.',
      'Configure error handling (DefaultErrorHandler with retries and a dead-letter topic), or a bad message can block the partition.',
    ],
    answer: `### Configuration
\`\`\`yaml
spring:
  kafka:
    bootstrap-servers: kafka:9092
    producer:
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer
      acks: all
    consumer:
      group-id: shipping
      auto-offset-reset: earliest
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer
        spring.json.trusted.packages: com.shop.events
\`\`\`

### Notes
- Key by order id to keep each order's events in order.
- \`ErrorHandlingDeserializer\` stops a malformed message from crashing the consumer in a loop.
- Spring commits offsets after the listener returns (at-least-once), so make processing idempotent.
- Add a \`DefaultErrorHandler\` bean with a \`DeadLetterPublishingRecoverer\` for poison messages.`,
    code: `@Service
class OrderEvents {
    private final KafkaTemplate<String, OrderPlaced> kafka;

    OrderEvents(KafkaTemplate<String, OrderPlaced> kafka) { this.kafka = kafka; }

    void publish(OrderPlaced event) {
        kafka.send("orders", event.orderId(), event)
             .whenComplete((result, ex) -> {
                 if (ex != null) log.error("Publish failed for {}", event.orderId(), ex);
             });
    }
}

@Component
class ShippingListener {
    @KafkaListener(topics = "orders", groupId = "shipping")
    void on(OrderPlaced event) {
        shipments.createIfAbsent(event.orderId());   // idempotent: safe on redelivery
    }
}`,
    pitfalls: [
      'Fire-and-forget send() with no failure handling.',
      'No error handler, so one bad message is retried forever and blocks the partition.',
      'Publishing inside a database transaction and assuming both are atomic.',
    ],
    followUps: [
      ['Is publishing after saving to the DB atomic?', 'No. The DB commit can succeed and the send fail, or the reverse. Use the transactional outbox pattern for reliable publishing.'],
      ['How do you test Kafka listeners?', 'With Testcontainers Kafka (or EmbeddedKafka) and Awaitility to wait for the side effect.'],
    ],
    why: 'Most Java teams use Kafka through Spring; this checks practical setup, including the error-handling parts people forget.',
  },
];
