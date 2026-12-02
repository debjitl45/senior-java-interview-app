import type { BriefMap } from './types';

export const TESTING_BRIEFS: BriefMap = {
  'tst-1': {
    points: [
      'Coverage measures which lines ran, not whether behaviour was checked — and these bugs lived in the seams between components.',
      'Pyramid: a broad base of fast unit tests, a middle of integration tests, a thin tip of end-to-end tests.',
      'This suite is an ice-cream cone: heavy, slow end-to-end tests and mocks that hide integration bugs.',
      'Test real boundaries (DB, HTTP, messaging) with integration and contract tests; judge the suite by escaped defects.',
    ],
    followUps: [
      'Whether tests actually fail when the code is wrong — it plants bugs and checks that some test catches each one.',
      'When many services evolve independently: contracts check each pair quickly without a fragile shared environment.',
      'Parallelise and shard, reuse Spring contexts and containers, move slow end-to-end checks down the pyramid, and run only affected tests.',
    ],
  },
  'tst-2': {
    points: [
      'Doubles: dummy (unused), stub (canned answers), spy (records calls), mock (verifies interactions), fake (working simplified implementation).',
      'This suite is brittle because it verifies implementation structure — every refactor breaks it.',
      'Verify interactions only for commands at boundaries (an email sent, an event published); assert state for queries.',
      'Don’t mock value objects, types you don’t own, or the database — use real objects, fakes or Testcontainers.',
    ],
    followUps: [
      'When many tests share the dependency and real behaviour matters, like an in-memory repository — it’s simpler and refactor-proof.',
      'You encode assumptions about behaviour you don’t control; wrap it in your own adapter and test that against the real thing.',
      'Inject a java.time.Clock and pass a fixed or controllable one in tests.',
    ],
  },
  'tst-3': {
    points: [
      'H2 “compatibility mode” differs in types, SQL features, semantics and optimiser — tests pass, production fails.',
      'Testcontainers runs your real database (and brokers) in Docker for tests.',
      'Keep it fast: one container per JVM (singleton), reusable containers, migrate once, clean state cheaply, reuse the Spring context.',
      'Run in parallel where state is isolated.',
    ],
    followUps: [
      'The cache key is the full test configuration: classes, profiles, properties, mock beans, context customisers.',
      'Rollback is fast but hides commit-time behaviour (constraints, triggers, flush); truncation tests real commits but costs more.',
      'Start a Kafka container, produce a real message, and wait with Awaitility for the consumer’s side effect.',
    ],
  },
  'tst-4': {
    points: [
      'sleep() guesses: too short is flaky, too long is slow — and it hides real races.',
      'Best: make the boundary synchronous in tests by injecting a same-thread executor.',
      'Otherwise await a real signal (latch, future) or poll a condition with a timeout (Awaitility); control time with a fake clock.',
      'Find real concurrency bugs with jcstress and stress tests, and capture thread dumps on timeouts.',
    ],
    followUps: [
      'It runs small concurrent actors millions of times across varied timings and classifies the outcomes; it shows bugs exist but can’t prove their absence.',
      'Take an Executor in the constructor: a thread pool in production, a direct (same-thread) executor in tests.',
      'Thread dumps, logs, the test’s seed and environment details.',
    ],
  },
  'tst-5': {
    points: [
      'Spring caches application contexts keyed on the full test configuration and reuses them across tests.',
      'Each distinct set of @MockBean (@MockitoBean) changes that key and forces a new, slow context.',
      'Use slices — @WebMvcTest, @DataJpaTest, @JsonTest — that load only what’s needed.',
      'Standardise mock setups in shared base configs, and keep a few full @SpringBootTests.',
    ],
    followUps: [
      'Configuration classes, initializers, active profiles, property sources, context customisers such as mock beans, and the parent context.',
      'Each test runs in a transaction that rolls back, so flush-time constraint violations and commit behaviour never show up.',
      'To test the real HTTP stack: filters, security, serialisation, server config, or clients calling over the network.',
    ],
  },
  'tst-6': {
    points: [
      'Example tests only check the cases you thought of.',
      'Property-based testing (jqwik) states invariants that hold for all inputs and generates hundreds of cases — round trips, idempotence, model oracles.',
      'Mutation testing (PIT) changes your code and checks that tests fail — it measures test strength.',
      'Run properties on core logic in CI, and mutation testing on critical modules or changed code.',
    ],
    followUps: [
      'When a property fails, the tool reduces the input to the smallest failing case, making the bug obvious.',
      'Mutants that change results but survive — the code runs in tests, but no assertion checks that result.',
      'Start from the current score, gate only new or changed code, and raise it gradually.',
    ],
  },
  'tst-7': {
    points: [
      'End-to-end tests check one path through the whole system — slow, flaky, and late.',
      'In consumer-driven contracts, each consumer records what it needs and the provider verifies every consumer’s contract.',
      'It tests the interface agreement, not the provider’s business behaviour.',
      'Gate deploys with a broker check (“can I deploy?”) so incompatible versions never ship.',
    ],
    followUps: [
      'The broker records which versions run in each environment and checks the new version against all their verified contracts.',
      'Consumers define expected message contents, and the provider verifies it produces matching messages — no HTTP involved.',
      'Support both versions for a while, move consumers one by one, and remove the old once all contracts are updated.',
    ],
  },
  'tst-8': {
    points: [
      'Name tests after behaviour, not methods: “rejects expired card”.',
      'Arrange-Act-Assert, one behaviour per test, with meaningful assertions.',
      'Test through the public API; avoid shared mutable fixtures and logic in tests.',
      'Keep tests deterministic, treat test code like production code, and delete tests that no longer earn their keep.',
    ],
    followUps: [
      'Rarely — it usually means a hidden class wants extracting and testing on its own.',
      'Each test states only the fields it cares about; defaults cover the rest, so changes don’t ripple.',
      'When it tests implementation details, duplicates other coverage, or costs more than it protects.',
    ],
  },
  'tst-9': {
    points: [
      'Testing in production is about making changes reversible and observable.',
      'Shadow traffic runs the new path in parallel on real requests with zero user risk.',
      'Feature flags separate deploy from release; canaries send a small slice with automated analysis.',
      'It needs SLIs, SLOs, structured logs and dashboards per version, plus blast-radius controls.',
    ],
    followUps: [
      'Compare normalised outputs, ignore fields expected to differ, or compare statistical properties instead.',
      'Error rate, latency percentiles, saturation and key business metrics, compared against a baseline running the same traffic.',
      'If the canary burns budget fast, stop; with plenty of budget left, keep going.',
    ],
  },
  'tst-10': {
    points: [
      'Hand-rolled benchmarks lie: no warm-up, dead-code elimination, constant folding, OSR and profile pollution.',
      'JMH handles forked JVMs, warm-up iterations, Blackholes and statistics.',
      'Microbenchmarks answer narrow questions; load tests measure the whole system under realistic traffic.',
      'Load-test properly: open-model arrival rates, realistic data, and percentiles.',
    ],
    followUps: [
      'A closed-loop tool stops sending while the system stalls, so slow periods are under-recorded and latencies look far better than reality.',
      'Each benchmark runs in a fresh JVM, so the JIT profile isn’t shaped by other benchmarks.',
      'To find where time goes in a real application under load — profiles, not micro-comparisons.',
    ],
  },
  'tst-11': {
    points: [
      'JUnit 5 = Platform (launcher) + Jupiter (new API) + Vintage (runs JUnit 4 tests).',
      'Lifecycle: @BeforeAll/@AfterAll, @BeforeEach/@AfterEach — a new test instance per method by default.',
      'Useful: @DisplayName, @Nested, @ParameterizedTest, assertThrows, assertAll, @Tag, @Timeout.',
      'Extensions (@ExtendWith) replace JUnit 4 runners and rules.',
    ],
    followUps: [
      'They implement callback interfaces (before/after, parameter resolution, exception handling) and are registered with @ExtendWith.',
      'To share expensive setup across tests in a class, or to use non-static @BeforeAll.',
    ],
  },
  'tst-12': {
    points: [
      '@ParameterizedTest runs one test method over many inputs.',
      'Sources: @ValueSource, @CsvSource, @EnumSource, @MethodSource, @ArgumentsSource.',
      'Give cases readable names with the name attribute.',
      'Group by behaviour — don’t cram different behaviours into one parameterised test.',
    ],
    followUps: [
      '@EnumSource over all values, asserting each is handled without an exception.',
      'Use jqwik’s @Property with generated inputs and invariants.',
    ],
  },
  'tst-13': {
    points: [
      'Arrange, Act, Assert (Given, When, Then) — one action per test.',
      'Name it after behaviour and expectation, e.g. withdraw_failsWhenBalanceTooLow.',
      'FIRST: fast, independent, repeatable, self-validating, timely.',
      'Keep setup readable with builders and helpers.',
    ],
    followUps: [
      'When they all check one behaviour or outcome, like the fields of one result.',
      'They hide irrelevant defaults so each test shows only the data that matters.',
    ],
  },
  'tst-14': {
    points: [
      'Dummy fills a parameter; stub returns canned answers; fake is a lightweight working version; spy records calls; mock verifies expectations.',
      'Use stubs and fakes for queries; verify mocks only for commands at boundaries.',
      'Over-mocking couples tests to implementation and makes refactoring painful.',
      'Prefer real objects where they are fast and deterministic.',
    ],
    followUps: [
      'Mocks encode your assumptions about someone else’s API; wrap it in your own interface and integration-test the wrapper.',
      'When many tests need realistic behaviour, such as an in-memory repository.',
    ],
  },
  'tst-15': {
    points: [
      'AssertJ’s fluent assertions read like sentences and give much clearer failure messages.',
      'Useful: collection assertions (containsExactly, extracting), assertThatThrownBy, recursive comparison, soft assertions.',
      'Chain several checks on one subject.',
      'Pitfall: forgetting the final assertion call — assertThat(x) alone checks nothing.',
    ],
    followUps: [
      'It compares elements field by field in order, with options to ignore order or fields.',
      'When you want to see every failing field at once, such as checking a DTO mapping.',
    ],
  },
  'tst-16': {
    points: [
      'Kinds: line, branch, and path or condition coverage.',
      'Coverage reliably shows what is untested.',
      'High coverage doesn’t mean the code is tested — assertions may be missing.',
      'Watch coverage on diffs, focus on critical code, and add mutation testing.',
    ],
    followUps: [
      'It checks that tests fail when the code changes, revealing missing assertions coverage can’t see.',
      'High for payments (90%+ branch, plus mutation testing); lower for thin adapters, covered by integration tests.',
    ],
  },
  'tst-17': {
    points: [
      'Red (failing test) → Green (simplest code that passes) → Refactor.',
      'It designs the API from the caller’s side and leaves a regression suite behind.',
      'It shines for logic with clear rules and for bug fixes.',
      'It’s harder for exploratory or UI work; use it pragmatically.',
    ],
    followUps: [
      'Write a test that reproduces the bug and fails, then fix it until it passes.',
      'London mocks collaborators and works outside-in; Chicago uses real objects and tests state, inside-out.',
    ],
  },
  'tst-18': {
    points: [
      'Equivalence partitioning: pick one value per class of inputs that behave the same.',
      'Boundary analysis: test at, just below and just above each edge.',
      'Classic edges: null, empty, one element, max values, overflow, Unicode, time zones.',
      'Clarify requirements at the boundaries — they are often ambiguous.',
    ],
    followUps: [
      'Generators favour edge values and shrinking narrows failures down to the exact boundary.',
      'DST transitions, leap years and days, month ends, time zones, and midnight.',
    ],
  },
  'tst-19': {
    points: [
      'Don’t call now() directly — inject a java.time.Clock.',
      'Tests use Clock.fixed or a mutable test clock.',
      'Test the tricky moments: midnight, month end, leap day, DST transitions.',
      'Advance time explicitly instead of sleeping, and define the time-zone semantics clearly.',
    ],
    followUps: [
      'Declare a Clock bean (Clock.systemUTC()) and override it in tests with a fixed clock.',
      'Fix the clock around the transition in the relevant zone and assert the chosen rule (skip, shift or run once).',
    ],
  },
  'tst-20': {
    points: [
      'Calling controller methods directly misses mapping, validation, serialisation and error handling.',
      'Use @WebMvcTest with MockMvc for slice tests.',
      'Add a few full-stack tests with a real server and HTTP client.',
      'Spring 6.2 adds MockMvcTester with AssertJ-style assertions.',
    ],
    followUps: [
      'spring-security-test: @WithMockUser or jwt() request post-processors, asserting 401, 403 and 200.',
      'MockMvc runs without a network or real server; a real HTTP test covers the server, filters and actual networking.',
    ],
  },
  'tst-21': {
    points: [
      'H2 isn’t your database — use Testcontainers with the real one.',
      'Tests roll back and may never flush, so constraint violations and generated SQL go unchecked.',
      'The first-level cache and open transaction hide lazy-loading problems.',
      'Flush and clear explicitly, and test custom queries, constraints and mappings.',
    ],
    followUps: [
      'Reuse one container across the suite, cache Spring contexts, and run in parallel.',
      'Load the same entity in two transactions, update both, and assert the second commit fails.',
    ],
  },
  'tst-22': {
    points: [
      'Causes: timing and sleeps, test order dependence, time and randomness, concurrency, external dependencies, unordered collections.',
      'Measure flakiness, quarantine flaky tests, and reproduce them by rerunning with the same seed.',
      'Fix the root cause — never just add retries.',
      'Prevent it with deterministic design and by tracking flaky rates.',
    ],
    followUps: [
      'Run tests in random order and in isolation, and compare the results.',
      'When it reflects a real race or timing assumption that could also happen in production.',
    ],
  },
  'tst-23': {
    points: [
      'An Object Mother provides named, ready-made objects (aValidCustomer()).',
      'A Test Data Builder has sensible defaults and lets each test override fields.',
      'Combine them: mothers return pre-configured builders.',
      'Each test sets only the data relevant to its assertion, and defaults stay valid.',
    ],
    followUps: [
      'Annotation processors or libraries such as Instancio, or IDE generation.',
      'Have builders produce valid objects by default and test that with the real validator.',
    ],
  },
  'tst-24': {
    points: [
      'Unit-test the handling logic separately from Kafka.',
      'Test serialisation round trips and schema compatibility.',
      'Integration tests use Testcontainers Kafka with Awaitility.',
      'Cover retries and the DLT, idempotency (duplicate messages), and error handling.',
    ],
    followUps: [
      'Produce several events with the same key and assert they are consumed in order.',
      'Embedded Kafka is faster and simpler; Testcontainers is closer to production.',
    ],
  },
  'tst-25': {
    points: [
      'WireMock runs a real HTTP server with stubbed responses.',
      'Test success, error codes, slow responses (timeouts) and faults such as reset connections.',
      'Verify retries, circuit breakers and error mapping in the client.',
      'Keep stubs honest with contract tests or recordings.',
    ],
    followUps: [
      'Generate stubs from provider contracts (Spring Cloud Contract, Pact) or record real traffic periodically.',
      'Stub repeated failures, assert the breaker opens and short-circuits, then that it recovers.',
    ],
  },
  'tst-26': {
    points: [
      'Mockito’s inline mock maker can mock final classes and static methods.',
      'Needing it usually signals global, hard-wired dependencies.',
      'Better: inject dependencies — a Clock, an interface wrapper.',
      'Acceptable for legacy code or code you don’t own, as a temporary step.',
    ],
    followUps: [
      'It uses an instrumentation agent to rewrite class bytecode at runtime.',
      'A place where you can change behaviour without editing the code there, such as an injectable dependency.',
    ],
  },
  'tst-27': {
    points: [
      'Approval testing captures output, has a human approve it, and later compares against it.',
      'Good for complex outputs (reports, JSON) and characterisation tests on legacy code.',
      'Scrub non-deterministic fields such as timestamps and ids.',
      'Watch for rubber-stamp approvals; combine with targeted assertions.',
    ],
    followUps: [
      'Capture current outputs for many inputs, refactor, and verify nothing changed.',
      'Replace them with placeholders using scrubbers or regexes before comparing.',
    ],
  },
  'tst-28': {
    points: [
      'Most bugs are missing denials, so test the negative cases.',
      'Cases: unauthenticated, wrong role, right role but wrong owner, and the allowed case.',
      'Use Spring Security test support (@WithMockUser, jwt()).',
      'Make it systematic with a matrix test over endpoints and roles.',
    ],
    followUps: [
      'Enumerate every mapped endpoint at test time and fail if any is missing from the matrix.',
      'Often 404, to avoid revealing existence — but be consistent.',
    ],
  },
  'tst-29': {
    points: [
      'Run all migrations from scratch, and upgrade from the current production version.',
      'Check operational safety: lock behaviour, duration and transactional DDL.',
      'Ensure compatibility with rolling deploys: the previous app version must work with the new schema.',
      'Use expand–contract for breaking changes.',
    ],
    followUps: [
      'Add a new column, dual-write, backfill, switch reads, then drop the old column later.',
      'In small batches with throttling, idempotent and resumable, outside the main migration.',
    ],
  },
  'tst-30': {
    points: [
      'ArchUnit writes architecture rules as unit tests: layer dependencies, naming, cycles.',
      'Examples: controllers mustn’t access repositories; no package cycles.',
      'In existing codebases, freeze current violations and block only new ones.',
      'Alternatives: build modules, Spring Modulith.',
    ],
    followUps: [
      'When you want the compiler to enforce boundaries and gain build isolation.',
      'Modulith verifies module boundaries by package convention and adds event and documentation support.',
    ],
  },
  'tst-31': {
    points: [
      'Fuzzing feeds huge numbers of generated inputs to find crashes, guided by code coverage.',
      'It targets code parsing untrusted input.',
      'Property-based tests check invariants with structured generators; fuzzing explores raw input for crashes.',
      'Jazzer brings coverage-guided fuzzing to Java, with sanitizers; run it continuously.',
    ],
    followUps: [
      'The fuzzer keeps inputs that reach new code paths and mutates them further.',
      'Parsers, deserialisers, file and protocol handling — anything taking untrusted input.',
    ],
  },
  'tst-32': {
    points: [
      'Chaos engineering verifies resilience hypotheses by injecting real failures.',
      'Method: define steady state, state a hypothesis, inject a fault, observe.',
      'Minimise blast radius and have abort conditions.',
      'Tools: Chaos Monkey, Toxiproxy, Litmus, Gremlin; run game days; needs good observability first.',
    ],
    followUps: [
      'Use Toxiproxy in Testcontainers to cut or slow the connection and assert the behaviour.',
      'SLO breaches, error rate or latency thresholds, or customer impact — stop immediately.',
    ],
  },
  'tst-33': {
    points: [
      'Coordinated omission: closed-model tools stop sending when the system stalls, hiding the slow periods.',
      'Fix with an open model at a fixed arrival rate, and correct the latency.',
      'Be realistic: workload model, data, production-like environment; run load, stress, soak and spike tests.',
      'Report percentiles and system metrics.',
    ],
    followUps: [
      'Increase load step by step until latency or errors rise sharply — the knee of the curve.',
      'Throughput is all requests handled; goodput is the ones completed successfully within the SLO.',
    ],
  },
  'tst-34': {
    points: [
      'Ordinary tests rarely hit rare interleavings or memory reordering.',
      'jcstress runs concurrent actors millions of times and records outcomes.',
      'You classify outcomes as acceptable, interesting or forbidden.',
      'Complement it with thread sanitizer-style tools, stress tests and code review.',
    ],
    followUps: [
      'Outcomes where one thread sees a stale or reordered value, which volatile would forbid.',
      'x86’s total store order reorders very little, so bugs that need weaker ordering appear on ARM, not x86.',
    ],
  },
  'tst-35': {
    points: [
      'Measure first: find the slowest tests and phases.',
      'Faster tests: slices, a reused context cache, reused Testcontainers.',
      'Run less: build caching and test impact analysis.',
      'Run in parallel and shard; keep a culture of fixing slow tests.',
    ],
    followUps: [
      'It’s built from the test configuration — classes, profiles, properties, mock beans; any difference creates a new context.',
      'It may skip a test that would have caught a bug; run the full suite regularly as a backstop.',
    ],
  },
  'tst-36': {
    points: [
      'Shared staging suffers contention, drift and unclear ownership.',
      'Alternatives: ephemeral per-PR environments and request-level isolation (sandboxes).',
      'Contract tests reduce the need for full environments.',
      'Balance it with testing in production via flags and canaries.',
    ],
    followUps: [
      'Seed scripts with synthetic data, or anonymised production subsets.',
      'A header marks test requests, and the mesh routes them to the test version of a service.',
    ],
  },
  'tst-37': {
    points: [
      'Deterministic simulation runs an entire distributed system in one process.',
      'Every source of nondeterminism — time, network, randomness, scheduling — is controlled.',
      'Failures can then be replayed exactly from a seed; “buggify” injects faults.',
      'In Java: inject clocks, schedulers and network interfaces, and run on a single thread.',
    ],
    followUps: [
      'Jepsen tests real systems with real faults from outside; simulation controls everything inside for reproducible runs.',
      'No committed entry is lost, all replicas agree on the order, and there’s at most one leader per term.',
    ],
  },
  'tst-38': {
    points: [
      'Principles: teams own their tests; aim for fast, reliable feedback and safe delivery.',
      'Shape: mostly small tests, plus integration and consumer-driven contract tests, and few end-to-end tests.',
      'Platform support: shared tooling, Testcontainers, contract broker, CI.',
      'Roll out incrementally, with progressive delivery and metrics.',
    ],
    followUps: [
      'Start with a painful integration, show it catches real breakages, and make it easy with templates.',
      'Lead time, change failure rate, escaped defects, flaky rate and CI duration.',
    ],
  },
  'tst-39': {
    points: [
      'Verify void methods with verify(mock).method(args).',
      'ArgumentCaptor captures what was sent so you can assert on it.',
      'Stub void methods with doThrow / doAnswer / doNothing.',
      'Verify only at boundaries, with never(), times() and inOrder() where they matter.',
    ],
    followUps: [
      'Use a real transaction in an integration test and assert the listener ran only after commit — and not on rollback.',
      'A mock is a full stand-in returning defaults; a spy wraps a real object and calls real methods unless stubbed.',
    ],
  },
  'tst-40': {
    points: [
      'Feathers’ algorithm: find change points and test points, break dependencies, write tests, then change and refactor.',
      'Characterisation tests capture what the code does today.',
      'Create seams: extract and override, parameterise the constructor, wrap static calls.',
      'Under deadline, sprout a new method or class for the new code and test that.',
    ],
    followUps: [
      'Write the new logic in a new, tested class and call it from the legacy code — useful when the old class can’t be tested.',
      'Don’t test it whole: find the part you’re changing, break dependencies around it, and split responsibilities gradually.',
    ],
  },
};
