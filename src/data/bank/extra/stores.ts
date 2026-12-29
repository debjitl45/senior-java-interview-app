import type { Authored } from '../author';

/** Redis, MongoDB, Cassandra and Elasticsearch: which one, and what bites. */
export const PERSISTENCE_STORES: Authored[] = [
  {
    id: 'per-43',
    title: 'Redis Beyond get and set',
    difficulty: 'Solid',
    tags: ['Redis', 'NoSQL'],
    scenario:
      '“What do you use Redis for?” “Caching.” “Only that?” The team also needs a leaderboard, a rate limiter, unique visitors per day and a queue.',
    question: 'Which Redis structures fit, and what must you know about memory, durability and its single thread?',
    points: [
      'String and counter, hash (an object), list (queue), set, **sorted set** (leaderboard), HyperLogLog (unique counts), stream (events with groups).',
      'Commands run one after another in one thread. So each is atomic, and one slow one blocks everybody.',
      'Memory is limited: give keys an expiry and choose what is evicted (`allkeys-lru` for a cache).',
      'Durability: RDB snapshots lose minutes, AOF each second loses about one second. It’s not a replacement for the database.',
    ],
    answer: `### Which one for what
| Task | Structure | Commands |
|---|---|---|
| Leaderboard | sorted set | \`ZINCRBY\`, \`ZREVRANGE 0 9\`, \`ZREVRANK\` |
| Rate limit | counter with expiry | \`INCR\`, \`EXPIRE\` |
| Unique visitors | HyperLogLog, 12 KB, 1% error | \`PFADD\`, \`PFCOUNT\` |
| Session | hash | \`HSET\`, \`HGETALL\` |
| Work queue | stream with groups | \`XADD\`, \`XREADGROUP\`, \`XACK\` |
| Lock | string | \`SET k token NX PX 10000\` |

### Several steps, one action
- A Lua script runs as a whole. \`INCR\` and then \`EXPIRE\` as two calls can leave a counter without an expiry if the app dies in between.

### What blocks everybody
- \`KEYS *\`, \`SMEMBERS\` on a huge set, deleting a 5 GB key. Use \`SCAN\` and \`UNLINK\`.

### Eviction
| Policy | Meaning |
|---|---|
| \`noeviction\` (default) | writes fail when it’s full |
| \`allkeys-lru\` / \`-lfu\` | the normal choice for a cache |
| \`volatile-ttl\` | only keys with expiry, shortest first |

- Don’t mix cache and important data in one instance: eviction would throw away both.

### Cluster
- 16,384 slots over the nodes. Commands with several keys work only in the same slot: \`{user:42}:cart\` and \`{user:42}:wish\`.`,
    pitfalls: [
      'Redis as the only place for something that must not be lost, without knowing the persistence settings.',
      'Keys without an expiry: the memory fills up slowly, and at night it’s full.',
    ],
    followUps: [
      ['Why is it fast with one thread?', 'Everything is in memory, operations are short, and there are no locks. The network is usually the limit, and newer versions use extra threads for that.'],
      ['Does a replica give me what I just wrote?', 'Not certainly: replication is asynchronous. After a failover the last writes can be missing as well.'],
    ],
    why: 'Redis is on every CV. The question about the structures shows who has only cached and who has built with it.',
  },
  {
    id: 'per-44',
    title: 'MongoDB: Embed or Reference?',
    difficulty: 'Solid',
    tags: ['MongoDB', 'NoSQL', 'Data modelling'],
    scenario:
      'A product document contains its reviews. That was elegant with 20. A phone now has 60,000 reviews, the document has reached 16 MB, and saving fails.',
    question: 'How do you decide between embedding and referencing, and how do you repair this?',
    points: [
      'Model by access: what is read together belongs together.',
      'Embed when it is small, limited and belongs to one parent (address, order lines). Reference when it grows without limit, is shared or is read alone.',
      'The middle way: embed the ten newest and keep the rest in a collection of their own.',
      'A document is at most 16 MB, and changing one document is atomic. Across several you need a transaction.',
    ],
    answer: `### After the repair
\`\`\`text
products: { _id, name, price, ratingAvg: 4.4, ratingCount: 60112, latestReviews: [ ...10 ] }
reviews:  { _id, productId, userId, stars, text, at }      index: { productId: 1, at: -1 }
\`\`\`
- The product page needs one read. “More reviews” uses the second collection.
- A new review: insert it, then \`$push\` with \`$slice: -10\` and \`$inc\`. The counters may be a second behind.

### Decide with a table
| Question | Embed | Reference |
|---|---|---|
| How many? | few | many, unlimited |
| Read alone? | no | yes |
| Belongs to several? | no | yes |
| Changes often? | rarely | often |

### Order lines: a copy on purpose
- Price and name are **copied** into the order. If the product gets dearer tomorrow, the old order must not change.

### Index
- Order of fields: equality, sort, range (ESR). For “status = X, newest first, price below 500”: \`{status, at, price}\`.
- \`explain("executionStats")\`: compare documents examined with those returned.

### MongoDB or PostgreSQL?
- Different shapes per document, access by one key, growth over several machines: MongoDB. Many relations, reports, strict rules: PostgreSQL, whose \`jsonb\` covers many of the first cases too.`,
    pitfalls: [
      'Turning each SQL table into a collection and joining with `$lookup`.',
      '“Schemaless” as an excuse: the schema is then in the code, in five versions. Use validation and a version field.',
    ],
    followUps: [
      ['What do write and read concern mean?', '`w: majority` waits until most replicas have it, so a failover doesn’t lose it. Read concern says how safely confirmed the data you read must be.'],
      ['How do you choose a shard key?', 'Many different values, evenly used, and contained in most queries. A rising date sends all new documents to one shard.'],
    ],
    why: 'The usual MongoDB question. The 16 MB limit is a trap that you either know or fall into.',
  },
  {
    id: 'per-45',
    title: 'Cassandra: One Partition Is on Fire',
    difficulty: 'Hard',
    tags: ['Cassandra', 'NoSQL', 'Data modelling'],
    scenario:
      'Sensor data with the key `(day)`. Writes are quick on ten nodes, but today’s data all goes to one of them. It is at 100%, the others are asleep. Reading times out.',
    question: 'How do partition and clustering keys work, and how do you design this table?',
    points: [
      'The partition key decides which node; the clustering key decides the order inside the partition.',
      'Good partition: evenly spread, bounded in size (roughly up to 100 MB), and one query reads exactly one.',
      'Here: `((sensor_id, day), at)`. Each sensor and day is a partition of its own, sorted by time.',
      'Design from the query: one table per question, and copied data is normal.',
    ],
    answer: `\`\`\`sql
CREATE TABLE reading (
  sensor_id text, day date, at timestamp, value double,
  PRIMARY KEY ((sensor_id, day), at)
) WITH CLUSTERING ORDER BY (at DESC) AND default_time_to_live = 7776000;

SELECT * FROM reading WHERE sensor_id = 'p-17' AND day = '2026-12-29' LIMIT 100;
\`\`\`
### How it stores
- Write: commit log + memory, then sorted files (SSTables), never changed, merged later (compaction). That’s why writing is fast.
- Read: possibly several files. Bloom filters skip those without the key.

### Consistency per query
| Level (3 copies) | Waits for | Survives |
|---|---|---|
| ONE | 1 | 2 nodes down, may read old data |
| QUORUM | 2 | 1 node down |
| ALL | 3 | nothing down |

- Write and read with QUORUM: 2 + 2 > 3, so a read always meets the latest write.

### Deleting is writing
- A delete writes a **tombstone**. A queue in Cassandra collects thousands of them, and each read must step over them. Use expiry and time-window compaction for time series.

### When not
- Unknown questions, joins, sums over everything, few data. Then PostgreSQL.`,
    pitfalls: [
      '`ALLOW FILTERING` to silence the error: it reads the whole cluster.',
      'Using it as a queue.',
    ],
    followUps: [
      ['What if one sensor sends 10,000 values a second?', 'Then the day is too large as well. Make it `(sensor_id, hour)` or add a number 0–9 and read all ten.'],
      ['Two writes at the same time: who wins?', 'The later timestamp, column by column. For “only if it doesn’t exist” there are lightweight transactions, which are clearly slower.'],
    ],
    why: 'Netflix, Uber, Apple, Walmart. Whoever says “which question does the table answer?” first has understood it.',
  },
  {
    id: 'per-46',
    title: 'Elasticsearch: Why Is It Fast, and Why Is My Order Missing?',
    difficulty: 'Solid',
    tags: ['Elasticsearch', 'Search'],
    scenario:
      'A customer saves an address and searches for it at once: nothing. Three seconds later it’s there. Meanwhile the search for “running shoes” also has to find “shoe for runners”.',
    question: 'How does an inverted index work, and what does “near real time” mean for your application?',
    points: [
      'Inverted index: for each word a list of documents. The search reads two short lists instead of all texts.',
      'An analyser prepares text: lower case, word stems, synonyms. The same for the document and the question.',
      'New documents become visible with the next refresh, one second by default. That’s why it is missing.',
      'It’s a copy for searching. The truth stays in the database, and the index can be rebuilt at any time.',
    ],
    answer: `### In small
\`\`\`text
1: "Running shoes for men"   2: "Shoe for runners"
index:  run -> 1,2    shoe -> 1,2    man -> 1
\`\`\`
### text or keyword?
| Type | For | Example |
|---|---|---|
| \`text\` | full-text search | description |
| \`keyword\` | exact, sort, count | status, e-mail, SKU |

- Searching a \`text\` field with \`term\` for “Running” finds nothing: “run” is in the index.

### How data gets in
\`\`\`text
database -> outbox or CDC (Debezium) -> Kafka -> indexer -> Elasticsearch
\`\`\`
- Not two writes in the same method: if the second one fails, the index is wrong and nobody notices.
- Send the version with it, so that an old change doesn’t overwrite a newer one.

### The missing address
- Show the user’s own change directly from the database or the answer to the save. Don’t force a refresh on each write; that makes everything slow.

### Ranking
- BM25: rare words count more, short fields count more. Then your own factors: sales, stock, date.

### Rebuild without downtime
- Fill a new index \`products_v8\`, then switch the alias \`products\`. Going back is one command.`,
    pitfalls: [
      'Elasticsearch as the main database.',
      'Deep pages with `from: 100000`. Use `search_after`.',
    ],
    followUps: [
      ['How do you choose the number of shards?', '10–50 GB per shard as a rule of thumb. Too many small ones cost memory and time. The number of primaries is fixed when you create the index.'],
      ['`query` or `filter`?', 'Filters don’t score and can be cached. Status, price and date go there, only the search text into `query`.'],
    ],
    why: 'Everyone with a search field has it. The missing order after saving is a daily support case.',
  },
];
