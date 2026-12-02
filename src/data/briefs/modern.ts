import type { BriefMap } from './types';

export const MODERN_BRIEFS: BriefMap = {
  'mod-1': {
    points: [
      'Model the domain as a sealed interface with record implementations — a closed set of known shapes.',
      'A Java 21 switch over the sealed type is checked for exhaustiveness: a missing case is a compile error.',
      'Data is plain records; behaviour lives in functions that switch over them (data-oriented programming).',
      'Benefit: adding a variant shows you every place to update, instead of failing silently at runtime.',
    ],
    followUps: [
      'A switch throws NPE on null unless it has an explicit case null (which can be combined with default).',
      'A when clause adds a condition to a pattern; guarded cases don’t count toward exhaustiveness, so you still need an unguarded case.',
    ],
  },
  'mod-2': {
    points: [
      'JNI needs C glue code, crashes the JVM on mistakes, is slow to call and leaks native memory easily.',
      'FFM (JEP 454, Java 22) calls native code from pure Java via method handles and manages memory with MemorySegments.',
      'Arenas give deterministic lifetimes: memory from Arena.ofConfined() is freed the moment the arena closes.',
      'Segments are bounds- and lifetime-checked, and downcalls are JIT-optimised — safer and often faster than JNI.',
    ],
    followUps: [
      'Downcalls use Linker.downcallHandle to call C; upcalls use Linker.upcallStub to turn a Java method into a C function pointer.',
      'A confined arena is usable only by its owner thread; a shared arena can be used by many threads, and closing it is more expensive.',
    ],
  },
  'mod-3': {
    points: [
      'The hash is spread (h ^ h>>>16) and the bucket index is hash & (capacity − 1).',
      'Collisions chain in a list; a bucket of 8+ entries (table ≥ 64) becomes a red-black tree (Java 8).',
      'Above capacity × 0.75 the table doubles and entries are redistributed.',
      'Trade-off: resizes are costly, so pre-size big maps.',
    ],
    followUps: [
      'They land in the same bucket and both are kept; equals() tells them apart during lookups.',
      'ConcurrentHashMap is thread-safe: lock-free reads, CAS or per-bin locks for writes, cooperative resizing, and no null keys or values.',
    ],
  },
  'mod-4': {
    points: [
      'A record is a transparent carrier for immutable data: final fields, constructor, accessors, equals, hashCode and toString.',
      'Records aren’t entities — JPA needs mutability, a no-arg constructor and proxies.',
      'Immutability is shallow: a List component can still be changed unless you copy it in the compact constructor.',
      'Great for DTOs, value objects, projections and message types.',
    ],
    followUps: [
      'A compact constructor has no parameter list and runs before the fields are assigned — ideal for validation and normalisation.',
      'Records always deserialise through their canonical constructor, so validation runs and fields can’t be set bypassing it.',
      'Sealed interfaces define the closed set of types and records give deconstructable components, so switches can be exhaustive and destructure.',
    ],
  },
  'mod-5': {
    points: [
      'instanceof chains fail silently when a new subtype appears.',
      'A sealed interface lists its permitted subtypes, forming an algebraic data type.',
      'A switch over it must be exhaustive, so a missing case fails to compile.',
      'Use it for closed domains (results, events, commands); use polymorphism when new types are added more often than new operations.',
    ],
    followUps: [
      'The compiler can’t evaluate the guard condition, so it can’t prove a guarded case covers the type.',
      'case Order(Customer(var name, _), var total) pulls nested components out in one pattern; _ ignores a component.',
      'When new subtypes are added often and each knows its own behaviour — virtual methods avoid touching every switch.',
    ],
  },
  'mod-6': {
    points: [
      'With raw executors, task lifetimes are unrelated to the code that started them — leaks, no automatic cancellation, confusing dumps.',
      'Structured concurrency ties subtasks to a scope block: fork inside, join, and they all finish before the scope exits.',
      'If one fails (fail-fast policy), the remaining subtasks are cancelled automatically.',
      'Thread dumps show the task tree; unlike CompletableFuture, plain blocking code stays readable.',
    ],
    followUps: [
      'Values bound with ScopedValue are visible to every subtask forked in the scope — cheap and immutable, no copying.',
      'Write a custom joiner (policy) that counts successes and shuts the scope down once k results arrive.',
      'Subtasks are grouped under their parent scope in the JSON thread dump, so you can see who started what and why it’s waiting.',
    ],
  },
  'mod-7': {
    points: [
      'ThreadLocal assumes a few hundred long-lived threads; with millions of virtual threads its footprint and lifetime are unbounded.',
      'Values leak into the next request on pooled threads, are mutable, and InheritableThreadLocal copies the whole map.',
      'ScopedValue is immutable and bound for a lexical scope: ScopedValue.where(KEY, value).run(...).',
      'Migrate by binding request context at the entry point; it’s still a preview API on older JDKs.',
    ],
    followUps: [
      'The value is immutable and the scope outlives its children, so children can safely share the same reference.',
      'Bind the context with ScopedValue and populate MDC from it in a filter, or use a logging context provider that reads it.',
      'It throws NoSuchElementException; check isBound() or use orElse.',
    ],
  },
  'mod-8': {
    points: [
      'Before FFM: JNI needed C glue and crashed on bugs; DirectByteBuffer was capped at 2 GB and freed only when GC collected it.',
      'MemorySegment is a checked view of memory with a size and lifetime.',
      'An Arena controls deallocation — closing it frees everything immediately.',
      'Native calls use Linker downcall handles; jextract generates bindings from C headers.',
    ],
    followUps: [
      'It records the owner thread and a liveness flag; access from another thread or after close throws.',
      'Java bindings from C headers; it struggles with macros, complex inline functions and platform-specific types.',
      'For tiny frequent calls FFM is comparable or faster, since downcalls are JIT-compiled without JNI transitions.',
    ],
  },
  'mod-9': {
    points: [
      'Text blocks (Java 15) are multi-line literals between triple quotes — no escaping or concatenation.',
      'Incidental whitespace is stripped by the minimal common indentation, including the closing delimiter’s position.',
      'There’s no interpolation (String Templates were withdrawn) — use formatted() or concatenation.',
      'A single + expression is fast; in loops use StringBuilder.',
    ],
    followUps: [
      'javac emits invokedynamic, and the factory builds an optimised strategy at runtime for the exact operand types.',
      'trim removes characters ≤ U+0020; strip removes Unicode whitespace.',
      'When the closing delimiter is on its own line; put it right after the text (or end with \\) to drop the newline.',
    ],
  },
  'mod-10': {
    points: [
      'JPMS adds strong encapsulation, explicit dependencies and reliable configuration.',
      'The classpath is flat; the module path holds named and automatic modules; the JDK itself is always modular.',
      'InaccessibleObjectException means code reflects into non-open JDK internals — denied by default since Java 17.',
      'Fix: upgrade the library or use public APIs; --add-opens is a temporary workaround.',
    ],
    followUps: [
      'A plain JAR on the module path, named from its manifest or filename — a rename later breaks every module that requires it.',
      'It builds a runtime with only the modules you need: smaller images, and somewhat faster startup.',
      'To enforce encapsulation of JDK internals; the warnings period was over and permit-by-default delayed migration.',
    ],
  },
  'mod-11': {
    points: [
      'A feature release every six months, with an LTS every two years (11, 17, 21, 25).',
      'Distributions share the code but differ in support commitment and patch cadence.',
      '8 → 21 brings better GCs, virtual threads, records, sealed types, pattern matching, container awareness and speed.',
      'Migrate by upgrading build tools and libraries first, then test, then roll out gradually.',
    ],
    followUps: [
      '--release also compiles against that version’s API, so you can’t accidentally call newer methods.',
      'Run the same load before and after with GC logging and JFR, and compare pause percentiles, throughput and CPU.',
      'Its support ends in six months, so you must keep upgrading constantly or run unpatched.',
    ],
  },
  'mod-12': {
    points: [
      'var is local type inference: the compiler picks the static type from the initializer — still fully statically typed.',
      'It’s for local variables only — not fields, parameters or return types.',
      'It infers the most specific type (ArrayList, not List), which can surprise.',
      'Use it when the type is obvious from the right-hand side; optimise for the reader.',
    ],
    followUps: [
      'Those are part of the API contract, which should be stated explicitly, not inferred.',
      'A type you can’t write, like an anonymous class or intersection type; var can hold it and expose its extra members.',
      'var list = new ArrayList<>() infers ArrayList<Object> — give the type argument on one side.',
    ],
  },
  'mod-13': {
    points: [
      'thenApply runs on whichever thread completes the previous stage; *Async variants use the given executor or the common pool.',
      'Families: thenApply (map), thenCompose (flatMap), thenCombine (zip), plus handle and exceptionally for errors.',
      'Exceptions skip ahead to the next handler — and vanish if nothing observes them.',
      'For request-scoped fan-out, structured concurrency with blocking code is often clearer.',
    ],
    followUps: [
      'If the future is already complete when you register, the callback runs immediately on the calling thread.',
      'Keep the individual futures and join them after allOf completes, e.g. allOf(...).thenApply(v -> futures.stream().map(CompletableFuture::join).toList()).',
      'For long-lived async pipelines, callbacks across components, or code that can’t use virtual threads.',
    ],
  },
  'mod-14': {
    points: [
      'Java 11: var, HttpClient, String helpers, single-file launch.',
      'Java 17: switch expressions, text blocks, records, pattern matching for instanceof, sealed classes.',
      'Java 21: virtual threads, pattern matching for switch, record patterns, sequenced collections.',
      'Java 25: FFM (final in 22), stream gatherers, scoped values, compact headers, compact source files.',
    ],
    followUps: [
      'Give real examples — e.g. records for DTOs, virtual threads for I/O-heavy services — and the measured benefit.',
      'Upgrade dependencies and build tools, fix JDK-internal access and javax → jakarta, then adopt features gradually.',
    ],
  },
  'mod-15': {
    points: [
      'Arrow labels (case X ->) never fall through.',
      'A switch can be an expression that yields a value; yield returns from block cases.',
      'Switch expressions must be exhaustive, so a missing enum constant fails to compile.',
      'Combine multiple labels: case SAT, SUN -> “weekend”.',
    ],
    followUps: [
      'The compiled switch throws a MatchException (IncompatibleClassChangeError before 21) for the unknown constant.',
      'Case labels can be type and record patterns with guards, so one switch handles types and values.',
    ],
  },
  'mod-16': {
    points: [
      'if (obj instanceof String s) tests and binds in one step — no cast.',
      'Flow scoping: s exists only where the compiler can prove the match succeeded.',
      'It also works after a negative check: if (!(o instanceof Point p)) return; then use p.',
      'It makes equals() cleaner: o instanceof Point p && x == p.x.',
    ],
    followUps: [
      'When you check many types — a switch is clearer and, with sealed types, exhaustive.',
      'You can destructure in the test: if (o instanceof Point(int x, int y)).',
    ],
  },
  'mod-17': {
    points: [
      'Helpful NPE messages (JEP 358) say exactly what was null, e.g. “because user.getAddress() is null”.',
      'Objects.requireNonNull, requireNonNullElse, isNull and nonNull handle nulls cleanly.',
      'Return empty collections and Optional instead of null.',
      'Validate at boundaries and annotate nullability.',
    ],
    followUps: [
      'JSpecify standardises nullness annotations so tools and Kotlin interop agree on what can be null.',
      'For programmer errors such as an invalid argument — failing fast beats spreading null further.',
    ],
  },
  'mod-18': {
    points: [
      'Java 11: isBlank, lines, strip (stripLeading, stripTrailing), repeat.',
      'Java 12: indent and transform; Java 15: formatted and stripIndent.',
      'strip is Unicode-aware, unlike trim.',
      'Prefer the new methods over hand-rolled helpers.',
    ],
    followUps: ['isEmpty checks length 0; isBlank also treats whitespace-only strings as blank.', 'trim removes only characters ≤ U+0020; strip uses Character.isWhitespace, covering Unicode spaces.'],
  },
  'mod-19': {
    points: [
      'Date and Calendar are mutable, not thread-safe and confusing (0-based months).',
      'java.time types are immutable: Instant for timestamps, LocalDate/LocalDateTime without a zone, ZonedDateTime with a region zone.',
      'OffsetDateTime has a fixed offset; Duration is time-based and Period date-based.',
      'DST bugs come from mixing local times with zones; inject a Clock for testing.',
    ],
    followUps: [
      'As timestamptz (UTC instants), and convert to the user’s zone only for display.',
      'It doesn’t exist — ZonedDateTime moves it forward (to 03:30) using the gap’s offset.',
    ],
  },
  'mod-20': {
    points: [
      'A record pattern deconstructs a record into its components: case Point(int x, int y).',
      'Patterns nest: case Line(Point(var x1, var y1), Point p2).',
      'With sealed types, switches over record patterns are checked for exhaustiveness.',
      'Nested patterns don’t match null components.',
    ],
    followUps: [
      'A type pattern tests the type and binds the whole object; a record pattern also extracts its components.',
      'Planned deconstructors would let ordinary classes declare how they break into components for patterns.',
    ],
  },
  'mod-21': {
    points: [
      'Type patterns in switch: case Circle c -> ….',
      'Guards add conditions: case Circle c when c.r() > 10 ->.',
      'Dominance: a more general pattern before a more specific one is a compile error.',
      'null needs an explicit case null, otherwise NPE; sealed types give exhaustiveness.',
    ],
    followUps: [
      'The compiler adds a synthetic default that throws MatchException.',
      'Primitive patterns are previewed in recent JDKs (JEP 455/488); historically patterns covered only reference types.',
    ],
  },
  'mod-22': {
    points: [
      'Virtual threads are lightweight threads run by the JVM on a few carrier threads; blocking unmounts them.',
      'Create them with Thread.ofVirtual().start(...) or Executors.newVirtualThreadPerTaskExecutor().',
      'Good fit: I/O-bound work with many concurrent tasks — millions are possible.',
      'Not a fit: CPU-bound work; and don’t pool them.',
    ],
    followUps: [
      'The virtual thread can’t unmount, blocking its carrier — during native calls, and in synchronized before JDK 24.',
      'jcmd Thread.dump_to_file (JSON or text) lists them, grouped by container; classic jstack shows mainly platform threads.',
    ],
  },
  'mod-23': {
    points: [
      'The compact canonical constructor validates and normalises inputs before the fields are set.',
      'Make defensive copies (List.copyOf) for mutable components.',
      'You can add methods, static factories, and implement interfaces.',
      'Jackson and Bean Validation support records; JPA entities don’t (use records for projections).',
    ],
    followUps: [
      'They serialise their components, and deserialisation always goes through the canonical constructor.',
      'Yes — records can implement any interface, including ones with default methods.',
    ],
  },
  'mod-24': {
    points: [
      'java.net.http.HttpClient (Java 11) supports HTTP/2, sync and async calls, and WebSockets.',
      'Reuse one client — it holds connection pools and threads.',
      'Set connect and request timeouts, and an executor if needed.',
      'In Spring apps, RestClient or WebClient wrap it with conversion and observability.',
    ],
    followUps: ['send with HttpResponse.BodyHandlers.ofFile(path) so it streams straight to disk.', 'Wrap send in a retry loop with backoff, or use Resilience4j Retry, only for idempotent requests.'],
  },
  'mod-25': {
    points: [
      'Default methods let interfaces evolve without breaking implementations.',
      'Static methods hold helpers; private methods share code between defaults.',
      'Conflict rules: a class method wins, then the more specific interface; otherwise it’s ambiguous and you must override.',
      'Call a specific default with Interface.super.method().',
    ],
    followUps: [
      'Class methods always win, so it would never be used — the language forbids it to avoid confusion.',
      'Interfaces for capabilities and multiple inheritance of behaviour; abstract classes when you need state or constructors.',
    ],
  },
  'mod-26': {
    points: [
      '_ (JEP 456, final in Java 22) marks a variable or pattern you intentionally don’t use.',
      'Allowed in catch params, lambda params, for loops, try-with-resources and patterns.',
      'It documents intent and avoids unused-variable warnings.',
      'Unnamed patterns ignore record components: case Point(var x, _).',
    ],
    followUps: [
      'case Circle _, Square _ shares one body without binding names — multiple bound patterns in one case aren’t allowed.',
      'To prepare it for this feature — _ became a reserved keyword as an identifier.',
    ],
  },
  'mod-27': {
    points: [
      'JEP 512 (Java 25): write void main() as an instance method in a compact source file without a class declaration.',
      'Launch without compiling: java Hello.java (multi-file programs since Java 22).',
      'Good for scripts, teaching and prototypes.',
      'It’s still regular Java — move to a normal project when it grows.',
    ],
    followUps: [
      'It looks for a static main(String[]), then main(), then instance versions, preferring the String[] form.',
      'An interactive REPL to test snippets, APIs and expressions instantly.',
    ],
  },
  'mod-28': {
    points: [
      'Data-oriented programming: immutable records as data, sealed types for alternatives, functions with switch for behaviour.',
      'It’s the expression problem: data-oriented makes new operations easy; OO polymorphism makes new types easy.',
      'Fits parsers, events, results and protocols — closed sets of shapes.',
      'Classic OO fits when new types keep appearing and each owns its behaviour.',
    ],
    followUps: [
      'Adding a case breaks compilation everywhere it isn’t handled — the compiler gives you the to-do list.',
      'A sealed Event interface with record events, and a fold/switch that applies each event to the aggregate state.',
    ],
  },
  'mod-29': {
    points: [
      'JEP 513 (Java 25): statements can run before super() or this() in a constructor.',
      'In the prologue you can’t use this, but you may validate arguments and assign fields.',
      'Assigning fields before super matters when the superclass calls overridable methods — subclass fields are no longer default values.',
      'Result: cleaner validation without static helper tricks.',
    ],
    followUps: [
      'To make sure the object’s superclass part is initialised before anything uses it.',
      'Records already have compact constructors; a non-canonical record constructor can now run code before calling this(...).',
    ],
  },
  'mod-30': {
    points: [
      'import module java.base; (JEP 511, Java 25) imports all packages exported by a module.',
      'Handy for scripts and teaching, where you want many APIs quickly.',
      'Ambiguous simple names (like List from java.util and java.awt) need a single-type import.',
      'It doesn’t require your code to be a module.',
    ],
    followUps: [
      'Single-type imports shadow both; package wildcard imports take precedence over module imports for clashing names.',
      'Modules that require yours also read the transitive dependency — needed when it appears in your API.',
    ],
  },
  'mod-31': {
    points: [
      'Problem: final fields need eager initialisation; lazy fields lose JIT constant folding.',
      'StableValue (JEP 502, preview in Java 25) is set at most once, lazily and thread-safely.',
      'After it’s set, the JIT can constant-fold it like a final field.',
      'Caveat: it’s still a preview API.',
    ],
    followUps: [
      'Replacing reads of values known never to change with the value itself, enabling further optimisation.',
      'Pass --enable-preview to the compiler (maven-compiler-plugin compilerArgs) and to Surefire and runtime JVM args.',
    ],
  },
  'mod-32': {
    points: [
      'The Vector API expresses SIMD operations in Java without native code.',
      'It compiles to CPU vector instructions (AVX, NEON) and falls back gracefully.',
      'Use it for numeric hot loops — dot products, image or ML kernels — when auto-vectorisation fails.',
      'It’s still an incubator API; measure with JMH.',
    ],
    followUps: [
      'Vectors should be value classes so they can be scalarised; the API is waiting for Valhalla.',
      'Use -XX:+PrintAssembly with hsdis, or JMH’s perfasm profiler.',
    ],
  },
  'mod-33': {
    points: [
      'Breaks: removed Java EE modules (JAXB, JAX-WS), javax → jakarta, strong encapsulation of internals.',
      'Also removed or changed APIs and behaviour changes (default GC, TLS, locale data).',
      'Plan: upgrade build tooling and libraries first, then the JDK, then run full tests.',
      'Automate with OpenRewrite and jdeps; roll out gradually.',
    ],
    followUps: [
      'Recipes for upgrades like javax → jakarta, Spring Boot versions, deprecated APIs and JUnit 4 → 5.',
      'jdeps --jdk-internals, plus runtime warnings with --illegal-access logging on older JDKs.',
    ],
  },
  'mod-34': {
    points: [
      'Object headers were 12 bytes (mark word plus compressed class pointer).',
      'Compact object headers (Project Lilliput, JEP 519, product in Java 25) shrink them to 8 bytes.',
      'Smaller objects mean 10–20% less heap for typical apps and better cache use.',
      'Enable with -XX:+UseCompactObjectHeaders after testing.',
    ],
    followUps: [
      'Locking moved to lightweight locking and side tables, so the mark word no longer has to hold displaced headers.',
      'Lilliput aims to shrink headers further, toward 4 bytes.',
    ],
  },
  'mod-35': {
    points: [
      'Threat: attackers can record encrypted traffic today and decrypt it later with quantum computers.',
      'The JDK added ML-KEM (key encapsulation) and ML-DSA (signatures), plus KEM and KDF APIs.',
      'Adopt hybrid key exchange (classical plus PQC) first.',
      'Build crypto agility so algorithms can be swapped by configuration.',
    ],
    followUps: [
      'Recorded traffic can be decrypted later, while signatures only need to resist forgery at verification time.',
      'Algorithms are configured, not hard-coded, with inventory and tests so you can rotate them quickly.',
    ],
  },
  'mod-36': {
    points: [
      'Preview features are complete language, JVM or API features that aren’t permanent yet.',
      'They need --enable-preview at compile and run time, tied to that exact JDK version.',
      'Incubator modules are experimental APIs in jdk.incubator.* packages.',
      'Use them in experiments and internal tools, not in long-lived production code.',
    ],
    followUps: [
      'Maven: compilerArgs --enable-preview plus Surefire argLine; Gradle: options.compilerArgs and jvmArgs for tests and run.',
      'Its API shape kept changing based on feedback (joiners, policies) before it was finalised.',
    ],
  },
  'mod-37': {
    points: [
      'Every object has identity and a header, so data is scattered behind pointers.',
      'Value classes (JEP 401) give up identity, so the JVM can flatten them into arrays and fields and scalarise them.',
      'Later: null-restricted types and generics over primitives and values.',
      'Today: use immutable records and primitive arrays to be ready.',
    ],
    followUps: [
      'A flattened value needs a representation for null; null-restricted types avoid that, enabling full flattening.',
      'Integer becomes a value class, so synchronizing on it fails (warnings already exist).',
    ],
  },
  'mod-38': {
    points: [
      'Tools relied on ASM, which lags behind new class-file versions.',
      'The Class-File API (JEP 484, Java 24) lets you parse, generate and transform class files in the JDK.',
      'It models a class as elements, with transforms that copy and modify them.',
      'Frameworks and agents can track new Java versions without waiting for ASM.',
    ],
    followUps: [
      'It registers a ClassFileTransformer via Instrumentation and rewrites bytes as classes load.',
      'They need type information at every branch target, which requires simulating the whole method.',
    ],
  },
  'mod-39': {
    points: [
      'Adding a permitted subtype breaks consumers’ exhaustive switches at compile time.',
      'Already-compiled code throws MatchException when it meets the new type.',
      'So treat a published sealed hierarchy as genuinely closed.',
      'For evolving APIs add an escape hatch (an Unknown or Other case) or keep sealing internal.',
    ],
    followUps: [
      'Same: recompiled exhaustive switches fail to compile, and old code throws at runtime for the new constant.',
      'Use versioned schemas with an “unknown” case, so consumers can ignore event types they don’t understand.',
    ],
  },
  'mod-40': {
    points: [
      'Pattern switches compile to invokedynamic with SwitchBootstraps, not chains of instanceof.',
      'Indy lets the JVM pick and change the dispatch strategy at runtime.',
      'In practice they perform about like hand-written instanceof chains, sometimes better.',
      'Advice: write the clearest switch; don’t micro-optimise.',
    ],
    followUps: [
      'The bootstrap finds candidate cases by type; guards are evaluated in the switch body, falling through to the next case if false.',
      'String switch predates indy (Java 7) and compiles to a hashCode switch plus equals checks.',
    ],
  },
  'mod-41': {
    points: [
      'Records replace @Value-style immutable data classes.',
      'They don’t fit mutable classes, JPA entities, inheritance, or builder-heavy APIs.',
      'Lombok adds a compiler plugin with tooling risk on upgrades.',
      'Pragmatic: records for data carriers, Lombok only where records can’t go.',
    ],
    followUps: [
      'Write a static nested builder (or generate one with RecordBuilder) that calls the canonical constructor.',
      'IDs change after persisting and proxies differ by class, so equals and hashCode must be based on a stable business key.',
    ],
  },
  'mod-42': {
    points: [
      'java.util.Random is thread-safe but contends under load, and it’s predictable.',
      'ThreadLocalRandom gives fast per-thread randomness.',
      'SecureRandom is required for security — tokens, keys, salts.',
      'Java 17 added the RandomGenerator interface (JEP 356) with splittable and jumpable algorithms; SplittableRandom suits parallel work.',
    ],
    followUps: [
      'At least 128 bits (16 bytes) from SecureRandom, then encoded.',
      'It’s a linear congruential generator with a 48-bit seed; a couple of outputs reveal the state.',
    ],
  },
  'mod-43': {
    points: [
      'JShell (Java 9): a REPL for trying code.',
      'The source launcher runs java File.java (Java 11; multi-file in 22).',
      'jwebserver (Java 18) serves static files for quick tests.',
      'Diagnostics: jcmd, JFR, jstack, jdeps.',
    ],
    followUps: [
      'jdeps finds dependencies on JDK internals and removed modules, and helps generate module-info.',
      'jcmd talks to a running JVM: thread and heap dumps, JFR control, native memory, flags and GC — one tool for all.',
    ],
  },
};
