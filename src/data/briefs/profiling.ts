import type { BriefMap } from './types';

export const PROFILING_BRIEFS: BriefMap = {
  'prof-1': {
    points: [
      'A DirectByteBuffer is a small heap object pointing at native memory outside the heap.',
      'The native memory is freed by a Cleaner only after GC collects the small wrapper — which can take a long time if the heap is quiet.',
      'Diagnose with Native Memory Tracking (NMT) and the BufferPool MXBean, then jemalloc or async-profiler to find who allocates.',
      'Fix: pool and reuse buffers (Netty), release explicitly, and cap with -XX:MaxDirectMemorySize.',
    ],
    followUps: [
      'It allocates big chunks once and hands out slices from pools, with reference counting to return them — avoiding costly allocate and free calls.',
      'DirectByteBuffer uses Unsafe.allocateMemory and freeMemory under the hood — raw malloc and free.',
    ],
  },
  'prof-2': {
    points: [
      'Traditional profilers sample only at safepoints, so hot code without safepoint polls is under-reported — safepoint bias.',
      'JFR is built into the JVM, records many events (CPU, allocation, locks, GC) at about 1% overhead, and samples without safepoint bias.',
      'async-profiler uses AsyncGetCallTrace plus perf_events, sees native and kernel frames, and makes flame graphs.',
      'Use JFR continuously in production; reach for async-profiler for deep CPU, allocation and native investigations.',
    ],
    followUps: [
      'jcmd <pid> JFR.start duration=60s filename=rec.jfr (and JFR.dump / JFR.stop).',
      'CPU mode samples only running threads; wall-clock samples all threads, including waiting ones — good for latency.',
    ],
  },
  'prof-3': {
    points: [
      'HashMap stores each entry in a bucket chosen from the hash at insertion time.',
      'Changing a field used in hashCode() means lookups go to a different bucket — get() returns null.',
      'The entry is still there, unreachable by key — a memory leak.',
      'Fix: use immutable keys, or remove the entry before changing it and put it back after.',
    ],
    followUps: [
      'Final class, private final fields, no setters, defensive copies of mutable parts, validated in the constructor.',
      'Equal objects get different hash codes, so hash collections treat them as different and allow duplicates.',
    ],
  },
  'prof-4': {
    points: [
      'The JVM throws it when over 98% of time goes to GC while recovering under 2% of the heap.',
      'Capture a heap dump (HeapDumpOnOutOfMemoryError) and GC logs first.',
      'Common causes: memory leaks, huge collections, session bloat, an undersized heap.',
      'Fix the leak; then size the heap and consider G1 or ZGC.',
    ],
    followUps: [
      'jcmd <pid> GC.heap_dump with enough free disk — it pauses the JVM, so take the instance out of traffic first.',
      'Shallow heap is the object itself; retained heap is everything freed if the object were collected.',
    ],
  },
  'prof-5': {
    points: [
      'Take a thread dump with jcmd <pid> Thread.print or jstack.',
      'The JVM reports detected deadlocks: threads BLOCKED waiting on monitors held by each other.',
      'Read the stacks to find which locks are taken in conflicting order.',
      'Fix with consistent lock ordering, tryLock with timeouts, and fewer nested locks.',
    ],
    followUps: [
      'Mutual exclusion, hold-and-wait, no preemption, circular wait.',
      'Add randomised backoff, or a priority or ordering, so threads stop reacting to each other forever.',
    ],
  },
  'prof-6': {
    points: [
      'Capture first: three dumps about 10 seconds apart, plus CPU and GC data.',
      'Low CPU and no progress means threads are waiting.',
      'Know the states: RUNNABLE, BLOCKED (monitor), WAITING and TIMED_WAITING (park, sleep, I/O).',
      'Group threads by stack, check for reported deadlocks, follow lock owners — usually a slow downstream or an exhausted pool.',
    ],
    followUps: [
      'Convert the decimal thread id from top -H to hex and match it to nid in the dump.',
      'Use jcmd Thread.dump_to_file; virtual threads appear grouped under their thread containers.',
      'Watch the metric and, past a threshold, run a script or agent that calls jcmd and uploads the dumps.',
    ],
  },
  'prof-7': {
    points: [
      'Safepoint bias: classic profilers record a stack only at the next safepoint, so some hot code is systematically under-represented.',
      'async-profiler samples from a signal handler via perf_events at any instruction.',
      'In a flame graph the x-axis is NOT time — width is the share of samples; the y-axis is stack depth.',
      'Wide plateaus at the top are self time — your hot spots. Pick the mode: CPU, wall, alloc, lock.',
    ],
    followUps: [
      'A HotSpot-internal function that walks a thread’s Java stack at any point; it’s unsupported because it lacks safety guarantees.',
      'It colours frames by how their share changed between two profiles, so new or growing costs stand out.',
      'When GC pressure, not the allocating code itself, burns the time — allocation profiles show who creates the garbage.',
    ],
  },
  'prof-8': {
    points: [
      'Confirm it’s a leak: the live set after full GCs keeps growing.',
      'Capture a dump at high usage, ideally two to compare.',
      'Key concept: retained size (what would be freed) versus shallow size; use the dominator tree in Eclipse MAT.',
      'Follow the path to GC roots; usual culprits are static caches, listeners, ThreadLocals and unbounded maps.',
    ],
    followUps: [
      'An object dominates another if every path from the roots goes through it; that view shows exactly what keeps memory alive.',
      'Heap leaks grow the old gen and show in dumps; Metaspace leaks grow class counts; native leaks grow RSS while the heap stays flat.',
      'Old-gen usage after GC, GC frequency and time, and memory trend alerts.',
    ],
  },
  'prof-9': {
    points: [
      'Continuous, because you can’t profile the past — the recording must already be running when trouble starts.',
      'JFR is a built-in, low-overhead event recorder: CPU samples, allocations, locks, GC, I/O.',
      'The default profile costs around 1%.',
      'Enable it at startup with a ring buffer, dump on triggers, stream events (Java 14+), and keep it for a few days.',
    ],
    followUps: [
      'High-frequency ones such as fine-grained allocation samples, all object allocations, and method tracing.',
      'Record during a benchmark, extract metrics with jfr print or the parser API, and fail the build on regressions.',
      'Hot spots across the whole fleet over time, so regressions and expensive code paths show up clearly.',
    ],
  },
  'prof-10': {
    points: [
      'jcmd does almost everything: thread dumps, heap dumps, JFR, flags, VM info, native memory.',
      'Older tools: jstack (threads), jmap (heap), jstat (GC stats), jinfo (flags), jps (processes).',
      'GUI: JDK Mission Control (JFR), VisualVM, Eclipse MAT (heap dumps).',
      'In containers, run them as the same user and in the same namespace as the JVM.',
    ],
    followUps: [
      'The tool signals the JVM, which starts an attach listener over a local socket and runs the requested command.',
      'A pause of seconds to tens of seconds, plus a file about the size of the used heap.',
    ],
  },
  'prof-11': {
    points: [
      'Thread dumps are cheap — take three, 5–10 seconds apart; they can go to stdout.',
      'Heap dumps are expensive: they pause the JVM and write a file as big as the heap.',
      'Buy time first: take the pod out of traffic and disable probes that would kill it.',
      'Dumps contain all in-memory data, including secrets — handle them securely.',
    ],
    followUps: [
      'A preStop hook or sidecar script that captures dumps before restarts, plus HeapDumpOnOutOfMemoryError to a volume.',
      'To tell stuck threads (same stack every time) from merely busy ones.',
    ],
  },
  'prof-12': {
    points: [
      'The top frame is the most recent call.',
      'The root cause is usually the last “Caused by”.',
      '“… N more” means frames shared with the trace above; “Suppressed” lists exceptions from closing resources.',
      'Look for the first frame in your own packages.',
    ],
    followUps: [
      'The JIT can omit stack traces for frequently thrown exceptions; disable with -XX:-OmitStackTraceInFastThrow.',
      'Wrap to add context at a layer boundary (always keeping the cause); let it propagate when you add nothing.',
    ],
  },
  'prof-13': {
    points: [
      'Remote debugging uses JDWP: the JVM opens a debug port the IDE connects to.',
      'Risks: no authentication — anyone reaching the port can run code.',
      'Breakpoints suspend threads, stalling a live service.',
      'Safer: non-suspending logpoints, Arthas, JFR, or reproducing locally.',
    ],
    followUps: [
      'They evaluate the condition on every hit, which can slow hot code dramatically.',
      'It attaches as an agent and rewrites bytecode with instrumentation to add watches and traces.',
    ],
  },
  'prof-14': {
    points: [
      'Metrics: is something wrong, and how much? Percentiles, dashboards, alerts.',
      'Traces: where does the time go within one request? Spans across services.',
      'Logs: what exactly happened? Structured and tagged with the trace id.',
      'Together they link up; continuous profiles add “which code”.',
    ],
    followUps: [
      'Example trace ids attached to histogram samples, linking a latency spike to a real trace.',
      'Sample: head-based at a low rate, tail-based to keep slow and failed traces.',
    ],
  },
  'prof-15': {
    points: [
      'Find per-thread CPU with top -H -p <pid>.',
      'Convert the native thread ids to hex and find them in a thread dump.',
      'Interpret: GC threads mean memory pressure, C2 CompilerThreads mean JIT work, application threads mean your code.',
      'Better: profile with async-profiler and read the flame graph; in containers check CPU throttling too.',
    ],
    followUps: [
      'Compare GC CPU time (jvm.gc.pause, GC thread CPU) with process CPU; high GC share means memory pressure.',
      'A tall, wide tower of regex matcher frames (Pattern$…match) repeating.',
    ],
  },
  'prof-16': {
    points: [
      'jstat -gcutil <pid> 1000 prints GC utilisation every second.',
      'Old gen climbing after every young GC and never dropping means a leak.',
      'Old near 100% with full GCs racing means an imminent OOM; very frequent young GCs mean a high allocation rate.',
      'Metaspace growing continuously means a class leak; GC time as a big share of wall time means trouble.',
    ],
    followUps: [
      'jvm.gc.pause (time and count), jvm.memory.used after GC versus max, and jvm.gc.overhead.',
      'Young-gen capacity × young GCs per second gives the approximate allocation rate.',
    ],
  },
  'prof-17': {
    points: [
      'Meter types: Counter, Gauge, Timer, DistributionSummary, LongTaskTimer.',
      'The bug: tag cardinality — tagging with user ids or raw URLs creates a new time series for every value.',
      'Keep tags low-cardinality (URI template, status, outcome).',
      'Publish histograms for percentiles; put per-request details in traces and logs.',
    ],
    followUps: [
      'The Observation API produces both metrics and traces from one instrumentation point.',
      'Count good versus total events with timers and histogram buckets at the SLO threshold, then compute the ratio in the backend.',
    ],
  },
  'prof-18': {
    points: [
      'Latency distributions are skewed — the mean hides the tail.',
      'Use percentiles: p50 for typical, p95, p99 and p99.9 for the tail; also watch the max.',
      'Measure with histograms — you can’t average percentiles across instances — and avoid coordinated omission.',
      'Tail amplification: with many backend calls, nearly every request hits someone’s slow tail.',
    ],
    followUps: [
      'Send a second request after a delay and take whichever answers first, cutting off slow outliers.',
      'How the whole distribution shifts over time — bimodal patterns and periodic spikes.',
    ],
  },
  'prof-19': {
    points: [
      'Key concepts: shallow size, retained size, dominators.',
      'Workflow: Leak Suspects report → dominator tree → path to GC roots.',
      'Use the histogram and OQL for specifics; compare two dumps to see what grows.',
      'Analyse on a machine with plenty of memory.',
    ],
    followUps: [
      'Strings and buffers hold most of the raw data, but the real question is who owns them — follow retained size up.',
      'On a large server with headless MAT parsing (ParseHeapDump.sh) and enough heap for the indexes.',
    ],
  },
  'prof-20': {
    points: [
      'Low CPU and an unresponsive service means threads are waiting.',
      'Confirm with a thread dump: most workers blocked on a slow downstream or an exhausted connection pool.',
      'Pool active/queue metrics and downstream latency would have shown it.',
      'Fix with timeouts, circuit breakers, bulkheads and correct pool sizes.',
    ],
    followUps: [
      'A separate bounded pool per dependency limits the damage to that dependency’s calls.',
      'Health checks also need a free thread; when every worker is stuck, the check times out.',
    ],
  },
  'prof-21': {
    points: [
      'Tools: JFR allocation events, async-profiler alloc mode.',
      'Read the allocation flame graph to see which code allocates most.',
      'Culprits: boxing, string building, serialisation, copying collections, capturing lambdas.',
      'Fix and verify with GC logs and JMH.',
    ],
    followUps: [
      'Samples are taken when a thread fills a TLAB or allocates outside it, so cost stays low and big allocators get caught.',
      'Divide the young-gen bytes allocated between GCs by the time between them.',
    ],
  },
  'prof-22': {
    points: [
      'Symptoms: throughput plateaus with idle CPU as threads are added.',
      'Tools: JFR monitor-enter and park events, async-profiler lock mode, thread dumps showing BLOCKED.',
      'Culprits: synchronized singletons, shared locks in logging or pools, and global caches.',
      'Fixes: shrink critical sections, partition or stripe locks, use concurrent structures.',
    ],
    followUps: [
      'The serialized part of the work limits speedup: past a point, adding threads just queues them on the lock.',
      'JFR’s JavaMonitorEnter events or async-profiler lock profiling show the library frames holding the lock.',
    ],
  },
  'prof-23': {
    points: [
      'CPU profiles show only running time, not time spent waiting.',
      'Wall-clock profiling samples all threads regardless of state, showing where time goes.',
      'Off-CPU analysis reveals locks, I/O and sleeps.',
      'Tracing complements it: which request was slow and in which dependency.',
    ],
    followUps: [
      'Idle pool threads waiting for work show up in every sample; filter to the threads handling requests.',
      'Filter by thread or use tracing with span context to isolate that request type, or reproduce it under load.',
    ],
  },
  'prof-24': {
    points: [
      'Measure the phases with ApplicationStartup (BufferingApplicationStartup) and the startup actuator endpoint.',
      'Common causes: slow beans, classpath scanning, remote calls during startup, migrations.',
      'Profile startup with JFR or async-profiler.',
      'Fixes: lazy init, defer remote calls, trim the classpath, CDS or AOT.',
    ],
    followUps: [
      'It saves parsed and verified classes in an archive that later JVMs map in instead of reloading.',
      'Usually not for large or slow migrations — run them as a separate step before deploying.',
    ],
  },
  'prof-25': {
    points: [
      'Not every pause is GC.',
      'Candidates: time to safepoint (long counted loops), OS swapping, transparent huge pages, CPU throttling, blocking log writes, steal time.',
      'Use safepoint logs, GC logs, jHiccup, and OS metrics to tell them apart.',
      'Correlate pause timestamps with each signal.',
    ],
    followUps: [
      'Int-indexed loops the JIT can compile without safepoint polls, so long ones delay everyone at a safepoint.',
      'A thread repeatedly sleeps for a short time and records how late it wakes up — measuring stalls of any cause.',
    ],
  },
  'prof-26': {
    points: [
      'DNS: old JVMs or security managers cached lookups forever — set networkaddress.cache.ttl.',
      'Ephemeral port exhaustion from not reusing connections.',
      'Keep-alive mismatches: servers or load balancers close idle connections the pool still thinks are open.',
      'Tools: tcpdump, ss/netstat, TLS debug logging, client metrics.',
    ],
    followUps: [
      'Enable -Djavax.net.debug=ssl:handshake and check protocols, cipher suites, certificates and SNI.',
      'The side that closes first keeps the port for a while so delayed packets can’t corrupt a new connection.',
    ],
  },
  'prof-27': {
    points: [
      'Characterise it: when, which endpoints, which hosts, how big.',
      'Slice the data to find the affected subset.',
      'Read slow traces and correlate with resource signals and background jobs — backups, batch, cache refreshes, cron.',
      'Form a hypothesis, test it, then fix and add alerts.',
    ],
    followUps: [
      'Trace ids attached to histogram samples, linking a spike straight to an example trace.',
      'Show the timing matches, then reproduce it — run the job off-peak or throttle it and watch p99 change.',
    ],
  },
  'prof-28': {
    points: [
      'Custom events extend jdk.jfr.Event with fields; call begin, end and commit.',
      'Annotate them with @Name, @Label and @Category; they show up in JMC.',
      'Event streaming (JDK 14+, JEP 349) consumes events while recording, via RecordingStream.',
      'Cheaper than logging and correlated with JVM events.',
    ],
    followUps: [
      'Thread-local buffers, lock-free writes, and events that are cheap when disabled.',
      'View them on the same timeline in JMC to see whether slow events overlap with GC pauses.',
    ],
  },
  'prof-29': {
    points: [
      'It combines AsyncGetCallTrace with Linux perf_events, avoiding safepoint bias.',
      'Modes: cpu, wall, alloc, lock, itimer, and hardware counters.',
      'In containers, run it inside the container’s namespace, with the right perf settings.',
      'Safe for short production profiles; output flame graphs or JFR files.',
    ],
    followUps: [
      'Samples are taken only at safepoints, so hot loops without polls are under-reported and the profile points to the wrong place.',
      'Profile native allocation calls (malloc) or use nativemem mode to see who allocates without freeing.',
    ],
  },
  'prof-30': {
    points: [
      'Signals: methods stuck interpreted, slow warm-up, sudden slowdowns.',
      'Tools: -XX:+PrintCompilation, JITWatch, JFR compilation events.',
      'Causes: deoptimisation storms, huge methods that never compile, a full code cache.',
      'Fixes: split huge methods, enlarge the code cache, stabilise types at hot call sites.',
    ],
    followUps: [
      'The compiled version is invalidated, so new calls use the interpreter or a fresh compile.',
      'Methods larger than 8000 bytecodes aren’t compiled by default (DontCompileHugeMethods).',
    ],
  },
  'prof-31': {
    points: [
      'Dynamic instrumentation attaches to a running JVM without redeploying.',
      'Arthas offers watch, trace, stack and decompile; BTrace runs safe tracing scripts.',
      'Safeguards: limit conditions and counts, restrict access, audit use, detach afterwards.',
      'Alternatives: JFR, logpoints, feature-flagged logging.',
    ],
    followUps: [
      'Through the attach API, the JVM loads the agent jar and calls its agentmain.',
      'Use a dynamic log-level filter keyed on the customer id, with a time limit.',
    ],
  },
  'prof-32': {
    points: [
      'Try cheaper evidence first: class histograms, JFR OldObjectSample, metrics.',
      'If you need a full dump, take the instance out of traffic first.',
      'Analyse headless on a large-memory server with MAT, using OQL.',
      'Reduce the problem: reproduce on a smaller heap.',
    ],
    followUps: [
      'It samples allocations and tracks the oldest still alive, recording their paths to GC roots.',
      'It dumps only live objects (a full GC first) — the default with jcmd; all=true includes unreachable objects.',
    ],
  },
  'prof-33': {
    points: [
      'False sharing: independent variables sit next to each other on one cache line, so cores keep invalidating each other.',
      'Confirm with perf c2c, which shows modified lines bouncing between cores.',
      'Fix with padding or @Contended.',
      'Or use LongAdder and thread-local accumulation.',
    ],
    followUps: [
      'A cache-coherence protocol: each line is Modified, Exclusive, Shared or Invalid, and writes invalidate other copies.',
      'It’s an internal annotation; user code needs -XX:-RestrictContended to apply it.',
    ],
  },
  'prof-34': {
    points: [
      'Classic jstack shows mostly platform threads; use jcmd Thread.dump_to_file for virtual threads.',
      'JFR has events for virtual thread start, end, pinning and submit failures.',
      'Common hangs: pinning, and waiting on bounded resources such as connection pools.',
      'Debuggers and profilers support them; -Djdk.tracePinnedThreads helped on older JDKs.',
    ],
    followUps: [
      'Threads are grouped by the executor or structured scope that started them, so you see who owns what.',
      'Count jdk.VirtualThreadPinned JFR events (via streaming) and alert on the rate.',
    ],
  },
  'prof-35': {
    points: [
      'Gather all the evidence first: logs, traces, inputs, versions.',
      'Find what failing cases have in common — data-dependent, timing, environment or state.',
      'Make reproduction cheap and aim for a minimal failing automated test.',
      'Avoid guessing fixes without a reproduction.',
    ],
    followUps: [
      'Force the interleaving with latches or hooks, add delays at key points, or stress with many threads.',
      'Anonymise or mask it, restrict access, and use only what’s needed.',
    ],
  },
  'prof-36': {
    points: [
      'Every open file, socket and pipe uses a file descriptor, and the per-process limit is finite.',
      'Confirm with lsof -p <pid> or /proc/<pid>/fd and look at what types are growing.',
      'Common causes: unclosed streams, HTTP connections or clients created per request, unclosed responses.',
      'Fix with try-with-resources and shared clients; raise ulimit only as a stopgap.',
    ],
    followUps: [
      'GC reclaims memory when it chooses to, not promptly, and finalizers or cleaners aren’t guaranteed — resources must be closed.',
      'Export process.files.open versus max as a metric and alert on growth.',
    ],
  },
  'prof-37': {
    points: [
      'Blameless: ask how the system allowed the failure, not who caused it.',
      'Document: summary, impact, timeline, root cause and contributing factors.',
      'Also: what went well, what went poorly, where we got lucky.',
      'Action items with owners and dates, tracked to completion.',
    ],
    followUps: [
      'Use criteria: customer impact, SLO breach, data loss, or a valuable lesson.',
      'Focus on why the system allowed a risky manual change, and add guardrails such as reviews and automation.',
    ],
  },
  'prof-38': {
    points: [
      'Sixty-second checklist: uptime, dmesg, vmstat, mpstat, pidstat, iostat, free, sar, top.',
      'Deeper: perf, strace, tcpdump, ss, bpftrace.',
      'In containers, check cgroup limits and throttling.',
      'It shows whether the problem is the JVM or the machine.',
    ],
    followUps: [
      'The hypervisor is giving CPU time to other tenants, so your VM is starved.',
      'Watch retransmit counters (netstat -s, ss -ti) or sar -n ETCP and correlate them with latency.',
    ],
  },
  'prof-39': {
    points: [
      'Start with the hs_err_pid file: the header, the crashing thread and its stack, and loaded libraries.',
      'If the crash is in native code (C) frames, suspect JNI or native libraries.',
      'Also: a JAR modified while in use, out of memory in native code, JVM bugs.',
      'Analyse core dumps with jhsdb; operationally, keep core dumps and hs_err files.',
    ],
    followUps: [
      'jhsdb attaches to a core file with the matching JDK and shows Java threads, stacks and heap.',
      'It adds extra checks on JNI calls and reports misuse, such as invalid references.',
    ],
  },
};
