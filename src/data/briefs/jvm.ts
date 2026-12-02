import type { BriefMap } from './types';

export const JVM_BRIEFS: BriefMap = {
  'jvm-1': {
    points: [
      'Pick ZGC: marking and relocation run concurrently, so pauses stay under ~1 ms whatever the heap size.',
      'G1 copies live objects in stop-the-world evacuation; on 64 GB that can mean 50–100 ms pauses, blowing a 5 ms p99.9.',
      'How ZGC does it: coloured pointers keep GC state in reference bits; load barriers fix up moved objects when a reference is read.',
      'Costs: roughly 5–15% less throughput, and allocation stalls if the app allocates faster than ZGC reclaims.',
    ],
    followUps: [
      'Java 21 added Generational ZGC (JEP 439; the default mode from JDK 23): young objects are collected separately and cheaply, cutting CPU use and stalls.',
      'Give the collector room: a bigger heap, more concurrent GC threads (-XX:ConcGCThreads), generational mode and spare CPU so it keeps up.',
    ],
  },
  'jvm-2': {
    points: [
      'C2 checks whether an object can escape its method or thread; if it can’t, it doesn’t need to be a real heap object.',
      'HotSpot doesn’t stack-allocate — it scalar-replaces: the fields become locals or registers and the allocation disappears.',
      'Defeated by returning or storing the object, passing it to non-inlined calls, large or non-constant arrays, and complex control flow.',
      'So keep hot paths small and inlinable; short-lived value objects then cost almost nothing.',
    ],
    followUps: [
      'Compare runs with -XX:-DoEscapeAnalysis and watch allocation in JFR or JMH’s -prof gc; debug builds print -XX:+PrintEliminateAllocations.',
      'Partial escape analysis (Graal) only materialises the object on the branch where it escapes, so more allocations disappear.',
    ],
  },
  'jvm-3': {
    points: [
      'A safepoint is a point where every Java thread stops in a known state so the JVM can run GC, deoptimisation and similar work.',
      'Time-to-safepoint is the wait for the slowest thread to reach a poll — everyone else is already paused.',
      'Causes: counted int loops whose polls the JIT removed, long array copies, some native transitions.',
      'Diagnose with -Xlog:safepoint and async-profiler; fix with long loop counters or by splitting loops (modern JDKs strip-mine loops).',
    ],
    followUps: [
      'Compiled code reads a polling page or per-thread poll word; arming it makes the read trap into the safepoint handler — almost free when unarmed.',
      'Handshakes (JDK 10) let the JVM act on individual threads instead of stopping all of them, so many operations no longer need a global safepoint.',
    ],
  },
  'jvm-4': {
    points: [
      'Metaspace keeps class metadata in native memory, per class loader; it’s freed only when the whole loader is collected.',
      'A loader dies only when nothing references it, any class it loaded, or any instance of those classes.',
      'Leaks come from long-lived references: ThreadLocals, JDBC drivers, listeners and hooks, static caches, threads started by the app.',
      'Design for it: isolate the loader, deregister everything on close, avoid statics in parent loaders, and test unloading with a WeakReference.',
    ],
    followUps: [
      'Class pointers in object headers are compressed to 32 bits and point into a reserved Compressed Class Space (1 GB by default) inside Metaspace.',
      'Take a heap dump, find the old loader in MAT, run “Path to GC Roots” excluding weak references — the remaining chain is what pins it.',
    ],
  },
  'jvm-5': {
    points: [
      'ClassNotFoundException is checked: you loaded a class by name (Class.forName, loadClass) and it isn’t on the classpath.',
      'NoClassDefFoundError is an Error: the class existed at compile time but can’t be loaded or linked at runtime.',
      'Classic trap: a static initialiser throws — first use gives ExceptionInInitializerError, every later use NoClassDefFoundError.',
      'So read the first error in the logs, not the last.',
    ],
    followUps: [
      'Each loader asks its parent first (bootstrap → platform → application → custom) and loads the class itself only if the parent can’t.',
      'Find the earlier ExceptionInInitializerError and its cause, then check the static initialiser for config, environment or file dependencies.',
    ],
  },
  'jvm-6': {
    points: [
      'Literals and compile-time constants are interned in the string pool (on the heap since Java 7), so equal literals share one object.',
      'Strings built at runtime are new objects; intern() returns the pooled copy.',
      'G1 string deduplication (-XX:+UseStringDeduplication) makes equal Strings share one backing array during GC.',
      'Trade-off: extra GC CPU, and it only pays off with lots of long-lived duplicate strings.',
    ],
    followUps: [
      'Compact Strings (Java 9): a String holds a byte[] plus a coder flag, so Latin-1 text takes one byte per character instead of two.',
      'No — the pool is a hashtable with lookup cost, and interning unique strings bloats it. Intern only bounded, heavily repeated values.',
    ],
  },
  'jvm-7': {
    points: [
      'CDS stores pre-parsed, pre-verified class metadata in an archive that’s memory-mapped at startup instead of loading classes from JARs.',
      'AppCDS covers application classes too: record the class list on a training run, dump the archive, launch with it.',
      'Typically 20–40% faster startup, and the mapped archive is shared between JVMs on the same host.',
      'Limits: the classpath must match exactly, and dynamically generated classes (proxies, lambdas) aren’t fully covered.',
    ],
    followUps: [
      'They’re alternatives: CDS speeds up a normal JVM; Native Image compiles to a binary, so there’s no class loading left to archive.',
      'A static archive is built from a class list with -Xshare:dump; a dynamic one is written at the end of a training run (-XX:ArchiveClassesAtExit) on top of the base archive.',
    ],
  },
  'jvm-8': {
    points: [
      'Both compact concurrently with sub-millisecond pauses; they differ in how they forward moved objects.',
      'Shenandoah keeps forwarding information per object and uses load-reference barriers — and it works with compressed oops.',
      'ZGC stores state in coloured pointers with self-healing load barriers, so it needs full 64-bit references.',
      'For the fintech case: test both under real load; generational ZGC is the usual default on modern JDKs, Shenandoah suits mid-size heaps.',
    ],
    followUps: [
      'Forwarding cost scales with object count, not raw heap size, and modern Shenandoah keeps it in the mark word, so there’s no extra word per object.',
      'ZGC can’t use compressed oops: its colour bits need 64-bit references, so each reference costs 8 bytes instead of 4.',
      'Run continuous JFR in the pod, stream GC pause events to your metrics system (JFR streaming or an exporter) and alert on pause percentiles.',
    ],
  },
  'jvm-9': {
    points: [
      'Process memory is heap plus metaspace, code cache, thread stacks, GC structures, direct buffers and malloc — often 30–50% beyond -Xmx.',
      'In a container, going over the limit gets the process OOM-killed by the kernel — no Java OutOfMemoryError.',
      'Measure with Native Memory Tracking (-XX:NativeMemoryTracking=summary, jcmd VM.native_memory).',
      'Size the heap at about 60–75% of the limit (MaxRAMPercentage) and cap metaspace and direct memory.',
    ],
    followUps: [
      'Summary mode costs a few percent of memory and a little CPU and is generally safe in production; detail mode is heavier.',
      'glibc creates up to 8 malloc arenas per core; with many threads that fragments native memory. MALLOC_ARENA_MAX=2–4 caps it.',
      'Virtual thread stacks live on the heap and only grow as needed, so you budget native stacks for carrier threads only.',
    ],
  },
  'jvm-10': {
    points: [
      'Delegation: bootstrap → platform → application → custom; each loader asks its parent first.',
      'A class’s identity is its name plus its defining loader — the same bytes in two loaders are two different classes.',
      'Redeploys leak when something long-lived (ThreadLocal, DriverManager, shutdown hooks, timers, JVM-wide caches) points into the old app.',
      'Find it with a heap dump (duplicate classes, GC-root path to the old loader); prevent it by cleaning up on undeploy.',
    ],
    followUps: [
      'Web apps need their own library versions, so containers load child-first — which breaks if the app bundles container or JDK APIs (LinkageError).',
      'Open the dump, find the old WebappClassLoader, run “Path to GC Roots” excluding weak and soft references — the chain left is the culprit.',
      'Modules add strong encapsulation and explicit dependencies; layers load module graphs with their own loaders instead of one flat classpath.',
    ],
  },
  'jvm-11': {
    points: [
      'Most objects die young, so collect a small young generation often and copy out only the few survivors.',
      'Allocation is a pointer bump in a TLAB, and young GC cost depends on live objects, not on garbage.',
      'Old-to-young references are tracked in a card table kept up to date by write barriers, so young GC skips scanning the old gen.',
      'Pooling makes objects long-lived — more promotion and barrier work. Pool only expensive resources like connections and big buffers.',
    ],
    followUps: [
      'If C2 proves an object never leaves the method, it replaces it with its fields (scalar replacement); it fails when the object escapes or isn’t inlined.',
      'A card table marks dirty chunks of the old gen; G1’s remembered set is per region and records who points into it, so any set of regions can be collected.',
      'ZGC moves objects while threads run, so the hard problem is stale references, which a load barrier fixes on read.',
    ],
  },
  'jvm-12': {
    points: [
      'Turn on unified logging: -Xlog:gc*,safepoint:file=gc.log:time,uptime with rotation — cheap enough to leave on in production.',
      'Read pause percentiles, pause frequency, allocation and promotion rate, live set after GC, and time to safepoint.',
      'Correlate pauses with latency spikes; if they don’t line up, GC isn’t the problem.',
      'Change one thing at a time — usually the real fix is allocating less, not more flags.',
    ],
    followUps: [
      'Counted loops without polls, big array copies or long native calls; -Xlog:safepoint shows the sync time and async-profiler finds the thread.',
      'Eden used before minus after a young GC, divided by the time since the previous GC — tools like GCeasy do this for you.',
      'An object at least half a region, placed in contiguous regions; they fragment the heap and can force full GCs.',
    ],
  },
  'jvm-13': {
    points: [
      'Strong is normal; Soft is cleared under memory pressure; Weak at the next GC; Phantom is enqueued after the object dies, for cleanup.',
      'Soft-reference caches behave badly — unpredictable clearing and a bloated live set. Use a bounded cache like Caffeine.',
      'finalize() is deprecated: it may never run, timing is unpredictable, it slows GC and can resurrect objects.',
      'Use try-with-resources for cleanup and Cleaner as a safety net.',
    ],
    followUps: [
      'The first GC finds it unreachable and queues it for the finaliser thread; only after finalize() runs can a later GC reclaim it.',
      'A phantom reference is enqueued only when the object can never be revived, and get() always returns null, so cleanup can’t resurrect it.',
      'An Arena frees native memory deterministically when it’s closed; Cleaner is a GC-driven fallback with no timing guarantee.',
    ],
  },
  'jvm-14': {
    points: [
      'Code starts interpreted, C1 compiles it with profiling, then C2 recompiles hot methods with aggressive optimisations.',
      'Warm-up cost: class loading, interpretation and compilation before C2 code runs — early requests can be 10–50× slower.',
      'C2 speculates from the profile; when an assumption breaks it deoptimises to the interpreter and recompiles — a late latency cliff.',
      'Mitigate with realistic warm-up traffic before serving, CDS/AOT caches, and keeping hot paths type-stable.',
    ],
    followUps: [
      'A speculative check that failed; the JVM uses saved debug info to rebuild interpreter frames and carries on in the interpreter.',
      'With three or more receiver types the JIT can’t predict the target, so it emits a virtual dispatch and can’t inline.',
      'OSR compiles the hot loop and swaps the running interpreted frame for the compiled one mid-loop.',
    ],
  },
  'jvm-15': {
    points: [
      'JVM: runs bytecode — interpreter, JIT and garbage collector.',
      'JRE: the JVM plus the standard class libraries — enough to run apps.',
      'JDK: the JRE plus tools such as javac, jlink, jcmd and JFR.',
      'In production ship a runtime-only image (a JRE base image or a jlink-trimmed runtime).',
    ],
    followUps: [
      'jlink includes the modules you list with --add-modules plus their transitive dependencies; jdeps tells you what a classpath app needs.',
      'Same OpenJDK source; vendors differ on support length, patch cadence, platforms, extras and licence (Temurin, Corretto, Zulu, Oracle).',
    ],
  },
  'jvm-16': {
    points: [
      'Each thread has a stack of frames holding local variables and references; objects and arrays live on the shared heap.',
      'In Person p = new Person(): the Person object is on the heap, the reference p sits in the stack frame.',
      'Stack memory goes away when the method returns; heap objects live until they’re unreachable and collected.',
      'Nuances: escape analysis can remove allocations, and class metadata lives in Metaspace.',
    ],
    followUps: [
      'It just moves a pointer and is freed automatically on return — no GC and no synchronisation.',
      'Static fields live with the Class object on the heap (since Java 8); the class metadata is in Metaspace.',
    ],
  },
  'jvm-17': {
    points: [
      '== compares references; equals() compares the characters.',
      'Literals come from the string pool, so equal literals are ==; new String() or runtime concatenation creates a separate object.',
      'Strings are immutable for safety (map keys, security checks), cached hash codes, thread safety and pooling.',
      'Always compare strings with equals().',
    ],
    followUps: [
      'A String lingers in memory until GC and can’t be wiped; a char[] can be zeroed right after use.',
      'Through invokedynamic and StringConcatFactory (JEP 280), which picks an efficient strategy at runtime.',
    ],
  },
  'jvm-18': {
    points: [
      'Java uses tracing, not reference counting: anything reachable from a GC root is live.',
      'Roots include locals in active frames, static fields, JNI references and live threads.',
      'The collector marks what’s reachable, then reclaims the rest by sweeping or by copying and compacting survivors.',
      'Leaks still happen when objects stay reachable by accident — static maps, listeners, caches.',
    ],
    followUps: [
      'Most young objects are already dead, so copying the few survivors is cheap — cost follows live data, and it compacts for free.',
      'Threads pause so the collector sees a consistent object graph; modern collectors do most work concurrently to keep that short.',
    ],
  },
  'jvm-19': {
    points: [
      '“Java heap space”: live data or a leak exceeds -Xmx — take a heap dump and check the dominator tree.',
      '“Metaspace”: too many classes or a class loader leak. “GC overhead limit exceeded”: nearly all time spent in GC for little gain.',
      '“Unable to create native thread”: OS thread or memory limits. “Direct buffer memory”: MaxDirectMemorySize reached.',
      'Always run with HeapDumpOnOutOfMemoryError and GC logging so you have evidence.',
    ],
    followUps: [
      'Native memory (metaspace, threads, direct buffers, malloc) pushed the process over the container limit while the heap was fine.',
      'Load it in Eclipse MAT on a big machine or headless, then check the dominator tree, retained sizes and leak suspects.',
    ],
  },
  'jvm-20': {
    points: [
      'Java always passes by value; for objects, the value copied is the reference.',
      'A method can change the object the reference points to, but reassigning the parameter doesn’t affect the caller.',
      'Proof: you can’t write a swap(a, b) that swaps the caller’s variables.',
      'Prefer immutable arguments and returning new values over relying on mutation.',
    ],
    followUps: ['Return a small record (or object) that holds both values.', 'Nobody can change them under you — no hidden side effects, no aliasing bugs, and they’re thread-safe.'],
  },
  'jvm-21': {
    points: [
      'Loading reads the bytes; linking verifies, prepares (statics get default values) and resolves; initialisation runs static initialisers in order.',
      'Initialisation happens on first active use: new, a static method call, a non-constant static field, reflection, or a subclass initialising.',
      'A static read before its initialiser runs shows the default (null or 0) — the usual source of surprising nulls.',
      'For instances: superclass constructor first, then field initialisers and instance blocks, then the constructor body.',
    ],
    followUps: [
      'A nested static holder class is initialised only on first access, and class init is thread-safe — a lazy, lock-free singleton.',
      'You get ExceptionInInitializerError the first time; the class is marked failed and later uses throw NoClassDefFoundError.',
    ],
  },
  'jvm-22': {
    points: [
      'The container limit covers the whole process, not just the heap.',
      'Modern JVMs are container-aware: size the heap with -XX:MaxRAMPercentage (about 60–75%) instead of a fixed -Xmx.',
      'Leave headroom for metaspace, threads, code cache and direct buffers; check with Native Memory Tracking.',
      'Set memory requests equal to limits so the pod isn’t evicted under node pressure.',
    ],
    followUps: [
      'It reads the cgroup CPU quota to set availableProcessors, which sizes GC threads, the common pool and JIT threads.',
      'Enable NMT, take a baseline and later diffs with jcmd, and compare with RSS; if NMT can’t explain it, suspect malloc arenas or JNI.',
    ],
  },
  'jvm-23': {
    points: [
      'Every object has a header: an 8-byte mark word (hash, lock, GC age) and a 4-byte compressed class pointer; arrays add a 4-byte length.',
      'Objects are padded to 8 bytes, so an empty object is 16 bytes and so is an Integer.',
      'The JVM reorders fields by size to cut padding.',
      'Measure with JOL (Java Object Layout) instead of guessing.',
    ],
    followUps: [
      'Compact object headers (JDK 24, JEP 450) fold the class pointer into the mark word, shrinking headers to 8 bytes.',
      'Roughly 70–80 bytes: two Long objects at 16 bytes each, a ~32-byte HashMap.Node and the table slot — for 16 bytes of data.',
    ],
  },
  'jvm-24': {
    points: [
      'The young gen is Eden plus survivor spaces; a minor GC copies live objects out of Eden and ages them.',
      'Objects past the tenuring threshold are promoted to the old gen; G1 cleans old regions in mixed collections.',
      'A full GC compacts the whole heap stop-the-world — usually a sign of evacuation failure or too little headroom.',
      'Premature promotion: small survivors or allocation bursts push medium-lived objects into the old gen.',
    ],
    followUps: [
      'After concurrent marking it picks the old regions with the most garbage first, within the pause target and liveness thresholds.',
      'How many bytes survive at each age: objects surviving many ages are long-lived; early promotion means survivors are too small.',
    ],
  },
  'jvm-25': {
    points: [
      'Serial: one thread, no concurrent phases, tiny footprint — best for small heaps, small containers and CLI tools.',
      'Parallel: multi-threaded stop-the-world with the best throughput — great for batch jobs where pauses don’t matter.',
      'G1 is the balanced default; ZGC and Shenandoah are for latency.',
      'Choose by goal — throughput, footprint or latency — and measure.',
    ],
    followUps: [
      'With at least 2 CPUs and about 2 GB of memory it’s “server-class” and picks G1; otherwise it falls back to Serial.',
      'The share of time not spent in GC (99% means 1% GC); compute it from GC logs or JFR.',
    ],
  },
  'jvm-26': {
    points: [
      'Integer.valueOf caches −128 to 127, so == happens to work for small boxed values and fails above 127.',
      'Unboxing a null wrapper throws NullPointerException — common with Map.get or nullable fields.',
      'Boxing allocates and adds indirection; in hot loops prefer primitives and primitive streams.',
      'Compare wrappers with equals(), never ==.',
    ],
    followUps: ['false — the 1 is boxed to an Integer, and Long.equals is true only for another Long.', 'If the boxed value doesn’t escape, C2 can scalar-replace it and skip the allocation.'],
  },
  'jvm-27': {
    points: [
      'Class initialisation holds a per-class lock; other threads that need the class wait.',
      'Deadlock: thread A initialises X, which touches Y, while thread B initialises Y, which touches X.',
      'Common trigger: a parent class’s static initialiser referring to a subclass, or circular static dependencies.',
      'Avoid cycles between static initialisers, keep them trivial, and use lazy holders.',
    ],
    followUps: [
      'It throws ExceptionInInitializerError; the class is marked failed and later uses throw NoClassDefFoundError.',
      'Start two threads behind a latch so each begins initialising one class at the same moment, with a timeout; a thread dump shows both stuck in class init.',
    ],
  },
  'jvm-28': {
    points: [
      'invokestatic for static methods; invokespecial for constructors, private and super calls — no dynamic dispatch.',
      'invokevirtual dispatches class methods through a vtable; invokeinterface searches an itable.',
      'invokedynamic is linked at runtime by a bootstrap method — used for lambdas, string concatenation and records.',
      'The JIT devirtualises with class hierarchy analysis and inline caches; megamorphic sites can’t be inlined.',
    ],
    followUps: [
      'A per-call-site cache: if the receiver type matches the last one seen, jump straight to that method; otherwise do a full lookup.',
      'Through invokedynamic with ObjectMethods.bootstrap, which builds them from the record components at runtime.',
    ],
  },
  'jvm-29': {
    points: [
      'Each thread allocates from its own TLAB in Eden by bumping a pointer — no locking.',
      'Short-lived objects die in young GC, whose cost depends on survivors, so they’re nearly free.',
      'Pooling usually loses: pooled objects become old, need synchronisation and add barrier work.',
      'Pool only expensive resources — connections, threads, big direct buffers — and measure with JFR or JMH.',
    ],
    followUps: [
      'Bytes allocated per second; Eden fills faster at higher rates, so young GCs come more often (roughly rate ÷ Eden size).',
      'Per-thread arenas of size-classed chunks with reference-counted buffers that go back to the pool on release().',
    ],
  },
  'jvm-30': {
    points: [
      'Below about 32 GB, references are stored as 32-bit offsets scaled by 8 — compressed oops — so they take 4 bytes, not 8.',
      'At roughly 32 GB compression switches off and every reference doubles in size.',
      'A 33 GB heap can hold less than a 31 GB one; pointers eat 30–50% more memory.',
      'Stay under ~31 GB or go well past it; check UseCompressedOops in -XX:+PrintFlagsFinal.',
    ],
    followUps: [
      'The class pointer in each object header, compressed to 32 bits and pointing into a reserved class space.',
      'Zero-based means the heap starts at address 0, so decoding is just a shift; heap-based also adds a base address.',
    ],
  },
  'jvm-31': {
    points: [
      'In G1, an object at least half a region is humongous and gets whole contiguous regions.',
      'They waste space, fragment the heap and can cause evacuation failures and full GCs.',
      'Spot them in GC logs (humongous allocations) or JFR allocation events.',
      'Fix by avoiding giant arrays (chunk or stream the data) or raising -XX:G1HeapRegionSize.',
    ],
    followUps: [
      'It aims for about 2048 regions: heap ÷ 2048, rounded to a power of two between 1 and 32 MB.',
      'G1 can free a dead humongous object during a young GC instead of waiting for a full marking cycle.',
    ],
  },
  'jvm-32': {
    points: [
      'Inlining unlocks most other optimisations, such as escape analysis and constant folding.',
      'The JIT inlines virtual calls via class hierarchy analysis (only one implementation) or profile-based inline caches.',
      'Mono- and bimorphic sites inline; with three or more receiver types the site goes megamorphic — no inlining.',
      'A newly loaded implementation can deoptimise CHA assumptions — a sudden regression. Keep hot sites type-stable.',
    ],
    followUps: [
      'The callee’s bytecode is over the size limit for hot methods (FreqInlineSize, about 325 bytes), so it isn’t inlined.',
      'Shared library code sees receiver types from every caller, so its profile turns megamorphic and slows everyone down.',
    ],
  },
  'jvm-33': {
    points: [
      'Intrinsics are JDK methods the JIT swaps for hand-tuned machine code, often SIMD or special CPU instructions.',
      'Examples: System.arraycopy, Arrays.equals, String.indexOf, Math functions, CRC32 and AES.',
      'Your own Java version can’t match them, so use the JDK method.',
      'For custom SIMD work, use the Vector API.',
    ],
    followUps: [
      'Run with -XX:+UnlockDiagnosticVMOptions -XX:+PrintIntrinsics, or look at the JIT log in JITWatch.',
      'Explicit, portable vector code that reliably compiles to SIMD instead of hoping the JIT auto-vectorises a loop.',
    ],
  },
  'jvm-34': {
    points: [
      'The JVM sizes GC threads, JIT threads and the common pool from the CPU count it sees.',
      'It reads cgroup quotas; -XX:ActiveProcessorCount overrides the detected value.',
      'CPU limits cause CFS throttling: latency spikes when a pod burns its quota early in a period.',
      'Set CPU requests, avoid tight limits (or allow at least 2 cores), and size thread pools for real cores.',
    ],
    followUps: [
      'The quota is per 100 ms period; a burst of threads can spend it in 20 ms and then the whole pod is frozen until the next period.',
      'Request threads mostly wait on I/O, so size for expected concurrency and downstream latency (often 50–200), then watch CPU and throttling.',
    ],
  },
  'jvm-35': {
    points: [
      'Non-heap consumers: metaspace, thread stacks, code cache, GC structures, direct buffers, JNI libraries, symbol tables, malloc arenas.',
      'Investigate with Native Memory Tracking: take a baseline, then summary diffs over time.',
      'If NMT doesn’t explain RSS, suspect glibc malloc fragmentation or native libraries.',
      'Fixes: fewer threads, a direct memory cap, MALLOC_ARENA_MAX, or jemalloc.',
    ],
    followUps: [
      'Summary mode costs a few percent of memory and a little CPU; detail mode costs more.',
      'jemalloc fragments less and hands memory back to the OS more eagerly than glibc’s arenas, so RSS drops.',
    ],
  },
  'jvm-36': {
    points: [
      'The code cache holds JIT-compiled code — about 240 MB by default with tiered compilation.',
      'When it fills, the JIT stops (“CodeCache is full”) and new hot code stays interpreted — a big slowdown.',
      'Causes: lots of generated code, repeated deoptimisation and recompilation, huge class counts.',
      'Prevent it: raise -XX:ReservedCodeCacheSize, monitor with jcmd Compiler.codecache, keep flushing on.',
    ],
    followUps: [
      'Non-method code (JVM internals), profiled code (C1 with profiling) and non-profiled code (optimised C2).',
      'A method can be compiled several times (C1 profiled, then C2), so tiered uses more code cache — hence the bigger default.',
    ],
  },
  'jvm-37': {
    points: [
      'Native Image compiles the app ahead of time into a binary, using static analysis under a closed-world assumption.',
      'Benefits: millisecond startup and low memory — ideal for CLIs and scale-to-zero services.',
      'Costs: reflection, proxies and resources need configuration, builds are slow, and peak throughput is lower without PGO.',
      'Alternatives that keep the JVM: CDS/AppCDS, Project Leyden and CRaC.',
    ],
    followUps: [
      'State computed at build time — random seeds, timestamps, environment, open connections — gets baked in and is wrong at runtime.',
      'Leyden keeps the full JVM and moves work like class loading and profiling into a training run (an AOT cache), with no closed-world limits.',
    ],
  },
  'jvm-38': {
    points: [
      'Startup goes to class loading and linking, static initialisation and JIT warm-up.',
      'CDS/AppCDS archive class metadata from a training run.',
      'The Leyden AOT cache (JDK 24+) also stores loaded and linked classes and profiles, so startup improves further.',
      'CRaC checkpoints a warmed-up JVM and restores it in milliseconds — the app must close and reopen its resources.',
    ],
    followUps: [
      'Do a training run with -XX:ArchiveClassesAtExit=app.jsa (Spring Boot 3.3+ can exit right after refresh), then start with -XX:SharedArchiveFile=app.jsa on the same classpath.',
      'Implement CRaC Resource callbacks: close sockets, files and pools before the checkpoint and reopen them after restore.',
    ],
  },
  'jvm-39': {
    points: [
      'Non-generational ZGC marked the whole heap every cycle, so it needed big headroom and could stall allocations.',
      'Generational ZGC (JEP 439, JDK 21; default from JDK 23) collects young objects often and cheaply.',
      'Result: lower CPU overhead and less headroom for the same pause times.',
      'It adds store barriers to track old-to-young references.',
    ],
    followUps: [
      'When allocation outpaces the collector, threads must wait for memory to be freed — a latency spike instead of a pause.',
      'Every reference read checks the pointer’s colour; if the object moved, the barrier fixes the reference, so relocation can run while threads work.',
    ],
  },
  'jvm-40': {
    points: [
      'Moving objects while threads run means references can point at stale copies.',
      'ZGC stores metadata bits — colours — in each pointer.',
      'A load barrier on every heap reference read checks the colour; the slow path looks up the new address in a forwarding table and rewrites the field.',
      'Cost: barrier overhead and extra CPU, in exchange for pauses that don’t depend on heap size.',
    ],
    followUps: [
      'Store barriers record old-to-young pointers in remembered sets so young collections can find them.',
      'Shenandoah uses load-reference barriers with forwarding information in the object header instead of coloured pointers, so it works with compressed oops.',
    ],
  },
  'jvm-41': {
    points: [
      'Reflection: slow lookup, plus access checks and boxing on each call; since JDK 18 it runs on MethodHandles (JEP 416).',
      'MethodHandles are fast when kept in static final fields — the JIT treats them as constants and inlines through them.',
      'LambdaMetafactory turns a handle into a real lambda with near-direct call speed.',
      'Look things up once and cache them; for hot paths generate code or use LambdaMetafactory.',
    ],
    followUps: [
      'The JIT constant-folds a static final handle and can inline its target; a non-final field stays an opaque, slower call.',
      'They generate bytecode accessors at runtime (Afterburner with ASM, Blackbird with LambdaMetafactory) instead of calling via reflection.',
    ],
  },
  'jvm-42': {
    points: [
      'Start with evidence: GC logs and JFR show which pauses break the SLA — full, mixed, young or safepoint.',
      'Full GCs or evacuation failures: more headroom and earlier marking (IHOP).',
      'Long young pauses: a smaller young gen or lower pause target; humongous objects: bigger regions; slow reference processing: ParallelRefProcEnabled.',
      'Change one thing at a time; if the SLA is under ~10 ms, consider ZGC.',
    ],
    followUps: [
      'Adaptive IHOP: G1 learns when to start concurrent marking from allocation and marking speed instead of a fixed occupancy threshold.',
      'When pause targets are still missed after cutting allocation and tuning — typically sub-10 ms goals on large heaps.',
    ],
  },
  'jvm-43': {
    points: [
      'A class can be unloaded only when its defining class loader is unreachable.',
      'Classes from the app or system loader effectively never unload.',
      'The old workaround was one class loader per generated unit.',
      'Hidden classes (JEP 371, Java 15) come from Lookup.defineHiddenClass, can’t be found by name, and unload on their own.',
    ],
    followUps: [
      'Lambda classes are generated at runtime and must be unloadable and invisible to the rest of the app — hidden classes give that without a loader per lambda.',
      'Keep only a WeakReference to the class, drop every strong reference, force GC in a loop and assert the reference clears.',
    ],
  },
  'jvm-44': {
    points: [
      'Memory: MaxRAMPercentage in containers, HeapDumpOnOutOfMemoryError with a path, ExitOnOutOfMemoryError.',
      'GC: pick the collector explicitly and log with -Xlog:gc* and rotation.',
      'Observability: continuous JFR (-XX:StartFlightRecording), plus NativeMemoryTracking=summary when needed.',
      'Verify the effective settings with -XX:+PrintFlagsFinal or jcmd VM.flags.',
    ],
    followUps: [
      'About 1% with the default profile — it’s designed to stay on.',
      'kubectl exec into the pod, run jcmd <pid> GC.heap_dump /tmp/heap.hprof, then kubectl cp it out (or dump to a mounted volume on OOM).',
    ],
  },
};
