import type { Authored } from '../author';

/** Production incidents: the Java / Spring application layer. */
export const APP_INCIDENTS: Authored[] = [
  {
    id: 'inc-21',
    title: 'Heap Grows Until OutOfMemoryError',
    difficulty: 'Solid',
    tags: ['App layer', 'Memory leak', 'Heap dump', 'RCA'],
    scenario:
      'Since last week’s release, each pod’s heap climbs steadily after every GC until, after about 30 hours, it throws java.lang.OutOfMemoryError: Java heap space and restarts. Restarting “fixes” it. The release added per-customer pricing rules cached in a static HashMap.',
    question: 'How do you prove what is leaking and fix it without guessing?',
    points: [
      'The signature of a leak: the heap floor after each full GC keeps rising. Normal sawtooth with a flat floor is not a leak.',
      'Capture a heap dump (enable -XX:+HeapDumpOnOutOfMemoryError, or jcmd GC.heap_dump before it dies) and open it in Eclipse MAT: the dominator tree shows the static HashMap retaining most of the heap.',
      'Root cause: an unbounded cache keyed by customer (or by a key without proper equals/hashCode) that never evicts.',
      'Fix: a bounded cache with expiry (Caffeine), a test that checks memory stays flat under load, and alerts on post-GC heap, not raw heap.',
    ],
    answer: `### Confirm it's a leak
- Look at **old-gen or heap after GC**. A floor that rises over hours is a leak; a sawtooth returning to the same floor is healthy.
- GC time rises as the heap fills; eventually "GC overhead limit exceeded" or "Java heap space".

### Get evidence
- Always run with \`-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps\` (on a volume that survives the restart).
- Or before it dies: \`jcmd <pid> GC.heap_dump /dumps/app.hprof\`. Compare two dumps hours apart.
- Eclipse MAT → **Leak Suspects** and the **dominator tree**: one \`HashMap\` held by a static field retains 70% of the heap; its entries are pricing rules for 2 million customers.

### Typical leak sources
- Unbounded static maps used as caches.
- Keys with broken \`equals\`/\`hashCode\`, so lookups miss and entries pile up.
- \`ThreadLocal\` values on pooled threads that are never removed.
- Listeners and callbacks registered but never unregistered.

### Fix
- Caffeine with \`maximumSize\` and \`expireAfterWrite\` (or \`@Cacheable\` with a bounded provider).
- Alert on heap-after-GC and GC time; run a soak test before releases that add caches.`,
    pitfalls: [
      'Raising -Xmx: the crash just takes longer to arrive.',
      'Restarting pods on a schedule and calling it fixed.',
      'Taking a heap dump without enough disk space, or on a pod that is deleted afterwards.',
    ],
    followUps: [
      ['What does the dominator tree tell you?', 'For each object, how much memory would be freed if it were collected (its retained size), so the biggest owners of memory rise to the top.'],
      ['Is a heap dump safe in production?', 'It pauses the JVM for seconds on big heaps and writes a file as large as the heap, containing sensitive data. Take it from one pod that is out of traffic, and store it securely.'],
    ],
    why: 'Memory leaks are a classic production story; interviewers want the evidence trail (post-GC heap, heap dump, retained size), not guesses.',
  },
  {
    id: 'inc-22',
    title: 'Latency Spikes Every Few Minutes: Long GC Pauses',
    difficulty: 'Hard',
    tags: ['App layer', 'Garbage collection', 'Latency', 'JVM'],
    scenario:
      'A pricing API has p50 latency of 20 ms, but every few minutes requests stall for 1–2 seconds, causing timeouts at the gateway. The pods run with -Xmx6g, the default collector, and the service loads large product catalogues into memory every 10 minutes.',
    question: 'How do you confirm GC is the cause, and what would you change?',
    points: [
      'Confirm with GC logs (-Xlog:gc*) or JFR: long pauses line up exactly with the latency spikes. Rule out CPU throttling and slow downstreams.',
      'Look at what the pauses are: full GCs, humongous allocations or promotion failures caused by the catalogue reload creating gigabytes of short-lived objects at once.',
      'Reduce allocation first: reload incrementally, reuse structures, avoid giant arrays; then tune G1 (pause target, heap size, region size) or try ZGC for sub-millisecond pauses.',
      'Make sure the container gives the JVM enough CPU, or GC pauses stretch because GC threads are throttled.',
    ],
    answer: `### Confirm
- Enable \`-Xlog:gc*:file=/logs/gc.log:time,uptime\` (or use JFR). Match pause timestamps to the latency spikes.
- Check pause **type**: young pauses of 50 ms are fine; "Pause Full" or "to-space exhausted" of 1.5 s is the problem.
- Rule out look-alikes: CPU throttling, safepoint delays, a slow downstream.

### Typical causes here
- The catalogue reload allocates a huge new structure while the old one is still live → heap briefly needs double the space → evacuation failure → full GC.
- Big arrays become **humongous objects** in G1 (bigger than half a region) and fill the old generation directly.
- Heap too small for the live set plus allocation bursts.

### Fixes, cheapest first
- **Allocate less**: update the catalogue incrementally, or build it off-heap or in a compact form; avoid one 500 MB array.
- **Size properly**: enough heap headroom for the live set to double during reload.
- **Tune G1**: \`-XX:MaxGCPauseMillis\`, \`-XX:G1HeapRegionSize\` to keep big arrays from being humongous.
- **Switch collector**: generational ZGC for pause times under a millisecond, at some CPU cost.
- Make sure the pod has enough CPU for GC threads.`,
    pitfalls: [
      'Tuning GC flags before reading a single GC log.',
      'Calling System.gc() after the reload.',
      'Ignoring allocation rate, which is usually the real lever.',
    ],
    followUps: [
      ['What is a humongous object in G1?', 'An object larger than half a G1 region. It gets its own contiguous regions in the old generation, which fragments the heap and can trigger full GCs.'],
      ['When would you choose ZGC over G1?', 'When pause times matter more than throughput and CPU, such as latency-critical APIs with large heaps.'],
    ],
    why: 'Distinguishes candidates who read GC logs from those who copy JVM flags; the allocation-first mindset is what seniors bring.',
  },
  {
    id: 'inc-23',
    title: 'A Slow Downstream Took Our Service Down',
    difficulty: 'Hard',
    tags: ['App layer', 'Timeouts', 'Circuit breaker', 'Cascading failure'],
    scenario:
      'The recommendations service, a non-critical dependency, slowed from 50 ms to 20 s. Within minutes the product page service stopped responding entirely, including endpoints that never call recommendations. All 200 Tomcat threads were stuck waiting on HTTP calls with no timeout.',
    question: 'Why did a non-critical dependency take everything down, and how do you design against it?',
    points: [
      'No timeout means each call holds a request thread for 20 s; at 100 requests per second the 200 threads are gone in two seconds, and every endpoint queues behind them.',
      'Evidence: a thread dump shows nearly all http-nio threads in socket reads to the recommendations host.',
      'Fix: connect and read timeouts on every outbound call, a circuit breaker that fails fast, and a fallback (show the page without recommendations).',
      'Isolate dependencies with bulkheads (separate, small pools or semaphores) so one slow dependency can’t take every thread.',
    ],
    answer: `### The mechanics
- Thread-per-request: each call blocks a Tomcat thread for as long as the downstream takes.
- Threads needed ≈ request rate × latency (Little's law): 100 req/s × 20 s = 2,000 threads. You have 200.
- Once all threads are busy, even health checks and unrelated endpoints wait, so the whole service looks dead.

### Evidence
- Thread dump: almost every \`http-nio-8080-exec-*\` thread in \`SocketInputStream.read\` under the recommendations client.
- Metrics: Tomcat busy threads at max, downstream latency at 20 s.

### Fix
- **Timeouts** everywhere: connect (~1 s) and read (a bit above the downstream's p99). No client should use infinite defaults.
- **Circuit breaker** (Resilience4j): after a failure-rate threshold, stop calling for a while and fail instantly.
- **Fallbacks**: recommendations are optional, so render the page without them.
- **Bulkheads**: cap concurrent calls per dependency (semaphore or separate pool) so a slow one can only use its share.
- Consider fetching optional data asynchronously, or with virtual threads so blocked calls don't use scarce platform threads.`,
    pitfalls: [
      'Default HTTP clients with no read timeout.',
      'A circuit breaker without a timeout: it never sees failures, only slow calls.',
      'Retrying slow calls, which multiplies the load on a struggling service.',
    ],
    followUps: [
      ['Would virtual threads have prevented the outage?', 'They remove the thread limit, but requests would still pile up and memory, connections and the downstream would suffer. You still need timeouts and circuit breakers.'],
      ['How do you choose a timeout value?', 'From the downstream’s measured latency (a bit above p99) and the caller’s own deadline, so the total chain fits inside the user-facing timeout.'],
    ],
    why: 'Cascading failure from a slow dependency is the textbook microservices incident; timeouts, circuit breakers and bulkheads are expected vocabulary.',
  },
  {
    id: 'inc-24',
    title: 'CPU Pegged at 100% on a Pod After a Release',
    difficulty: 'Solid',
    tags: ['App layer', 'CPU', 'Thread dump', 'Regex'],
    scenario:
      'After a release, one or two pods at a time hit 100% CPU and stop responding, then recover minutes later. Traffic is normal. The release added validation of user-supplied email addresses with a new regular expression.',
    question: 'How do you find which code burns the CPU, and what is the likely root cause?',
    points: [
      'Find the hot threads: top -H (or per-thread CPU in JFR), convert the thread id to hex, and match it to the nid in a thread dump; or run async-profiler for a flame graph.',
      'The stack shows java.util.regex.Pattern frames: the new email regex backtracks catastrophically on certain inputs.',
      'Mitigate by rolling back; fix by using a simpler pattern or a proper validator, and limit input length before matching.',
      'Prevent: test regexes against adversarial inputs, and never run unbounded regexes on user input.',
    ],
    answer: `### Find the hot code
1. \`top -H -p <pid>\` (or \`ps -L\`) to find threads at 100% CPU.
2. Convert the thread id to hex and find \`nid=0x...\` in \`jcmd <pid> Thread.print\`.
3. Take three dumps a few seconds apart: the same frames each time means a hot loop.
4. Better: \`async-profiler\` or JFR gives a flame graph with no guesswork.

### Root cause: catastrophic backtracking
- Patterns with nested quantifiers such as \`^([a-zA-Z0-9]+\\.?)+@\` take exponential time on near-misses like \`aaaaaaaaaaaaaaaaaaaaaaaa!\`.
- One request can pin a core for minutes; a few such requests stall the pod (this is a ReDoS).

### Fix
- Roll back first.
- Rewrite the pattern without nested ambiguous quantifiers, use possessive quantifiers or atomic groups, or use a library validator.
- Limit input length before matching.
- Add tests with long adversarial strings and a time budget.

### Other common CPU culprits
- Infinite loops (for example HashMap corruption under concurrent writes in old JDKs), busy-wait polling, excessive logging or serialization, and GC thrashing near a full heap.`,
    pitfalls: [
      'Restarting pods without capturing a thread dump or profile first.',
      'Taking one thread dump and guessing from it.',
      'Assuming high CPU must mean more traffic.',
    ],
    followUps: [
      ['How do you tell GC thrashing from application CPU?', 'GC logs or JFR show GC time near 100% and the heap nearly full; in a thread dump or profile the busy threads are GC threads, not application threads.'],
      ['How can you protect a service from ReDoS?', 'Bound input length, avoid nested quantifiers, use non-backtracking engines (such as RE2/J) for untrusted patterns, and add timeouts around matching.'],
    ],
    why: 'Tests the practical skill of mapping a hot OS thread to Java code, plus awareness of regex denial of service.',
  },
  {
    id: 'inc-25',
    title: 'Duplicate Orders After a Timeout',
    difficulty: 'Solid',
    tags: ['App layer', 'API gateway', 'Idempotency', 'Retries'],
    scenario:
      'Customers are charged twice for the same order a few times a day. Logs show two POST /orders requests about 30 seconds apart with identical bodies. The mobile app retries on timeout, and the gateway also retries once on 504.',
    question: 'What is the root cause, and how do you make order creation safe to retry?',
    points: [
      'The first request succeeded slowly; the client or gateway timed out and retried, and the server created the order again. POST is not idempotent by default.',
      'Fix with an idempotency key: the client sends a unique key per logical order; the server stores the key with the result and returns the same result for repeats.',
      'Back it with a unique database constraint on the key, so concurrent duplicates can’t both commit.',
      'Never let the gateway retry non-idempotent methods, and align timeouts so the gateway doesn’t give up before the service finishes.',
    ],
    answer: `### Root cause
- Request 1 took 35 s (slow payment provider). The gateway timed out at 30 s and returned 504, then the client retried. Both requests completed, so two orders and two charges.
- Retries are a good thing; non-idempotent handlers make them dangerous.

### Idempotency keys
- Client generates \`Idempotency-Key: <uuid>\` once per checkout attempt and reuses it on retries.
- Server, in one transaction: insert the key (unique constraint) with status "in progress" → do the work → store the response.
- Repeat with the same key: return the stored response. Concurrent repeat: the unique constraint makes the second one fail and wait or return 409.
- Pass the key on to the payment provider too (most support idempotency keys).

### Related fixes
- Gateway: retry only GET, PUT, DELETE (idempotent), or POSTs that carry an idempotency key.
- Timeouts: service deadline below the gateway timeout; make slow work asynchronous (202 Accepted).
- Detection: reconcile charges against orders, and alert on duplicate payment references.`,
    pitfalls: [
      'Deduplicating by checking “does an order exist?” before inserting, which races.',
      'Server-generated keys: the client must create the key so retries share it.',
      'Keeping idempotency records forever, or for too short a time to cover retries.',
    ],
    followUps: [
      ['Which HTTP methods are idempotent?', 'GET, HEAD, PUT, DELETE and OPTIONS by definition; POST is not, and PATCH isn’t guaranteed.'],
      ['How long should idempotency keys be kept?', 'At least as long as clients may retry, often 24 hours to a few days, with the stored response so repeats get the same answer.'],
    ],
    why: 'Double charging is the most painful kind of bug; idempotency keys and unique constraints are standard answers interviewers listen for.',
  },
  {
    id: 'inc-26',
    title: 'Cache Stampede After a Redis Restart',
    difficulty: 'Hard',
    tags: ['App layer', 'Caching', 'Redis', 'DB layer'],
    scenario:
      'Redis was restarted during maintenance and came back empty. Within seconds the product service sent 40 times its normal query volume to the database, which saturated and timed out, so the cache never refilled. The site was degraded for 25 minutes.',
    question: 'Explain the stampede and the techniques that prevent it.',
    points: [
      'With a cold cache every request misses at once, and thousands of identical queries hit the database for the same hot keys: a thundering herd.',
      'The database slows down, so cache fills take longer, so misses continue. The system can’t recover by itself.',
      'Prevent: request coalescing (one loader per key, others wait), jittered TTLs, stale-while-revalidate, and warming hot keys before taking traffic.',
      'Protect the database with concurrency limits or load shedding on the miss path, and use Redis replicas so a restart doesn’t empty the cache.',
    ],
    answer: `### Why it doesn't recover
- Normal hit rate 98%: the database sees 2% of traffic. Cold cache: it sees 100%, often many concurrent copies of the **same** query for hot keys.
- The database saturates, loads take seconds, requests time out before writing to the cache, and misses keep coming.

### Prevention
- **Request coalescing / single flight**: only one caller loads a key; others wait for that result. Caffeine's \`AsyncLoadingCache\` does this locally; for distributed caches use a short Redis lock per key.
- **Jittered TTLs**: \`ttl = base ± random\`, so keys don't all expire at once.
- **Stale-while-revalidate**: serve the old value while one background refresh runs.
- **Warm-up**: preload the top keys before sending traffic (after a restart or a deploy).
- **Two tiers**: a small in-process cache in front of Redis absorbs the worst of it.

### Protect the database
- Limit concurrent loads (bulkhead) and shed excess requests with fast errors.
- Make Redis highly available (replica plus failover, persistence) so maintenance doesn't empty it.`,
    pitfalls: [
      'Treating the cache as optional when the database can’t handle traffic without it.',
      'Identical TTLs on keys loaded at the same time.',
      'Restarting the cache during peak traffic.',
    ],
    followUps: [
      ['Does @Cacheable(sync = true) help?', 'Yes, within one JVM: concurrent misses for the same key wait for one loader. It doesn’t coordinate across pods.'],
      ['What is the difference between cache-aside and read-through?', 'Cache-aside: the app checks the cache, loads from the DB on a miss and populates the cache. Read-through: the cache library calls the loader for you.'],
    ],
    why: 'Shows you think about failure modes of caches, not just their happy path, which is a recurring senior and system design theme.',
  },
  {
    id: 'inc-27',
    title: 'Disk Full Because of Logs',
    difficulty: 'Core',
    tags: ['App layer', 'Logging', 'Kubernetes pods'],
    scenario:
      'To debug an issue, someone set the log level to DEBUG in production and forgot to revert it. Two days later pods are evicted for ephemeral storage pressure, and the VM-based services fail with “No space left on device”.',
    question: 'How do you recover, and how should logging be set up so this can’t happen again?',
    points: [
      'Recover: set the level back to INFO, ideally at runtime via the /actuator/loggers endpoint, and clean up or rotate the files.',
      'In containers, log to stdout and let the platform ship and rotate logs; don’t write log files inside the container.',
      'If you must write files, use size- and time-based rotation with a cap on total size (logback’s SizeAndTimeBasedRollingPolicy, totalSizeCap).',
      'Prevent: temporary debug logging scoped to one logger with an expiry, alerts on disk and log volume, and ephemeral-storage limits on pods.',
    ],
    answer: `### Recover
- Change the level without a restart: \`POST /actuator/loggers/com.example\` with \`{"configuredLevel":"INFO"}\` (secure that endpoint).
- Free space: delete or compress old log files; restart pods that were evicted.

### Set logging up properly
- **Containers**: log to **stdout** in JSON; the node agent (Fluent Bit, Vector, the cloud agent) ships logs and the runtime rotates them.
- **Files on VMs**: rotation by size and time plus \`maxHistory\` and \`totalSizeCap\`.
- **Levels**: INFO by default; DEBUG only for one package and only for a while.
- **Volume**: don't log full request or response bodies; sample noisy logs.

### Prevent
- Alerts on disk usage and log ingestion volume (a sudden 20× jump is itself a signal).
- \`ephemeral-storage\` requests and limits on pods.
- Runtime debug changes that revert automatically, or are tracked in the incident checklist.`,
    pitfalls: [
      'Turning on DEBUG for the root logger in production.',
      'Writing log files inside containers with no rotation.',
      'Logging secrets or personal data while debugging.',
    ],
    followUps: [
      ['Why is excessive logging also a performance problem?', 'Formatting strings, synchronous appenders and I/O add latency and CPU, and log shipping costs money. Use parameterized logging and async appenders.'],
      ['How do you debug one customer’s problem without DEBUG for everyone?', 'Correlation IDs and targeted logging: enable DEBUG for one logger briefly, or use MDC-based filtering for a specific user or request.'],
    ],
    why: 'A simple, very common incident that tests operational basics: log levels, rotation and logging in containers.',
  },
];
