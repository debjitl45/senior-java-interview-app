import { defineSet } from '../author';

/** Beginner and intermediate multithreading questions that interviews actually open with. */
export const CONCURRENCY_EXTRA = defineSet('concurrency', [
  {
    id: 'conc-56',
    title: 'Concurrency vs Parallelism',
    difficulty: 'Core',
    tags: ['Concurrency', 'Basics'],
    scenario:
      'An interviewer opens the multithreading round: “Your laptop has 8 cores and your service runs 200 threads. Is that concurrency, parallelism, or both?”',
    question: 'What is the difference between concurrency and parallelism, and how does it show up in a Java service?',
    points: [
      'Concurrency is dealing with many tasks at once by interleaving them; parallelism is literally running several at the same instant on different cores.',
      '200 threads on 8 cores is concurrency: at most 8 run at any instant, and the OS switches between the rest.',
      'Most backend threads spend their time waiting on I/O (DB, HTTP), so concurrency gives throughput even without many cores.',
      'CPU-heavy work benefits from parallelism (parallel streams, ForkJoinPool) sized near the core count; more threads than cores just adds switching.',
    ],
    answer: `### Definitions
- **Concurrency**: structuring a program so several tasks make progress in overlapping time periods. Possible on one core (time-slicing).
- **Parallelism**: tasks execute at the same moment on multiple cores.

### In a Spring Boot service
- Tomcat runs up to 200 request threads. Each request mostly **waits** for the DB or another API.
- While one thread waits, a core runs another: that's concurrency, and it's why 200 threads on 8 cores works.

### When parallelism matters
- CPU-bound work: image resizing, report calculations, compression.
- Use a pool sized around the number of cores (\`Runtime.getRuntime().availableProcessors()\`).
- Extra threads for CPU-bound work only add context switches.

### Rule of thumb
- I/O-bound → many threads (or virtual threads).
- CPU-bound → about one thread per core.`,
    pitfalls: [
      'Using the two terms as synonyms.',
      'Assuming more threads always means more speed.',
      'Running CPU-heavy work on a huge pool sized for I/O.',
    ],
    followUps: [
      ['What is a context switch and why is it costly?', 'The OS saves one thread’s registers and state and loads another’s; it costs CPU time and pollutes caches, so thousands of busy threads waste cycles.'],
      ['Can you have parallelism without concurrency in your code?', 'Yes, for example a parallel stream over independent data: the library splits work across cores while your code stays sequential-looking.'],
    ],
    why: 'The classic opener of a multithreading round; a crisp answer sets the tone.',
  },
  {
    id: 'conc-57',
    title: 'Process vs Thread',
    difficulty: 'Core',
    tags: ['Concurrency', 'Basics', 'JVM'],
    scenario:
      'A junior developer asks why the team runs one JVM with many threads instead of starting a new process for every request, the way old CGI scripts did.',
    question: 'What is the difference between a process and a thread, and what do threads in one JVM share?',
    points: [
      'A process has its own memory space and OS resources; a thread is a unit of execution inside a process.',
      'Threads in one JVM share the heap (objects, static fields), but each has its own stack, program counter and local variables.',
      'Threads are cheaper to create and switch, and communicate through shared memory, which is fast but needs synchronization.',
      'Processes are isolated: a crash or memory corruption in one doesn’t take down others, at the cost of heavier communication (sockets, pipes).',
    ],
    answer: `### Process
- Own virtual address space, file handles, environment.
- Isolated from other processes; communicates through IPC (sockets, pipes, files).
- A JVM is one process.

### Thread
- Runs inside a process; many per process.
- **Shared**: heap objects, static fields, open files.
- **Private**: stack (method frames, local variables), program counter.

### Why one JVM with many threads
- Creating a thread is far cheaper than starting a JVM.
- Shared caches, connection pools and loaded classes.
- The price: shared mutable state needs synchronization, and one bad thread (an OutOfMemoryError, a \`System.exit\`) affects the whole process.

### Java specifics
- Platform threads map 1:1 to OS threads (~1 MB stack each by default).
- Virtual threads (Java 21) are scheduled by the JVM on a few carrier threads, so millions are possible.`,
    pitfalls: [
      'Saying threads share their stacks.',
      'Forgetting that local variables are thread-safe but the objects they point to may not be.',
      'Assuming a thread crash is isolated like a process crash.',
    ],
    followUps: [
      ['Are local variables thread-safe?', 'The variables themselves are, since each thread has its own stack; but if a local references a shared object, that object still needs protection.'],
      ['How much memory does a platform thread use?', 'Mostly its stack, reserved at about 1 MB by default (-Xss), plus OS bookkeeping; thousands of threads add up.'],
    ],
    why: 'A fundamentals question that checks you know what is shared, the root of every thread-safety issue.',
  },
  {
    id: 'conc-58',
    title: 'start() vs run()',
    difficulty: 'Core',
    tags: ['Concurrency', 'Threads', 'Basics'],
    scenario:
      'A code review finds new Thread(task).run() in a batch job. The author says it works fine, but the job takes as long as doing everything sequentially.',
    question: 'What is the difference between calling start() and run() on a Thread?',
    points: [
      'start() asks the JVM to create a new thread, which then calls run(); the caller continues immediately.',
      'Calling run() directly is a normal method call on the current thread: no new thread, no concurrency.',
      'start() can be called only once per Thread object; a second call throws IllegalThreadStateException.',
      'In modern code, submit tasks to an ExecutorService instead of creating threads by hand.',
    ],
    answer: `### start()
- Creates a new thread of execution; the JVM calls \`run()\` on it.
- Returns immediately, so the caller and the new thread run concurrently.
- Allowed once per \`Thread\` object.

### run()
- Just a method. Calling it directly runs the task **on the current thread**, synchronously.
- That's why the batch job was no faster.

### Example
\`\`\`java
Thread t = new Thread(() -> System.out.println(Thread.currentThread().getName()));
t.run();    // prints "main"
t.start();  // prints "Thread-0"
\`\`\`

### Better
- \`executor.submit(task)\` reuses pooled threads and gives you a \`Future\`.
- Java 21: \`Thread.ofVirtual().start(task)\` or \`Executors.newVirtualThreadPerTaskExecutor()\`.`,
    pitfalls: [
      'Calling run() and thinking work runs in the background.',
      'Calling start() twice on the same Thread.',
      'Creating raw threads per task instead of using a pool.',
    ],
    followUps: [
      ['What happens if run() throws an exception in a started thread?', 'The thread dies, and the uncaught exception handler (by default printing the stack trace) runs; the starting thread isn’t affected.'],
      ['Can you restart a finished thread?', 'No. Create a new Thread, or better, submit the task again to an executor.'],
    ],
    why: 'One of the most common warm-up questions; easy points if you’re precise.',
  },
  {
    id: 'conc-59',
    title: 'Why Use a Thread Pool?',
    difficulty: 'Core',
    tags: ['Concurrency', 'ExecutorService', 'Thread pools'],
    scenario:
      'A notification service starts a new Thread for every incoming event. During a sale, events spike to thousands per second and the service dies with “unable to create native thread”.',
    question: 'Why did creating a thread per event fail, and what does a thread pool give you?',
    points: [
      'Each platform thread is an OS thread with its own stack; creating thousands is slow and can exhaust memory or OS limits.',
      'A thread pool reuses a fixed set of threads and queues extra tasks, so load is bounded and creation cost is paid once.',
      'ExecutorService adds Futures for results, a clean shutdown, and rejection policies when the queue is full.',
      'Size the pool for the workload and use a bounded queue; for mostly-waiting tasks on Java 21, virtual threads are an alternative.',
    ],
    answer: `### What went wrong
- Thread per event: no upper limit. Each thread reserves stack memory and OS resources.
- At thousands per second: \`OutOfMemoryError: unable to create native thread\`, plus heavy context switching before that.

### What a pool gives you
- **Reuse**: threads are created once and run many tasks.
- **Bounded concurrency**: at most N tasks run at once; the rest wait in a queue.
- **Backpressure**: when the queue is full, a rejection policy decides (throw, run in caller, drop).
- **Lifecycle**: \`shutdown()\`, \`awaitTermination()\`, and Futures for results and errors.

### Example
\`\`\`java
ExecutorService pool = new ThreadPoolExecutor(
    16, 16, 0, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(1_000),
    new ThreadPoolExecutor.CallerRunsPolicy());   // slows the producer when full
pool.submit(() -> notifier.send(event));
\`\`\`

### Java 21
- \`Executors.newVirtualThreadPerTaskExecutor()\` makes a thread per task cheap for I/O-bound work; limit access to scarce resources with a Semaphore or connection pool.`,
    pitfalls: [
      'Unbounded queues that hide overload until memory runs out.',
      'Never shutting down pools, leaking threads.',
      'One shared pool for slow and fast tasks, so slow ones starve the rest.',
    ],
    followUps: [
      ['What does CallerRunsPolicy do?', 'When the pool and queue are full, the submitting thread runs the task itself, which naturally slows down the producer.'],
      ['How would you size a pool for I/O-bound work?', 'Roughly cores × (1 + wait time / compute time), then load-test; or use virtual threads with explicit limits on downstream resources.'],
    ],
    why: 'Thread pools are the default tool for concurrency in Java services; interviewers check you know why.',
  },
  {
    id: 'conc-60',
    title: 'Designing an Immutable Class',
    difficulty: 'Core',
    tags: ['Concurrency', 'Immutability', 'Design'],
    scenario:
      'A Money class with setters is shared between threads in a pricing engine, and amounts occasionally change mid-calculation. You’re asked to make it immutable.',
    question: 'How do you write an immutable class in Java, and why is it automatically thread-safe?',
    points: [
      'Make the class final (or the constructor private), all fields private final, and provide no setters.',
      'Defensively copy mutable inputs in the constructor and never expose mutable internals (return copies or unmodifiable views).',
      '“Changes” return a new object (withAmount, plus).',
      'Immutable objects can’t change after construction, so threads can share them freely without locks; Java records give most of this for free.',
    ],
    answer: `### The rules
1. \`final\` class, so subclasses can't add mutable state.
2. All fields \`private final\`.
3. No setters; methods that "modify" return a new instance.
4. Defensive copies of mutable inputs (lists, dates, arrays) in the constructor.
5. Don't leak mutable internals: return \`List.copyOf(items)\` or an unmodifiable view.
6. Don't let \`this\` escape from the constructor.

### Example
\`\`\`java
public final class Money {
    private final BigDecimal amount;
    private final Currency currency;

    public Money(BigDecimal amount, Currency currency) {
        this.amount = Objects.requireNonNull(amount);
        this.currency = Objects.requireNonNull(currency);
    }
    public Money plus(Money other) {
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("Currency mismatch");
        return new Money(amount.add(other.amount), currency);
    }
}
\`\`\`
Or simply: \`public record Money(BigDecimal amount, Currency currency) {}\` (records are shallowly immutable: copy any mutable components).

### Why it's thread-safe
- State never changes, so there are no races to protect against.
- \`final\` fields are guaranteed visible to other threads once the constructor finishes.`,
    pitfalls: [
      'Final fields that point to mutable lists exposed through getters.',
      'Forgetting defensive copies of arrays or dates passed in.',
      'Assuming records deep-copy their components.',
    ],
    followUps: [
      ['Is String immutable, and why does that matter?', 'Yes: it can be shared, cached in the string pool and used safely as a map key or across threads.'],
      ['What is the downside of immutability?', 'More object creation for frequent updates; usually cheap, but for hot loops a builder or a mutable local copy can help.'],
    ],
    why: 'Immutability is the simplest route to thread safety, and the question doubles as a design check.',
  },
  {
    id: 'conc-61',
    title: 'BlockingQueue: put/take vs offer/poll',
    difficulty: 'Core',
    tags: ['Concurrency', 'BlockingQueue', 'Producer-consumer'],
    scenario:
      'An import job reads lines from a file on one thread and processes them on four worker threads. You need the reader to slow down when workers fall behind instead of loading the whole file into memory.',
    question: 'How does a BlockingQueue solve this, and what is the difference between put/take and offer/poll?',
    points: [
      'A BlockingQueue is a thread-safe queue that coordinates producers and consumers without manual wait/notify.',
      'put() waits while the queue is full and take() waits while it’s empty; a bounded queue therefore gives natural backpressure.',
      'offer() and poll() don’t wait (or wait only up to a timeout), returning false or null instead, which is useful when you can’t block forever.',
      'Common types: ArrayBlockingQueue (bounded), LinkedBlockingQueue (optionally bounded; unbounded by default), SynchronousQueue (hand-off).',
    ],
    answer: `### The methods
| Action | Throws | Returns special value | Blocks | Times out |
|---|---|---|---|---|
| Insert | add | offer | put | offer(e, time, unit) |
| Remove | remove | poll | take | poll(time, unit) |

### The import job
\`\`\`java
BlockingQueue<String> queue = new ArrayBlockingQueue<>(1_000);

// reader
for (String line : lines) queue.put(line);    // waits when 1,000 lines are pending
for (int i = 0; i < 4; i++) queue.put(POISON);

// each worker
while (true) {
    String line = queue.take();               // waits when empty
    if (line == POISON) break;
    process(line);
}
\`\`\`

### Why bounded matters
- With an unbounded \`LinkedBlockingQueue\` the reader never waits, and a slow worker means the whole file ends up in memory.

### Stopping cleanly
- A "poison pill" per worker, or interrupt the workers (\`take()\` throws \`InterruptedException\`).`,
    pitfalls: [
      'new LinkedBlockingQueue<>() without a capacity, which is effectively unbounded.',
      'Using offer() and ignoring the false return, silently dropping work.',
      'Swallowing InterruptedException in worker loops.',
    ],
    followUps: [
      ['What is a SynchronousQueue?', 'A queue with no capacity: each put waits for a take. Executors.newCachedThreadPool uses it to hand tasks straight to threads.'],
      ['How do you stop workers blocked in take()?', 'Send a poison pill per worker or interrupt them; take() responds to interruption by throwing InterruptedException.'],
    ],
    why: 'Producer-consumer with a BlockingQueue is the go-to practical concurrency pattern.',
  },
  {
    id: 'conc-62',
    title: 'The Hidden Danger in Executors Factory Methods',
    difficulty: 'Solid',
    tags: ['Concurrency', 'ExecutorService', 'Production'],
    scenario:
      'A service uses Executors.newFixedThreadPool(10) for sending emails. When the email provider slows down, memory climbs for hours until the pod is OOMKilled. A heap dump shows millions of queued Runnables.',
    question: 'What is risky about the Executors factory methods, and what would you use instead?',
    points: [
      'newFixedThreadPool and newSingleThreadExecutor use an unbounded LinkedBlockingQueue, so tasks pile up in memory when workers are slow.',
      'newCachedThreadPool has no thread limit: a burst can create thousands of threads.',
      'Prefer a ThreadPoolExecutor with a bounded queue, a named ThreadFactory and an explicit rejection policy, so overload is visible.',
      'Add metrics (queue size, active threads, rejections) and timeouts on the slow calls inside tasks.',
    ],
    answer: `### What the factories hide
| Factory | Threads | Queue | Risk |
|---|---|---|---|
| newFixedThreadPool(n) | n | Unbounded LinkedBlockingQueue | Memory grows without limit |
| newSingleThreadExecutor() | 1 | Unbounded | Same, plus one slow task blocks all |
| newCachedThreadPool() | Unlimited | SynchronousQueue | Thread explosion |
| newScheduledThreadPool(n) | n | Unbounded delay queue | Pile-up of scheduled tasks |

### What happened
- Provider latency went from 100 ms to 10 s, so 10 threads processed 1 email/s while 100/s arrived.
- The unbounded queue held every pending task (and its email body) until the heap was full.

### Safer setup
\`\`\`java
ThreadPoolExecutor emailPool = new ThreadPoolExecutor(
    10, 10, 0, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(500),
    Thread.ofPlatform().name("email-", 0).factory(),
    new ThreadPoolExecutor.CallerRunsPolicy());
\`\`\`
- Bounded queue → overload becomes visible (rejections or caller slowdown).
- Named threads make thread dumps readable.
- Timeouts on the HTTP client so one slow call can't hold a thread forever.
- In Spring, \`ThreadPoolTaskExecutor\` with \`queueCapacity\` set, and Micrometer \`ExecutorServiceMetrics\`.`,
    pitfalls: [
      'Using factory methods in production without checking the queue type.',
      'Unnamed threads (pool-3-thread-7) that make incidents hard to debug.',
      'Rejection policy left at AbortPolicy with no handling, so callers see random exceptions.',
    ],
    followUps: [
      ['What does Spring’s ThreadPoolTaskExecutor default to?', 'Core size 1, unbounded queue capacity and unlimited max size; with an unbounded queue it never grows past the core size, so always configure it.'],
      ['Why is a durable queue often better than an in-memory one for emails?', 'An in-memory queue loses tasks on restart; Kafka, SQS or an outbox table survive crashes and allow retries.'],
    ],
    why: 'A real-world production trap; the question checks that you read what the convenient API actually does.',
  },
  {
    id: 'conc-63',
    title: 'Calling Three Services in Parallel With CompletableFuture',
    difficulty: 'Solid',
    tags: ['Concurrency', 'CompletableFuture', 'Async'],
    scenario:
      'A product page calls price, stock and reviews services one after another: 300 ms + 200 ms + 400 ms = 900 ms. They’re independent, so you want the page in about 400 ms.',
    question: 'How do you run the three calls in parallel with CompletableFuture, combine the results, and handle failures and timeouts?',
    points: [
      'Start each call with supplyAsync on a dedicated executor, so they run at the same time.',
      'Combine with thenCombine for two results, or allOf(...) then join() each for several.',
      'Add per-call timeouts (orTimeout or completeOnTimeout with a fallback) and exceptionally or handle for degraded results.',
      'Don’t use the common ForkJoinPool for blocking I/O; give the calls their own pool sized for waiting.',
    ],
    answer: `### Run in parallel
\`\`\`java
CompletableFuture<Price> price = CompletableFuture
    .supplyAsync(() -> priceClient.get(id), ioPool)
    .orTimeout(500, TimeUnit.MILLISECONDS);

CompletableFuture<Stock> stock = CompletableFuture
    .supplyAsync(() -> stockClient.get(id), ioPool)
    .completeOnTimeout(Stock.UNKNOWN, 300, TimeUnit.MILLISECONDS);

CompletableFuture<List<Review>> reviews = CompletableFuture
    .supplyAsync(() -> reviewClient.get(id), ioPool)
    .exceptionally(ex -> List.of());              // reviews are optional

ProductPage page = CompletableFuture.allOf(price, stock, reviews)
    .thenApply(v -> new ProductPage(price.join(), stock.join(), reviews.join()))
    .join();
\`\`\`
Total time ≈ the slowest call (400 ms), not the sum.

### Decide per dependency
- **Required** (price): fail the page, or show an error.
- **Optional** (reviews): fall back to empty.
- **Degradable** (stock): show "check availability".

### Pitfalls
- \`supplyAsync\` without an executor uses the common ForkJoinPool, which is small and shared; blocking calls starve it.
- \`orTimeout\` doesn't cancel the underlying HTTP call, so set client timeouts too.
- With Java 21, the same fan-out is simple with virtual threads (\`newVirtualThreadPerTaskExecutor\`).`,
    pitfalls: [
      'Calling join() on the first future before starting the others, which makes it sequential again.',
      'Blocking I/O on the common pool.',
      'No timeouts, so the slowest dependency decides your latency.',
    ],
    followUps: [
      ['What is the difference between thenApply and thenCompose?', 'thenApply maps a result to a value; thenCompose maps it to another CompletableFuture and flattens it, for dependent async calls.'],
      ['allOf vs anyOf?', 'allOf completes when all complete (results fetched separately); anyOf completes with the first result, useful for hedged requests to replicas.'],
    ],
    why: 'Fan-out to several services is daily work in microservices; this checks practical CompletableFuture use.',
  },
  {
    id: 'conc-64',
    title: 'Threads in a Spring Boot Web Server',
    difficulty: 'Solid',
    tags: ['Concurrency', 'Spring Boot', 'Tomcat', 'Production'],
    scenario:
      'Under load, a Spring Boot API stops responding even though CPU is at 15%. A thread dump shows all 200 http-nio-8080-exec threads waiting on a slow payment API.',
    question: 'How does Spring Boot handle concurrent requests, and why did the service hang at low CPU?',
    points: [
      'Embedded Tomcat uses a pool of request threads (server.tomcat.threads.max, default 200); each request holds one thread until the response is written.',
      'When all 200 wait on a slow dependency, new requests queue (accept-count) and then time out: the service hangs with idle CPU.',
      'Fix the cause first: timeouts on outbound calls, a circuit breaker, and a bulkhead so one dependency can’t take every thread.',
      'Controllers and services are singletons shared by all request threads, so they must be stateless; virtual threads (spring.threads.virtual.enabled) remove the thread cap but not the slow dependency.',
    ],
    answer: `### The threading model
- Tomcat: acceptor → poller → worker pool \`http-nio-8080-exec-*\`.
- \`server.tomcat.threads.max=200\`, \`server.tomcat.accept-count=100\` (queue when all busy), \`max-connections=8192\`.
- One request = one worker thread for its whole duration (Spring MVC).

### Why it hung
- Payment API slowed to 30 s; with no timeout every request thread ended up waiting there.
- CPU is low because threads are blocked, not working.
- Health checks also wait for a thread, so Kubernetes may restart the pod, making it worse.

### Fixes
1. Timeouts on the payment client (connect ~1 s, read ~2 s).
2. Circuit breaker (Resilience4j) to fail fast while payments are down.
3. Bulkhead: limit concurrent payment calls (e.g. 30) so other endpoints keep working.
4. Consider \`spring.threads.virtual.enabled=true\` (Boot 3.2+, Java 21): no 200-thread cap, but the slow dependency still needs limits.

### Thread safety reminder
- Beans are singletons: no request data in fields; use method parameters or request-scoped beans.`,
    pitfalls: [
      'Raising max threads to 2,000 instead of adding timeouts.',
      'Storing per-request state in singleton fields.',
      'Health endpoints sharing the exhausted pool.',
    ],
    followUps: [
      ['How do you confirm thread exhaustion?', 'Thread dumps (jstack or /actuator/threaddump) showing exec threads in the same frame, and the tomcat.threads.busy metric at its maximum.'],
      ['How does WebFlux differ?', 'It uses a few event-loop threads and non-blocking I/O; a blocking call there is even worse, freezing the event loop.'],
    ],
    why: 'Connects concurrency theory to the server every Java developer runs; a very common production discussion.',
  },
  {
    id: 'conc-65',
    title: 'SimpleDateFormat and Other Classes That Are Not Thread-Safe',
    difficulty: 'Solid',
    tags: ['Concurrency', 'Thread safety', 'java.time'],
    scenario:
      'A shared static SimpleDateFormat in a reporting service produces occasional nonsense dates like 0002-11-30 and rare NumberFormatExceptions, but only under load.',
    question: 'Why does a shared SimpleDateFormat break under concurrency, and how do you fix it?',
    points: [
      'SimpleDateFormat keeps intermediate parsing state in instance fields (an internal Calendar), so concurrent calls corrupt each other’s results.',
      'Bugs appear only under concurrent load, which makes them intermittent and hard to reproduce.',
      'Best fix: java.time’s DateTimeFormatter, which is immutable and thread-safe, so a static constant is fine.',
      'Other common non-thread-safe classes: HashMap, ArrayList, StringBuilder, java.util.Random under contention (slow, not broken) and JDBC Connections.',
    ],
    answer: `### Why it breaks
- \`SimpleDateFormat\` extends \`DateFormat\`, which holds a mutable \`Calendar\` field.
- \`parse\` and \`format\` set fields on that calendar step by step; two threads interleave and read each other's half-written values.
- Result: wrong dates, or exceptions from inconsistent state.

### Fixes
1. **Use java.time** (best):
\`\`\`java
private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd");
LocalDate d = LocalDate.parse(text, FMT);   // safe from any thread
\`\`\`
2. A new \`SimpleDateFormat\` per call (fine, slightly wasteful).
3. \`ThreadLocal<SimpleDateFormat>\` for legacy code (watch thread-pool leaks).
4. Synchronizing (serialises all formatting: slow).

### Similar traps
| Class | Issue | Thread-safe alternative |
|---|---|---|
| HashMap | Lost updates, corruption | ConcurrentHashMap |
| ArrayList | Lost writes, exceptions | CopyOnWriteArrayList or synchronization |
| StringBuilder | Corrupted content | Use locally only |
| Random | Contention | ThreadLocalRandom |`,
    pitfalls: [
      'Static shared formatters in legacy code.',
      'Assuming a bug that only appears under load is a data issue.',
      'Fixing with synchronized and creating a bottleneck.',
    ],
    followUps: [
      ['How would you find which shared objects are not thread-safe?', 'Check the Javadoc (“not synchronized”), look for mutable instance fields in shared singletons, and use stress tests or tools like jcstress for critical code.'],
      ['Why is DateTimeFormatter safe?', 'It’s immutable: all configuration is final and parsing state lives in local objects per call.'],
    ],
    why: 'A real bug pattern that shows you can spot hidden shared mutable state.',
  },
  {
    id: 'conc-66',
    title: 'What Not to Lock On',
    difficulty: 'Solid',
    tags: ['Concurrency', 'synchronized', 'Locks'],
    scenario:
      'A code review finds synchronized (this), synchronized on a String literal, and synchronized on an Integer counter in different classes. One service occasionally freezes for no clear reason.',
    question: 'Which objects are bad lock choices, and what should you lock on instead?',
    points: [
      'String literals and boxed values (Integer, Boolean) are shared or cached across the JVM, so unrelated code can end up locking the same object.',
      'Locking on a field you reassign (count = count + 1 on an Integer) means threads lock different objects, so there is no mutual exclusion.',
      'synchronized(this) or synchronized methods expose your lock: any outside code holding your object can block you.',
      'Prefer a private final Object lock (or a ReentrantLock) that nothing else can reach.',
    ],
    answer: `### Bad choices
| Lock object | Problem |
|---|---|
| \`"LOCK"\` string literal | Interned: every class using the same literal shares the lock |
| \`Integer\` / \`Boolean\` | Small values are cached; reassignment changes the object |
| A field you reassign | Each thread may lock a different object |
| \`this\` / synchronized methods | Callers can lock your object and block you |
| \`getClass()\` | Subclasses lock a different Class object |

### The freeze
- Two unrelated classes both did \`synchronized ("LOCK")\`. One held it during a slow call, freezing the other.

### Good pattern
\`\`\`java
private final Object lock = new Object();
private int count;

void increment() {
    synchronized (lock) { count++; }
}
\`\`\`
- \`private\`: nobody else can lock it.
- \`final\`: never reassigned.

### Alternatives
- \`ReentrantLock\` for tryLock, timeouts and fairness.
- \`AtomicInteger\` or \`LongAdder\` for counters: no lock needed.`,
    pitfalls: [
      'Locking on boxed counters that get reassigned.',
      'Locking on strings, especially values from user input.',
      'Long work inside a lock, multiplying the impact of any sharing.',
    ],
    followUps: [
      ['Is synchronized on a static method different?', 'It locks the Class object, which is shared by all instances and visible to any code that references the class.'],
      ['How would you lock per user id?', 'Use a striped lock (Guava Striped), or ConcurrentHashMap.compute per key, rather than locking interned strings.'],
    ],
    why: 'A focused code-review question; it reveals whether you know what a monitor really is.',
  },
  {
    id: 'conc-67',
    title: 'Write a Thread-Safe Bank Transfer',
    difficulty: 'Solid',
    tags: ['Concurrency', 'Deadlock', 'Coding', 'Locks'],
    scenario:
      'Live coding: implement transfer(from, to, amount) between in-memory accounts so that many threads can transfer at once, money is never lost or created, and the code can’t deadlock.',
    question: 'How do you implement a concurrent transfer safely, and how do you avoid deadlock?',
    points: [
      'Both balances must change atomically: hold both accounts’ locks during the check and the update.',
      'Locking from then to can deadlock when A→B and B→A run at the same time; always lock in a global order, such as by account id.',
      'Check the balance inside the locks, not before, to avoid races.',
      'Alternatives: tryLock with timeout and retry, or in real systems, a database transaction with row locks.',
    ],
    answer: `### The deadlock trap
- Thread 1: lock A, then wants B. Thread 2: lock B, then wants A. Both wait forever.

### Fix: lock ordering
- Always lock the account with the smaller id first. Every thread then takes locks in the same order, so a cycle is impossible.

### Correctness
- The balance check and both updates happen while holding both locks.
- Transfers between unrelated accounts run in parallel; only those sharing an account wait.

### Testing
- Many threads doing random transfers; afterwards the total of all balances must equal the starting total.

### In production
- Balances live in a database: \`SELECT ... FOR UPDATE\` both rows in id order inside one transaction, or a single conditional update, and an idempotency key so retries don't double-transfer.`,
    code: `final class Account {
    final long id;
    private final ReentrantLock lock = new ReentrantLock();
    private long balance;

    Account(long id, long balance) { this.id = id; this.balance = balance; }

    static void transfer(Account from, Account to, long amount) {
        if (from == to) throw new IllegalArgumentException("Same account");
        Account first = from.id < to.id ? from : to;
        Account second = first == from ? to : from;

        first.lock.lock();
        try {
            second.lock.lock();
            try {
                if (from.balance < amount) throw new IllegalStateException("Insufficient funds");
                from.balance -= amount;
                to.balance += amount;
            } finally {
                second.lock.unlock();
            }
        } finally {
            first.lock.unlock();
        }
    }
}`,
    pitfalls: [
      'Locking in parameter order, which deadlocks under opposite transfers.',
      'Checking the balance before acquiring locks.',
      'One global lock: correct, but serialises every transfer.',
    ],
    followUps: [
      ['How would tryLock help?', 'Try both locks with a timeout; if the second fails, release the first, back off randomly and retry, avoiding deadlock without global ordering.'],
      ['How do you detect a deadlock in production?', 'A thread dump (jstack, or /actuator/threaddump) reports “Found one Java-level deadlock” with the threads and locks involved.'],
    ],
    why: 'A favourite live-coding exercise that combines atomicity, lock ordering and testing.',
  },
]);
