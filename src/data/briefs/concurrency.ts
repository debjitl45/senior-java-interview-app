import type { BriefMap } from './types';

export const CONCURRENCY_BRIEFS: BriefMap = {
  'conc-1': {
    points: [
      'Caches work in 64-byte lines kept coherent by MESI: a write by one core invalidates that line in every other core.',
      'False sharing: two hot variables written by different threads sit on the same line, so cores keep invalidating each other.',
      'It looks like contention without any shared data — throughput collapses as you add threads.',
      '@Contended (with -XX:-RestrictContended outside the JDK) pads the field onto its own line; the old trick was manual padding fields.',
    ],
    followUps: [
      'A write to a volatile happens-before every later read of that same variable, so everything written before the write is visible after the read.',
      'StoreStore keeps earlier stores ahead of later stores; LoadLoad keeps earlier loads ahead of later loads.',
    ],
  },
  'conc-2': {
    points: [
      'Virtual threads run on a small pool of carrier (platform) threads; on blocking I/O they unmount and their stack moves to the heap.',
      'Pinning: the virtual thread can’t unmount, so it blocks its carrier.',
      'Causes: blocking inside synchronized (before JDK 24) and native or foreign calls.',
      'Fix with ReentrantLock in hot paths or JDK 24+, and detect with -Djdk.tracePinnedThreads or JFR’s VirtualThreadPinned event.',
    ],
    followUps: [
      'They work, but with millions of threads each holding a copy, memory explodes and nothing gets reused — don’t cache expensive objects in them.',
      'ScopedValue binds an immutable value for a bounded scope, is inherited cheaply by child tasks and can’t leak — a better fit than ThreadLocal.',
    ],
  },
  'conc-3': {
    points: [
      'CAS is one atomic CPU instruction (lock cmpxchg on x86): write the new value only if memory still holds the expected one.',
      'ABA: a thread reads A, others change it to B and back to A, and the stale CAS still succeeds.',
      'In a lock-free stack, a popped and reused node lets the CAS install a broken next pointer.',
      'Prevent it with AtomicStampedReference (value plus version) or by never reusing nodes — Java’s GC makes that easy.',
    ],
    followUps: [
      'Each update allocates a new pair object, and the CAS compares two fields — more allocation and somewhat slower than AtomicReference.',
      'VarHandle is a supported, type-checked API with precise memory modes (plain, opaque, acquire/release, volatile) without sun.misc.Unsafe.',
    ],
  },
  'conc-4': {
    points: [
      'ReentrantReadWriteLock makes readers update shared lock state, so the cache line bounces between cores.',
      'Writers can starve under constant read traffic in non-fair mode.',
      'StampedLock adds an optimistic read: take a stamp, read the fields, then validate — no writes to shared state.',
      'Pattern: tryOptimisticRead, copy fields to locals, validate(stamp); if it fails, fall back to readLock. It isn’t reentrant.',
    ],
    followUps: [
      'readLock() ignores interrupts and keeps waiting; use readLockInterruptibly() if you need it.',
      'Call tryConvertToWriteLock(stamp); if it returns 0, release the read lock and take writeLock() explicitly.',
    ],
  },
  'conc-5': {
    points: [
      'volatile gives visibility, not atomicity — count++ is read, add, write, so two threads can overwrite each other.',
      'Fix: AtomicInteger.incrementAndGet(), which uses a CAS loop.',
      'Under heavy contention LongAdder is faster: it spreads updates over cells and sums them on read.',
      'LongAdder’s sum isn’t an atomic snapshot — fine for metrics, not for sequence numbers.',
    ],
    followUps: [
      'Read the value, compute the new one, then CAS; if another thread changed it in between, the CAS fails and you retry.',
      'When an invariant spans several variables or you need a multi-step critical section — atomics only cover one variable.',
    ],
  },
  'conc-6': {
    points: [
      'Happens-before is the JMM rule saying when one action’s writes are guaranteed visible to another.',
      'Key rules: program order, unlock before a later lock of the same monitor, volatile write before a later read, Thread.start and join.',
      'It’s transitive, so it chains through threads.',
      'Without it the JIT and CPU may reorder or cache values, so other threads see stale data.',
    ],
    followUps: [
      'Check without the lock, lock, check again, create. The field must be volatile, or another thread can see a non-null reference to a half-built object.',
      'Fences stop the CPU and compiler reordering memory operations; the JVM inserts them to implement happens-before (for volatiles, locks and finals).',
    ],
  },
  'conc-7': {
    points: [
      'With raw executors, subtasks can outlive the caller, failures don’t cancel siblings, and thread dumps lose the relationships.',
      'StructuredTaskScope treats related subtasks as one unit with a single entry and exit point.',
      'Failure policies: fail-fast (ShutdownOnFailure) or first success (ShutdownOnSuccess); the others are cancelled automatically.',
      'Tasks can’t leak past the scope, and thread dumps show the parent–child structure. It’s a preview API.',
    ],
    followUps: [
      'Subtasks forked in a scope inherit the parent’s ScopedValue bindings automatically, with no copying.',
      'Yes — a subtask can open its own scope, giving a tree of tasks whose lifetimes nest.',
    ],
  },
  'conc-8': {
    points: [
      'Without volatile the JIT may hoist the field read out of the loop, so it never sees the update.',
      'volatile guarantees visibility and ordering for that variable; reads and writes of it are atomic, even for long and double.',
      'It doesn’t make compound actions like ++ or check-then-act atomic.',
      'Happens-before: a volatile write happens-before every later read of it, so earlier writes become visible too.',
    ],
    followUps: [
      'AtomicInteger gives exact, consistent reads and CAS operations; LongAdder is faster for heavy writes but its sum isn’t an atomic snapshot.',
      'Final fields set in the constructor are visible to any thread once construction finishes — unless this escapes during construction.',
      'The instance field must be volatile so the reference is published only after the object is fully built.',
    ],
  },
  'conc-9': {
    points: [
      'Executors factory methods hide something unbounded — newFixedThreadPool’s queue, newCachedThreadPool’s thread count.',
      'ThreadPoolExecutor order: core threads, then queue, then extra threads up to max, then reject — with an unbounded queue, max never matters.',
      'Use a bounded queue and an explicit rejection policy; always name your threads.',
      'Size CPU-bound pools near the core count; I/O pools ≈ cores × (1 + wait/compute). With virtual threads, limit with semaphores instead.',
    ],
    followUps: [
      'New threads above core are created only when the queue rejects an offer — an unbounded queue never does.',
      'When the caller is a latency-sensitive or event-loop thread: running the task there blocks it and can stall the whole system.',
      'Set it to what the downstream can take — connection pool size or the provider’s concurrency limit — then tune from latency under load.',
    ],
  },
  'conc-10': {
    points: [
      'Deadlock needs all four Coffman conditions: mutual exclusion, hold and wait, no preemption, circular wait. Break any one.',
      'Thread dumps (jstack) explicitly report “Found one Java-level deadlock” with the lock cycle.',
      'Best fixes: a global lock order, never calling out while holding a lock, tryLock with a timeout.',
      'Livelock: threads keep reacting to each other without progress — fix with randomised back-off.',
    ],
    followUps: [
      'Use a tie-breaker: another unique key, System.identityHashCode, or a global tie lock when even those collide.',
      'Calling alien code without holding locks; with no lock held during the call there’s nothing to form a cycle with.',
      'Poll ThreadMXBean.findDeadlockedThreads() on a schedule, alert and dump stacks when it returns threads.',
    ],
  },
  'conc-11': {
    points: [
      'Virtual threads make blocking cheap: on I/O they unmount from the carrier and their stack moves to the heap.',
      'So simple blocking code can handle thousands of concurrent calls with no callback chains.',
      'Watch for pinning (synchronized before JDK 24, native calls) and remember downstream limits — connection pools, rate limits.',
      'Versus reactive: similar scalability and easier debugging, but no built-in back-pressure — add semaphores.',
    ],
    followUps: [
      'On unmount the frames are copied into a heap object, and lazily copied back on remount — cost scales with stack depth.',
      'They’re cheap to create and meant to be one per task; pooling adds no value and breaks ThreadLocal assumptions.',
      'JFR VirtualThreadPinned events, carrier pool saturation and latency rising while CPU stays low.',
    ],
  },
  'conc-12': {
    points: [
      'CAS updates a value only if it still holds the expected one; lock-free code retries in a loop.',
      'ABA: the value changes A → B → A and a stale CAS succeeds — dangerous when nodes get reused.',
      'Fixes: version stamps (AtomicStampedReference), never reusing nodes, or hazard pointers and epochs outside GC.',
      'Lock-free means some thread always makes progress; wait-free means every thread finishes in bounded steps. Use lock-free only if profiling demands it.',
    ],
    followUps: [
      'It spreads increments across padded cells, so threads stop fighting over one cache line, and sums the cells on read.',
      'Each thread publishes the pointers it’s using; memory is freed only when no hazard pointer refers to it.',
      'weakCompareAndSet can fail spuriously but can be cheaper in retry loops on some CPUs; the strong version fails only if the value differs.',
    ],
  },
  'conc-13': {
    points: [
      'CountDownLatch: a one-shot gate — wait until N events happen; it can’t be reset.',
      'CyclicBarrier: a reusable meeting point for a fixed number of threads, with an optional barrier action; if one fails, all break.',
      'Semaphore: limits concurrent access to a resource; it isn’t reentrant.',
      'Phaser handles a changing number of parties and phases; always use timed waits.',
    ],
    followUps: [
      'Parties can register and deregister dynamically, across many phases, and phasers can be tiered for scale.',
      'Permits aren’t owned by threads, so a nested acquire by the same thread can deadlock when permits run out.',
      'When the work is already CompletableFutures and you want to compose the result instead of blocking a thread.',
    ],
  },
  'conc-14': {
    points: [
      'Publishing an object via a plain field gives other threads no guarantee they’ll see its fields fully written.',
      'Final fields are visible once the constructor finishes — if this didn’t escape during construction.',
      'It failed because this escaped (listener registration) or a field wasn’t final; ARM reorders more than x86.',
      'Safe publication: static initialiser, volatile or atomic reference, a lock, or a final field of a properly built object.',
    ],
    followUps: [
      'A conceptual barrier at the end of the constructor: final-field writes can’t be reordered past the reference becoming visible.',
      'The volatile write of the instance publishes it only after construction, and the volatile read guarantees seeing the finished object.',
      'Class initialisation runs under the JVM’s init lock, and every thread sees its results — happens-before for free.',
    ],
  },
  'conc-15': {
    points: [
      'synchronized and ReentrantLock are exclusive, so readers block each other.',
      'ReentrantLock adds tryLock, timeouts, interruptible locking, fairness and conditions; it’s built on AQS.',
      'ReentrantReadWriteLock allows shared reads but can starve writers and doesn’t allow upgrading.',
      'StampedLock’s optimistic read takes no lock at all — ideal for small, read-mostly state you can re-validate.',
    ],
    followUps: [
      'An int state changed with CAS, plus a FIFO queue of waiting threads that are parked and unparked.',
      'Acquiring a read lock still writes the shared reader count, so the line bounces between cores.',
      'For read-mostly data: readers grab the current immutable snapshot with no locking; writers build a new one and swap it.',
    ],
  },
  'conc-16': {
    points: [
      'Work comes as Runnable (no result), Callable<V> (returns a value, may throw), or a Thread subclass.',
      'Calling run() just executes on the current thread; start() creates a new one.',
      'Modern code submits tasks to an ExecutorService rather than managing threads directly.',
      'Pick Callable when you need a result or checked exceptions; prefer composition over extending Thread.',
    ],
    followUps: [
      'It’s captured in the Future; get() rethrows it wrapped in an ExecutionException.',
      'Runnable.run() has no throws clause, so checked exceptions must be caught or wrapped.',
      'Threads become cheap — you can start one virtual thread per task, but you still pass the same Runnable work.',
    ],
  },
  'conc-17': {
    points: [
      'States: NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED.',
      'BLOCKED: waiting to enter a monitor. WAITING / TIMED_WAITING: wait(), join() or park(), with or without a timeout.',
      'RUNNABLE in a dump includes threads blocked in native I/O.',
      'Many BLOCKED threads on one lock mean contention; many WAITING on a pool queue usually means idle workers.',
    ],
    followUps: [
      'Look for “waiting to lock <0x…>” and search for the thread that shows “locked <0x…>” with the same address.',
      'No — a thread can be started only once; you create a new thread.',
    ],
  },
  'conc-18': {
    points: [
      'Instance methods lock this; static methods lock the Class object; blocks lock whatever object you name.',
      'Lost updates usually mean different threads lock different monitors — for example a new object each time.',
      'synchronized gives mutual exclusion and visibility (happens-before on unlock and lock).',
      'It’s reentrant; lock on a private final object and keep blocks small.',
    ],
    followUps: [
      'Literals are interned and shared JVM-wide, so unrelated code can lock the same object and deadlock or contend with you.',
      'The monitor is released automatically when the exception leaves the block.',
    ],
  },
  'conc-19': {
    points: [
      'count++ is three steps — read, add, write — so threads interleave and overwrite each other.',
      'Fix 1: synchronized — simple and exclusive.',
      'Fix 2: AtomicInteger.incrementAndGet() — lock-free CAS. Fix 3: LongAdder — best for heavily contended counters.',
      'Better still, avoid sharing; the same race appears in any check-then-act or read-modify-write.',
    ],
    followUps: [
      'It spreads updates over several cells instead of one hot variable, so CAS retries drop.',
      '“if (!map.containsKey(k)) map.put(k, v)” — two threads can both see the key missing; use putIfAbsent or computeIfAbsent.',
    ],
  },
  'conc-20': {
    points: [
      'wait() releases the monitor and waits for notify; sleep() keeps any locks; join() waits for a thread to finish.',
      'wait() throws IllegalMonitorStateException unless you hold that object’s monitor.',
      'Always wait in a loop that re-checks the condition — spurious wakeups and competing waiters happen.',
      'Prefer notifyAll, or better, higher-level tools like BlockingQueue or Condition.',
    ],
    followUps: [
      'A thread can wake without any notify; allowing it keeps the implementation simpler and faster on some platforms.',
      'You can have several Conditions per lock (e.g. notFull and notEmpty), so you wake only the right waiters, plus timed and interruptible waits.',
    ],
  },
  'conc-21': {
    points: [
      'The JVM exits when all non-daemon threads finish, or on System.exit or a signal.',
      'A hang means a stray non-daemon thread (for example a pool you never shut down) keeps it alive.',
      'Daemon threads are killed abruptly at exit — work they were doing, like audit writes, can be lost.',
      'Mark background helpers daemon, shut down executors properly, and flush critical work before exit.',
    ],
    followUps: [
      'Registered hooks run concurrently on normal exit or SIGTERM; they don’t run on SIGKILL, OOM-kill or Runtime.halt.',
      'They’re cheap helpers for application tasks, so they must not keep the JVM alive on their own.',
    ],
  },
  'conc-22': {
    points: [
      'shutdown() stops new tasks and lets queued ones finish; shutdownNow() interrupts workers and returns tasks that never started.',
      'awaitTermination(timeout) waits for the pool to finish.',
      'Graceful pattern: shutdown, await, then shutdownNow, await again, and log anything left.',
      'Make tasks respond to interruption and keep side effects idempotent.',
    ],
    followUps: [
      'setWaitForTasksToCompleteOnShutdown(true) and setAwaitTerminationSeconds(…); Spring calls them when the context closes.',
      'Persist or requeue them (or log them) so the work isn’t silently lost.',
    ],
  },
  'conc-23': {
    points: [
      'Interruption is a request, not a kill: it sets a flag and wakes blocking calls with InterruptedException.',
      'Handle it by propagating the exception, or restoring the flag with Thread.currentThread().interrupt().',
      'Never swallow it — whoever owns the thread needs to know.',
      'Some blocking (classic socket I/O, synchronized) ignores interruption; Thread.interrupted() clears the flag.',
    ],
    followUps: [
      'cancel(true) interrupts the thread running the task; the task still has to respond to the interrupt.',
      'It stopped threads anywhere, releasing locks mid-update and leaving objects corrupt; it was unsafe by design.',
    ],
  },
  'conc-24': {
    points: [
      'Future only lets you block on get(), poll or cancel — no callbacks, no composition, awkward errors.',
      'CompletableFuture adds chaining (thenApply, thenCompose), combining (thenCombine, allOf) and error handling.',
      'Calling get() in a loop serialises the calls — start them all, then join, so latency is the slowest call, not the sum.',
      'Always pass your own executor for blocking work.',
    ],
    followUps: [
      'thenApply maps the result synchronously; thenCompose flattens a function that returns another CompletableFuture.',
      'You could write plain blocking calls on one virtual thread each and join them — same parallelism, simpler code.',
    ],
  },
  'conc-25': {
    points: [
      'Order: use core threads, then queue the task, then grow to max threads, then reject.',
      'With an unbounded queue the queue never fills, so the pool never grows past core.',
      'Rejection policies: Abort (throw), CallerRuns, Discard, DiscardOldest.',
      'Sane setup: a bounded queue sized for acceptable latency, a clear max, named threads.',
    ],
    followUps: [
      'When tasks should go straight to a thread without queueing (like a cached pool), usually with a bounded max.',
      'Core threads also time out when idle, so an idle pool can shrink to zero.',
    ],
  },
  'conc-26': {
    points: [
      'ThreadLocal holds per-thread context such as request IDs or non-thread-safe helpers.',
      'Bug 1: pooled threads keep the value, so one customer’s data bleeds into the next request — always remove() in finally.',
      'Bug 2: async work on other threads doesn’t see the value — propagate it explicitly.',
      'InheritableThreadLocal copies only at thread creation; ScopedValue is the modern alternative.',
    ],
    followUps: [
      'ScopedValue is immutable, bound for a limited scope, inherited cheaply by child tasks, and can’t leak.',
      'Every virtual thread gets its own copy, so millions of threads mean millions of copies and no reuse.',
    ],
  },
  'conc-27': {
    points: [
      'Each call on a thread-safe collection is atomic, but a sequence of calls isn’t.',
      'Check-then-act like “if (!containsKey) put” races.',
      'Use the atomic methods: putIfAbsent, computeIfAbsent, compute, merge, replace.',
      'Keep those functions short and side-effect free; when state spans several objects, use a lock or an immutable snapshot.',
    ],
    followUps: [
      'Nothing is stored and the call returns null.',
      'Guard both with one lock, or keep them in one immutable object swapped atomically.',
    ],
  },
  'conc-28': {
    points: [
      'Use one monitor guarding the buffer: put waits while full, take waits while empty.',
      'Wait in a while loop, because of spurious wakeups and competing threads.',
      'Use notifyAll — producers and consumers share the wait set, so notify could wake the wrong side.',
      'In production use ArrayBlockingQueue or LinkedBlockingQueue instead.',
    ],
    followUps: [
      'One ReentrantLock with notFull and notEmpty conditions: put awaits notFull and signals notEmpty; take does the reverse.',
      'Use a timed awaitNanos (or wait with a timeout) in the loop, and return empty or throw when time runs out.',
    ],
  },
  'conc-29': {
    points: [
      'If a periodic task throws, it’s silently cancelled and never runs again.',
      'Wrap the body in try/catch and log so one failure doesn’t kill the schedule.',
      'scheduleAtFixedRate keeps a cadence from the start time (runs never overlap — late ones bunch up); scheduleWithFixedDelay waits after each run.',
      'Other traps: a single scheduler thread, and long tasks delaying everything else.',
    ],
    followUps: [
      'Its error handler logs the exception and the task keeps running on schedule.',
      'Record a heartbeat or last-run timestamp metric and alert when it goes stale.',
    ],
  },
  'conc-30': {
    points: [
      'One ReentrantLock can have several Conditions — separate wait sets, such as notFull and notEmpty.',
      'signal() then wakes only threads waiting for that state.',
      'Rules: hold the lock, await in a loop, unlock in finally.',
      'Extras over wait/notify: timed and uninterruptible waits and several queues per lock.',
    ],
    followUps: [
      'When several waiters may be able to proceed, or when one waiting condition covers different predicates.',
      'One lock with two conditions keeps it simple, and signalling only the right side avoids pointless wakeups.',
    ],
  },
  'conc-31': {
    points: [
      'execute(): an exception goes to the thread’s uncaught exception handler and the worker dies.',
      'submit(): the exception is stored in the Future and lost if nobody calls get().',
      'Make failures visible: call get(), wrap tasks with try/catch and logging, or override afterExecute.',
      'With CompletableFuture, add exceptionally or whenComplete.',
    ],
    followUps: [
      'They go to an AsyncUncaughtExceptionHandler, which logs them by default; you can supply your own.',
      'It sits in the future silently — nothing is logged unless someone joins it or attaches a handler.',
    ],
  },
  'conc-32': {
    points: [
      'Atomic classes are CAS loops on a single variable.',
      'Under contention every thread fights for the same cache line and CAS retries pile up.',
      'LongAdder spreads updates over cells and sums them on read — but the sum isn’t an atomic snapshot.',
      'Use AtomicLong for exact sequence-like values, LongAdder for counters, LongAccumulator for custom functions like max.',
    ],
    followUps: [
      'It puts each cell on its own cache line so threads updating different cells don’t false-share.',
      'Whenever the CAS fails under contention it retries, so the function may run several times — keep it pure.',
    ],
  },
  'conc-33': {
    points: [
      'Each worker has a double-ended queue; it pushes and pops its own tasks at the head.',
      'Idle workers steal from the tail of others’ queues, which balances load automatically.',
      'RecursiveTask: below a threshold compute directly, otherwise split, fork one half, compute the other, join.',
      'Don’t block or do I/O in the common pool, don’t make tasks too small, and don’t share the pool with unrelated work.',
    ],
    followUps: [
      'LIFO keeps your own hot, cache-local work; FIFO steals take the oldest, largest chunks, reducing contention.',
      'Parallel streams split their source and run on the common ForkJoinPool.',
    ],
  },
  'conc-34': {
    points: [
      'Non-async stages run on whichever thread completes the previous stage — or on the registering thread if it’s already done.',
      'Async stages run on the executor you pass, or the common ForkJoinPool by default.',
      'That’s why heavy work in thenApply can block an I/O thread.',
      'Use the *Async variants with an explicit executor for anything blocking or heavy.',
    ],
    followUps: [
      'publishOn switches the thread for downstream operators; subscribeOn chooses where the source subscribes — explicit, unlike thenApply.',
      'It’s ThreadLocal-based, so it’s lost on thread hops unless you capture and restore it, or use a context-propagation library.',
    ],
  },
  'conc-35': {
    points: [
      'Tasks in a bounded pool submit subtasks to the same pool and block waiting for them.',
      'Once every thread is waiting, the subtasks sit in the queue and nothing progresses — starvation deadlock.',
      'Fix: separate pools for parent and child tasks, don’t block (compose futures), or use ForkJoinPool or virtual threads.',
      'The same pattern shows up with connection pools and nested @Async calls.',
    ],
    followUps: [
      'Thread dumps show every worker waiting on Future.get while the queue grows; alert on pool saturation and queue age.',
      'join() in a ForkJoinPool lets the waiting worker run other queued tasks instead of blocking.',
    ],
  },
  'conc-36': {
    points: [
      'With virtual threads the thread pool no longer accidentally limits concurrency, so a downstream can be flooded.',
      'Use a Semaphore sized to the resource: acquire before the call, release in finally.',
      'Use tryAcquire with a timeout to fail fast instead of queueing forever.',
      'Permits aren’t owned by threads — an extra release silently raises the limit.',
    ],
    followUps: [
      'SemaphoreBulkhead caps concurrent calls with a configurable maximum wait; ThreadPoolBulkhead uses a separate bounded pool.',
      'Give each instance limit ÷ instances, or use a shared token store (e.g. Redis) or the downstream’s own rate limiting.',
    ],
  },
  'conc-37': {
    points: [
      'Unfair locks let a newly arriving thread barge in ahead of waiters, avoiding the cost of waking and scheduling a queued thread.',
      'That gives much higher throughput; fair locks hand over in FIFO order and are far slower.',
      'Use fairness only when starvation is a real, measured problem.',
      'Fair mode still isn’t strict — tryLock() barges, and the OS scheduler has the final say.',
    ],
    followUps: [
      'A low-priority thread holding a lock blocks a high-priority one; fairness doesn’t solve it — priority inheritance would.',
      'Thread dumps or JFR show the same threads waiting for a long time; track lock wait times as metrics.',
    ],
  },
  'conc-38': {
    points: [
      'An eager static field is simplest when creation is cheap.',
      'The holder idiom is lazy and thread-safe via class initialisation, with no locks.',
      'An enum singleton is safe against serialisation and reflection.',
      'Double-checked locking needs a volatile field and suits lazy instance fields; usually just let the DI framework manage it.',
    ],
    followUps: [
      'It does one volatile read on the fast path instead of two.',
      'Reflection can’t create enum instances — Constructor.newInstance throws for enums.',
    ],
  },
  'conc-39': {
    points: [
      'Fail-fast (HashMap, ArrayList) throws ConcurrentModificationException if the collection changes during iteration.',
      'Weakly consistent (ConcurrentHashMap, ConcurrentLinkedQueue) never throws; each element appears at most once, and concurrent changes may or may not show.',
      'Snapshot (CopyOnWriteArrayList) iterates over the array as it was when iteration started.',
      'For a consistent view, take a copy under a lock or use an immutable snapshot.',
    ],
    followUps: [
      'Above the threshold it splits the work across the common ForkJoinPool; the traversal is still weakly consistent.',
      'Listeners change rarely and are read on every event; snapshot iteration needs no locks and tolerates changes mid-iteration.',
    ],
  },
  'conc-40': {
    points: [
      'Stop intake first: stop polling or accepting new messages.',
      'Signal workers — interrupt, a flag, or a poison pill per worker.',
      'Drain in-flight work with a deadline, commit acknowledgements, then force-stop whatever is left.',
      'Messages are lost by acking before processing and duplicated by processing without acking — make handlers idempotent.',
    ],
    followUps: [
      'A rebalance can move partitions mid-shutdown; commit offsets in onPartitionsRevoked and close the consumer cleanly.',
      'An integration test that sends messages, triggers shutdown mid-processing and asserts none are lost or double-applied.',
    ],
  },
  'conc-41': {
    points: [
      'A timeout on get() stops the caller waiting, not the work.',
      'Future.cancel(true) interrupts the running thread, which only helps if the task responds to interrupts.',
      'CompletableFuture.cancel doesn’t interrupt; orTimeout fails the future and completeOnTimeout supplies a default.',
      'To truly stop work, pass the deadline into the call (client timeouts, cancellable I/O).',
    ],
    followUps: [
      'Send a deadline or remaining budget in headers (like gRPC deadlines), and have each hop subtract its own time.',
      'When the scope shuts down — on failure or success — it cancels the unfinished subtasks by interrupting them.',
    ],
  },
  'conc-42': {
    points: [
      'The easiest thread safety is not sharing.',
      'Stack confinement: local variables live in one thread’s frame, so they’re safe.',
      'Thread confinement by design: one thread owns an object, like the Swing EDT or Netty event loops.',
      'It holds only while the reference never escapes to another thread.',
    ],
    followUps: [
      'Each channel is bound to one EventLoop thread for its whole life, so its handlers always run on that thread.',
      'The JIT checks whether an object escapes the method or thread; if not, it can remove locks and allocations — the same idea, proven automatically.',
    ],
  },
  'conc-43': {
    points: [
      'Gain: blocking code scales to thousands of concurrent requests without async rewrites.',
      'Hidden limits disappear — a pool of 200 used to cap concurrency; now downstreams can be flooded.',
      'Breaks: pinning (synchronized before JDK 24, native calls), heavy ThreadLocals, pooling virtual threads, CPU-bound work.',
      'Roll out gradually behind a flag, add semaphores for downstreams, and watch JFR pinning events and latency.',
    ],
    followUps: [
      'JEP 491 (JDK 24) lets virtual threads unmount while blocked in synchronized, so monitors no longer pin.',
      'Monitor the carrier ForkJoinPool (parallelism and queued tasks), JFR virtual-thread events and latency rising while CPU stays low.',
    ],
  },
  'conc-44': {
    points: [
      'Plain: no ordering guarantees. Opaque: the value is eventually visible and coherent per variable.',
      'Release/acquire: a release write makes earlier writes visible to an acquire read — enough for message passing.',
      'Volatile adds full sequential consistency, including store-then-load ordering across different variables.',
      'Default to volatile; use weaker modes only in measured hot paths you fully understand.',
    ],
    followUps: [
      'It stops a store being reordered after a later load; it needs a full fence that drains the store buffer, the costliest one.',
      'A release write (setRelease) — ordered but without the full fence.',
    ],
  },
  'conc-45': {
    points: [
      'Blocking queues pay for locks, allocation per element and false sharing between head and tail.',
      'The Disruptor pre-allocates a ring of entries and tracks positions with sequence numbers instead of locks.',
      'Padding keeps sequences on separate cache lines; consumers batch-read everything available.',
      'Pluggable wait strategies trade latency against CPU; a dependency graph lets consumers gate each other.',
    ],
    followUps: [
      'Producers claim slots by CAS on a shared cursor, then publish each slot in an availability buffer so consumers see it in order.',
      'Producers can’t wrap past the slowest consumer’s sequence, so they wait (or fail with tryNext) — natural back-pressure.',
    ],
  },
  'conc-46': {
    points: [
      'Final fields are guaranteed visible after construction if the object was properly constructed.',
      'Properly constructed means this didn’t escape before the constructor finished.',
      'Escape routes: registering listeners, starting threads, or publishing this from the constructor.',
      'Fix: do it in a factory method after construction.',
    ],
    followUps: [
      'Their state is in final fields, so even a racy publication shows a fully built object.',
      'javac’s this-escape lint (JDK 21) warns when a constructor leaks this to overridable or outside code.',
    ],
  },
  'conc-47': {
    points: [
      'Reads are lock-free: volatile reads of the table and nodes.',
      'Writes CAS into an empty bin, or lock only that bin’s head node; long bins turn into red-black trees.',
      'Resizing is cooperative: threads help move strides of bins to the new table.',
      'size() sums a base counter plus cells (LongAdder-style); nulls are forbidden because get() returning null must mean absent.',
    ],
    followUps: [
      'It controls initialisation and resizing: negative means initialising or resizing, positive is the next resize threshold.',
      'Bin locks are short and almost never contended, and synchronized is cheap there with no extra object per bin.',
    ],
  },
  'conc-48': {
    points: [
      'Token bucket: capacity C, refill rate R; each request takes a token if one is available.',
      'Refill lazily on each request from elapsed time — no timer thread.',
      'Lock-free: keep tokens and last refill time in an immutable state object and swap it with AtomicReference CAS.',
      'Trade-offs: allows bursts up to C, and System.nanoTime math has to avoid drift.',
    ],
    followUps: [
      'Keep the bucket in Redis and update it atomically with a Lua script, or give each instance a share of the budget.',
      'Token bucket allows bursts; leaky bucket smooths output at a fixed rate; sliding windows count requests per time window.',
    ],
  },
  'conc-49': {
    points: [
      'Approach 1: one monitor with a turn flag — each thread waits in a loop until it’s its turn, prints, flips the flag, notifyAll.',
      'Approach 2: two semaphores — odd releases even’s permit and vice versa (cleanest).',
      'Approach 3: hand off through a SynchronousQueue or Exchanger.',
      'Interviewers look for loops around wait, correct hand-off and a clean stop.',
    ],
    followUps: [
      'Use a turn counter modulo 3, or three semaphores in a ring where each thread releases the next one’s permit.',
      'A ring of N semaphores (or a modulo counter with one lock and conditions).',
    ],
  },
  'conc-50': {
    points: [
      'invokeAll runs every task and blocks until all are done, returning futures in order.',
      'invokeAny returns the first successful result and cancels the rest.',
      'ExecutorCompletionService hands back results as each one completes.',
      'CompletableFuture equivalents: allOf, anyOf, or a callback on each future.',
    ],
    followUps: [
      'Start the primary request, schedule a duplicate after a delay (like p95 latency), take whichever finishes first and cancel the other.',
      'Give the whole fan-out a deadline: invokeAll with a timeout, or orTimeout on each future, and return partial results.',
    ],
  },
  'conc-51': {
    points: [
      'Cache the future, not the value: computeIfAbsent(key, k -> loadAsync(k)) means one load per key.',
      'Concurrent callers wait on the same incomplete future instead of hitting the backend.',
      'On failure, remove the future so the next call retries.',
      'For refresh and expiry, just use Caffeine’s AsyncLoadingCache.',
    ],
    followUps: [
      'Use a short-lived Redis lock or a “loading” marker so one instance loads while the others wait or serve stale data.',
      'refreshAfterWrite reloads in the background while still serving the old value; expireAfterWrite evicts, so the next reader waits for a load.',
    ],
  },
  'conc-52': {
    points: [
      'Use a ReentrantLock with notFull and notEmpty conditions and awaitNanos for timed put and take.',
      'ArrayBlockingQueue uses one lock for both ends, so producers and consumers contend.',
      'LinkedBlockingQueue uses separate put and take locks, so both ends proceed in parallel.',
      'ArrayBlockingQueue: fixed memory and no allocation; LinkedBlockingQueue: higher throughput but a node per element.',
    ],
    followUps: [
      'The count is shared between the two locks, so it must be atomic to be read and updated safely by both sides.',
      'transfer(): a producer can wait until a consumer actually takes the element, while still being a normal queue otherwise.',
    ],
  },
  'conc-53': {
    points: [
      'Thread-safe means correct under any interleaving, with no extra synchronisation by callers.',
      'Levels: immutable, unconditionally thread-safe, conditionally thread-safe, not thread-safe, thread-hostile.',
      'Achieve it with immutability, confinement, locks or concurrent collections.',
      'Document which level a class offers, and its lock policy.',
    ],
    followUps: ['Yes — it’s immutable and every operation returns a new instance.', 'Which lock must be held to access a field or method, so readers and tools can check it.'],
  },
  'conc-54': {
    points: [
      'Sequential consistency: the result matches some interleaving that respects each thread’s program order.',
      'Linearizability: each operation appears to happen instantly at a point between its call and return, respecting real time — and it composes.',
      'Argue correctness by naming each operation’s linearization point.',
      'Test with jcstress; the same ideas apply to distributed databases.',
    ],
    followUps: [
      'At the read of head that finds it null.',
      'No — it sums counters while updates continue, so it’s only an estimate under concurrent change.',
    ],
  },
  'conc-55': {
    points: [
      'Lock state lives in the object’s mark word.',
      'Unlocked; thin lock (a CAS installs a lock record — cheap when uncontended); inflated to a full ObjectMonitor under contention or wait().',
      'Biased locking was disabled in JDK 15 and later removed: revocation was costly and modern CAS is fast.',
      'Takeaway: uncontended synchronized is cheap; contention is what costs.',
    ],
    followUps: [
      'Before parking, a thread spins briefly if the owner is running, adjusting spin length based on recent success.',
      'JDK 24 (JEP 491) reworked monitors so a virtual thread blocked in synchronized can unmount from its carrier.',
    ],
  },
};
