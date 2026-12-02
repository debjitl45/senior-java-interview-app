import type { BriefMap } from './types';

export const STREAMS_BRIEFS: BriefMap = {
  'str-1': {
    points: [
      'Intermediate operations only describe a pipeline; nothing runs until a terminal operation.',
      'Elements flow one at a time through the whole chain, not stage by stage.',
      'Short-circuiting ops (findFirst, anyMatch, limit) stop as soon as they have an answer.',
      'count() can skip map() entirely when the size is known — so never rely on side effects in lambdas.',
    ],
    followUps: [
      'A stream is a one-shot traversal that may consume its source (I/O, generators); an Iterable can make a fresh iterator each time.',
      'The source mustn’t be modified during the pipeline; doing so can throw ConcurrentModificationException or give undefined results.',
      'takeWhile stops at the first failing element; filter keeps checking every element.',
    ],
  },
  'str-2': {
    points: [
      'groupingBy(classifier, downstream) composes: counting(), mapping(), summingInt(), maxBy() and more.',
      'partitioningBy splits by a predicate and always contains both true and false keys.',
      'toMap is wrong when keys can repeat (it throws without a merge function) or values can be null (NPE).',
      'For one-to-many groupings, use groupingBy instead of toMap.',
    ],
    followUps: [
      'teeing feeds every element to two collectors and merges their results — e.g. min and max in one pass.',
      'It collects into one shared ConcurrentHashMap instead of merging per-thread maps; it’s fast only on unordered streams.',
      'Callers can rely on both keys without null checks, even if one partition is empty.',
    ],
  },
  'str-3': {
    points: [
      'Parallel streams share the common ForkJoinPool, so blocking I/O there starves everything else in the JVM.',
      '50 elements is far too few — splitting and merging cost more than the work.',
      'Parallel wins only for CPU-bound, independent work on a splittable source with a cheap merge and no order dependence.',
      'Rough NQ model: elements × cost per element should exceed about 10,000; always measure.',
    ],
    followUps: [
      'Submit the stream from inside your own pool (pool.submit(() -> list.parallelStream()…)); it relies on an implementation detail.',
      'Without order it can write into one concurrent map directly instead of merging maps in order.',
      'It lets a blocking task tell the ForkJoinPool to add a compensating thread; for I/O, virtual threads or a dedicated executor are simpler.',
    ],
  },
  'str-4': {
    points: [
      'Optional is meant for return types that may have no result.',
      'Avoid it as a field or parameter, and never return Optional<List> — return an empty list.',
      'Avoid isPresent() then get(); use map, filter, orElse, orElseGet and orElseThrow.',
      'orElse always evaluates its argument — use orElseGet for expensive defaults.',
    ],
    followUps: [
      'It wasn’t designed as a data holder, so DTOs should use nullable fields or explicit defaults instead.',
      'It turns zero-or-one into a stream, so flatMap(Optional::stream) drops empty results cleanly.',
      'In hot internal code, or where a framework expects nulls — and document it.',
    ],
  },
  'str-5': {
    points: [
      'map is one-to-one; flatMap maps each element to a stream and flattens them — one-to-many.',
      'flatMap closes each inner stream after use.',
      'Use flatMap(Optional::stream) to drop empty Optionals.',
      'mapMulti (Java 16) pushes zero or more elements without creating a stream per element — better when most map to 0 or 1.',
    ],
    followUps: [
      'Inner streams may hold resources such as file lines; closing them prevents leaks.',
      'Since Java 10 flatMap is lazy, so findFirst stops without consuming the whole inner stream (earlier versions weren’t).',
      'Recursive flatMap: node -> Stream.concat(Stream.of(node), node.children().stream().flatMap(this::flatten)).',
    ],
  },
  'str-6': {
    points: [
      'reduce with String + is quadratic — each step copies the whole string.',
      'Mutating shared state inside reduce breaks in parallel.',
      'reduce is for immutable values (sums, max); collect is mutable reduction into a container created per thread.',
      'The accumulator must be associative and non-interfering, and the identity a true identity.',
    ],
    followUps: [
      'Parallel streams combine chunks in any grouping; a non-associative function gives different answers depending on the split.',
      'Normally never — it’s only needed to merge parallel partial results.',
      'It appends to one StringBuilder (StringJoiner) per thread instead of creating new strings.',
    ],
  },
  'str-7': {
    points: [
      'Function, Predicate and friends declare no checked exceptions, so lambdas can’t throw them.',
      'Option 1: handle locally and return a value (default or error result).',
      'Option 2: wrap in an unchecked exception and keep the cause; option 3: a sneaky-throw helper.',
      'Option 4: just use a loop — often clearest. To report all failures, collect results instead of throwing.',
    ],
    followUps: [
      'Checked exceptions don’t compose with generic functional types — it would need a throws type parameter everywhere.',
      'It uses generics to rethrow a checked exception as if unchecked; callers then can’t catch it by type without tricks.',
      'Map each element to a Result, then partition successes and failures and handle errors as data.',
    ],
  },
  'str-8': {
    points: [
      'Stream<Integer> boxes each element, and sum or mapping boxes results — lots of garbage in hot paths.',
      'IntStream, LongStream and DoubleStream work on primitives: mapToInt(...).sum() has no boxing.',
      'Limits: only three specialisations, no generic primitive streams, and sums can overflow.',
      'Lesson: in hot paths, use primitives and measure.',
    ],
    followUps: [
      'Generics can’t take primitives because of erasure; Valhalla aims to allow value and primitive type arguments.',
      'When boxes don’t escape and everything inlines — but that depends on the JIT and isn’t guaranteed.',
      'IntStream.range has no allocation per element; iterating boxed Integers dereferences objects and may unbox — often several times slower.',
    ],
  },
  'str-9': {
    points: [
      'iterate(seed, f) builds each element from the previous one, so it’s ordered and sequential.',
      'generate(supplier) has no relationship between elements.',
      'Infinite streams need limit, takeWhile or a short-circuiting terminal operation.',
      'Fibonacci: iterate a pair; back-off: iterate(100, d -> d * 2).limit(n); random samples: generate.',
    ],
    followUps: [
      'Element n depends on element n − 1, so it can’t be split; generate’s elements are independent.',
      'iterate is ORDERED but not SIZED, so it splits badly; IntStream.range is SIZED and SUBSIZED and splits perfectly.',
      'On an unordered stream it may return any subset of matching elements, not a clean prefix.',
    ],
  },
  'str-10': {
    points: [
      'collect(toList()) loads the whole file into memory.',
      'Files.lines holds an open file handle until the stream is closed.',
      'Use try-with-resources around Files.lines and process lazily — filter and write as you go.',
      'Watch for sorted() or distinct(), which buffer everything.',
    ],
    followUps: [
      'Streams backed by I/O (Files.lines, Files.list, Files.walk, JDBC streams) — they implement onClose; collections don’t.',
      'They have to see every element before emitting anything, so the whole stream is buffered.',
      'Split the file into byte ranges aligned to line boundaries and process ranges in parallel, or use a dedicated batch tool.',
    ],
  },
  'str-11': {
    points: [
      'Lambdas compile to a private method plus an invokedynamic call site linked by LambdaMetafactory — not anonymous classes.',
      'Non-capturing lambdas are created once and reused; capturing ones allocate per evaluation (unless the JIT removes it).',
      'Four method references: static (Integer::parseInt), bound instance (obj::method), unbound instance (String::length), constructor (ArrayList::new).',
      'Prefer method references when they read clearly.',
    ],
    followUps: [
      'It spins a hidden class implementing the interface and returns a factory; later evaluations reuse it.',
      'Captured values are copied into the lambda, so mutability would make the copy and the original disagree.',
      'In a lambda, this is the enclosing instance; in an anonymous class, it’s the anonymous object.',
    ],
  },
  'str-12': {
    points: [
      'Five pieces: supplier (new container per split), accumulator, combiner (merges two containers), finisher, characteristics.',
      'CONCURRENT means one shared container; UNORDERED means order doesn’t matter; IDENTITY_FINISH skips the finisher.',
      'Parallel safety: the combiner must be associative and the result independent of how the stream splits.',
      'Shortcut: Collector.of(supplier, accumulator, combiner, finisher).',
    ],
    followUps: [
      'Normally never in a sequential stream.',
      'With CONCURRENT (and UNORDERED), all threads accumulate into one container and the combiner isn’t used.',
      'Collectors.toList() makes no promise about mutability; Stream.toList() is unmodifiable but allows nulls.',
    ],
  },
  'str-13': {
    points: [
      'A Collection stores data; a Stream is a lazy computation over a source.',
      'Streams can be infinite and are processed on demand.',
      'They’re single-use: after a terminal operation they’re consumed.',
      'Fix reuse by creating a new stream, or keeping a Supplier<Stream>.',
    ],
    followUps: [
      'When results are large or lazy and the caller may stop early — but resources must be closed.',
      'You may get ConcurrentModificationException or undefined results; sources must not be modified during the pipeline.',
    ],
  },
  'str-14': {
    points: [
      'A functional interface has exactly one abstract method, so a lambda can implement it.',
      'The big four: Function<T, R>, Predicate<T>, Consumer<T> and Supplier<T>.',
      'Variants: BiFunction, UnaryOperator, BinaryOperator, plus primitive versions like IntPredicate.',
      'They let you pass behaviour as a value.',
    ],
    followUps: [
      'equals is already implemented by Object, so it doesn’t count as an abstract method.',
      'When you need checked exceptions, extra parameters, or a clearer domain name.',
    ],
  },
  'str-15': {
    points: [
      'In a lambda, this is the enclosing instance; in an anonymous class, it’s the anonymous object.',
      'Lambdas can capture only effectively final locals, and can’t shadow local variables.',
      'Lambdas work only for functional interfaces; anonymous classes can extend classes and hold state.',
      'Lambdas use invokedynamic — non-capturing ones are a single cached instance.',
    ],
    followUps: [
      'Values are captured by copy; allowing mutation would let the copy and the original drift apart.',
      'The body becomes a private method, and invokedynamic with LambdaMetafactory creates the object.',
    ],
  },
  'str-16': {
    points: [
      'Global top 3: sorted(comparing(Employee::salary).reversed()).limit(3).',
      'Per department: groupingBy(dept, collectingAndThen(toList(), l -> l.stream().sorted(...).limit(3).toList())).',
      'For big groups keep a bounded min-heap of size 3 per department instead of sorting everything.',
      'Mention ties and null salaries.',
    ],
    followUps: [
      'Map to distinct salaries, sort descending, skip(1), findFirst().',
      'ROW_NUMBER() or DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC), then filter rank ≤ 3.',
    ],
  },
  'str-17': {
    points: [
      'Collectors.toList(): no guarantee about type or mutability — in practice an ArrayList.',
      'Stream.toList() (Java 16+): unmodifiable, allows nulls.',
      'Collectors.toUnmodifiableList() (Java 10+): unmodifiable, throws on nulls.',
      'Default to Stream.toList(); use collect(toCollection(ArrayList::new)) if you need to mutate.',
    ],
    followUps: [
      'Yes for reading — it’s unmodifiable and safely published once the stream finishes, as long as the elements are thread-safe.',
      'A sorted set of your choice (de-duplicated by compareTo).',
    ],
  },
  'str-18': {
    points: [
      'toMap throws IllegalStateException on duplicate keys — pass a merge function.',
      'It throws NPE on null values.',
      'Result order is undefined — pass a map supplier like LinkedHashMap::new.',
      'For one-to-many relationships use groupingBy instead.',
    ],
    followUps: [
      'Group by key first, then report keys whose group has more than one element.',
      'It collects into one ConcurrentHashMap shared by all threads instead of merging per-thread maps.',
    ],
  },
  'str-19': {
    points: [
      'Static method: Integer::parseInt.',
      'Bound instance method: myService::process — the receiver is captured once.',
      'Unbound instance method: String::toUpperCase — the first parameter becomes the receiver.',
      'Constructor: ArrayList::new. Use them when they read more clearly than a lambda.',
    ],
    followUps: [
      'It can match both static Integer.toString(int) and the instance toString() for a Function<Integer, String>, so the compiler can’t choose.',
      'It captures the current object (this) as the receiver.',
    ],
  },
  'str-20': {
    points: [
      'Map to salaries, distinct(), sort descending, skip(1), findFirst().',
      'Edge cases: fewer than two distinct salaries (empty Optional), ties, nulls.',
      'Sorting is O(n log n).',
      'Generalise to the Nth highest with skip(n − 1).',
    ],
    followUps: [
      'One pass tracking the highest and second highest distinct values.',
      'Find the second-highest salary first, then filter employees with that salary.',
    ],
  },
  'str-21': {
    points: [
      'joining(", ", "[", "]") concatenates efficiently.',
      'summarizingInt or summaryStatistics() gives count, sum, min, max and average in one pass.',
      'counting() returns a Long.',
      'Precision note: use BigDecimal for money, not double averages.',
    ],
    followUps: ['Integer.MAX_VALUE — the identity, since there’s no element.', 'groupingBy(category, summarizingDouble(Item::price)).'],
  },
  'str-22': {
    points: [
      'Approach 1: filter(x -> !seen.add(x)) — fast, but stateful and sequential-only.',
      'Approach 2: groupingBy(identity(), counting()), then keep entries with count > 1.',
      'Approach 2 is pure and parallel-safe; approach 1 is shorter.',
      'Present the grouping version and mention the trade-off.',
    ],
    followUps: [
      'Use a LinkedHashSet for duplicates while scanning in order with a seen-set.',
      'Hash-partition to disk or use an external sort, then find duplicates per partition.',
    ],
  },
  'str-23': {
    points: [
      'Split into words, normalise (lower-case, strip punctuation).',
      'groupingBy(identity(), counting()).',
      'Then sort entries with comparingByValue().reversed(), and limit if you want the top N.',
      'For speed, use merge into a HashMap and a bounded heap for the top N.',
    ],
    followUps: [
      'Process in chunks or parallel workers, merge partial counts (MapReduce style), and keep only the top K.',
      'Put stop words in a HashSet and filter with set.contains — O(1) per word.',
    ],
  },
  'str-24': {
    points: [
      'Encounter order is the source’s defined order (lists are ordered, HashSet isn’t).',
      'findFirst in parallel must respect order, so threads coordinate to find the earliest match.',
      'findAny returns whichever match any thread finds first — cheaper.',
      'unordered() lets operations like distinct and limit skip order bookkeeping.',
    ],
    followUps: [
      'It must keep the first N in encounter order, buffering and coordinating across threads.',
      'No — forEach is unordered in parallel; use forEachOrdered.',
    ],
  },
  'str-25': {
    points: [
      'Stateless operations (map, filter) handle each element alone; stateful ones (sorted, distinct, limit, skip) need context.',
      'sorted() buffers the entire stream — that’s why it OOMs.',
      'distinct() also keeps a set of everything seen.',
      'Fix: avoid a full sort — use a bounded min-heap for top-K, or push the work to the database.',
    ],
    followUps: [
      'Collector.of with a PriorityQueue capped at K, a combiner that merges heaps, and a finisher that sorts.',
      'A point where all upstream elements must arrive before anything continues — like sorted().',
    ],
  },
  'str-26': {
    points: [
      'Predicates combine with and(), or(), negate() and Predicate.not().',
      'Functions combine with andThen() and compose().',
      'Comparators combine with comparing(...).thenComparing(...).reversed() and nullsFirst.',
      'Result: small named rules composed together instead of one giant lambda.',
    ],
    followUps: [
      'Turn each rule into a Specification and combine with and/or, so the filtering runs in SQL.',
      'A predicate that’s always true (x -> true).',
    ],
  },
  'str-27': {
    points: [
      'orElse(expr) always evaluates expr; orElseGet(supplier) only when the Optional is empty.',
      'Useful operations: map, flatMap, filter, or (Java 9), ifPresentOrElse, orElseThrow, stream().',
      'Chain them: user.map(User::address).map(Address::city).orElse("unknown").',
      'Never call get() without checking.',
    ],
    followUps: [
      'It isn’t serialisable, adds an object per field and complicates frameworks — use null internally and Optional in getters.',
      'map wraps the result in an Optional; flatMap expects a function that already returns an Optional and avoids nesting.',
    ],
  },
  'str-28': {
    points: [
      'teeing(c1, c2, merger) runs two collectors over the stream in one pass and merges their results.',
      'Typical uses: min and max together, count and sum for an average.',
      'Limits: exactly two collectors (nest for more), and both see every element.',
      'Clearer than two passes over an expensive source.',
    ],
    followUps: [
      'Supplier creates both containers, the accumulator feeds both, the combiner merges each, and the finisher applies the merger.',
      'summaryStatistics(), or teeing(minBy(...), maxBy(...), ...).',
    ],
  },
  'str-29': {
    points: [
      'Streams shine for declarative transformations: filter, map, group, aggregate.',
      'Loops are better for complex early exits, checked exceptions, index-based logic and mutating local state.',
      'Loops are also easier to debug step by step.',
      'Rule of thumb: use whatever is clearer, then measure hot paths.',
    ],
    followUps: [
      'Use JMH with warm-up, realistic data sizes and Blackholes, and compare several sizes.',
      'Gatherers.windowSliding(n) gives sliding windows as a built-in intermediate operation (Java 24).',
    ],
  },
  'str-30': {
    points: [
      'Stack traces show framework frames; look for your lambda’s line number.',
      'Use the IDE stream debugger, or peek() temporarily.',
      'Make pipelines diagnosable by extracting named methods instead of long inline lambdas.',
      'Break huge pipelines into named intermediate steps.',
    ],
    followUps: [
      'There’s no terminal operation, or it was optimised away (count() on a sized stream skips upstream stages).',
      'Wrap the call and rethrow with the element’s ID in the message (or a custom exception with context).',
    ],
  },
  'str-31': {
    points: [
      'Adding to a shared ArrayList from a parallel forEach loses elements or throws.',
      'Rule: lambdas should be stateless and non-interfering; results come from the terminal operation.',
      'Use collect(toList()) instead of add-in-forEach.',
      'A synchronized list hides the race but serialises the work and scrambles order.',
    ],
    followUps: [
      'Each thread collects into its own container and the combiner merges them pairwise.',
      'The pipeline doesn’t modify its own source while it runs.',
    ],
  },
  'str-32': {
    points: [
      'Parallel groupingBy builds a map per thread and merges them pairwise — merging can dominate.',
      'groupingByConcurrent shares one ConcurrentHashMap, avoiding merges.',
      'It loses encounter order.',
      'Alternatives: pre-aggregate per chunk, or a sequential stream if the data is small.',
    ],
    followUps: [
      'CONCURRENT plus UNORDERED (or an unordered stream).',
      'Reduce each chunk to counts first (e.g. with merge), so fewer, smaller maps get combined.',
    ],
  },
  'str-33': {
    points: [
      'A Supplier defers work until get() — logger.debug(() -> expensive()) builds the message only if needed.',
      'Memoize to compute once and reuse.',
      'Thread-safe memoization: a holder class, double-checked locking with volatile, or a library helper.',
      'Watch out: a memoized failure, or caching state that changes.',
    ],
    followUps: ['Use a ConcurrentHashMap with computeIfAbsent as the cache.', 'StableValue (JDK preview) is set at most once and the JIT can treat it as a constant after that.'],
  },
  'str-34': {
    points: [
      'Collecting everything first defeats laziness and costs memory.',
      'A batching Spliterator wraps the source, pulls N elements in tryAdvance and emits them as a list.',
      'Java 24: Gatherers.windowFixed(n) does this as a built-in.',
      'Alternatives: Guava’s Iterators.partition, or paging at the source.',
    ],
    followUps: [
      'Split the underlying source and batch each split, accepting partial batches at boundaries.',
      'It reports how many elements remain, which the framework uses to decide splitting and size buffers.',
    ],
  },
  'str-35': {
    points: [
      'Gatherers (Java 24) are custom intermediate operations — the way collect is for terminal ones.',
      'A Gatherer has an initializer, an integrator (which can short-circuit), an optional combiner and a finisher.',
      'Built-ins: windowFixed, windowSliding, fold, scan, mapConcurrent.',
      'mapConcurrent runs a mapping on virtual threads with a concurrency limit.',
    ],
    followUps: [
      'Use a state holding a HashSet of keys; the integrator pushes an element only if its key wasn’t seen.',
      'It runs tasks concurrently but emits results in the original order, buffering finished ones.',
    ],
  },
  'str-36': {
    points: [
      'Recursive flatMap: Stream.concat(Stream.of(node), children.stream().flatMap(this::flatten)).',
      'Deep trees can overflow the stack and nesting adds overhead.',
      'mapMulti (Java 16+) can push nodes recursively with less overhead.',
      'For very deep trees, iterate with an explicit stack.',
    ],
    followUps: [
      'Push the root onto an ArrayDeque; while it isn’t empty, pop a node, emit it and push its children.',
      'Track visited nodes in an identity set and skip ones you’ve already seen.',
    ],
  },
  'str-37': {
    points: [
      'Higher-order functions take or return functions (Function, Supplier, Comparator).',
      'Currying turns f(a, b) into a -> b -> result — Function<A, Function<B, R>> in Java.',
      'Partial application fixes some arguments in advance and returns a function for the rest.',
      'Useful for configurable rules and pipelines; don’t overdo it in Java.',
    ],
    followUps: [
      'Reduce a list of UnaryOperator<Price> with andThen into one function.',
      'Comparator.comparing, Collectors, CompletableFuture.thenApply, and Map.computeIfAbsent all take functions.',
    ],
  },
  'str-38': {
    points: [
      'javac turns the body into a private synthetic method and emits an invokedynamic call site.',
      'On first use, LambdaMetafactory spins a hidden class implementing the interface.',
      'Non-capturing lambdas become a constant, shared instance; capturing ones are created per evaluation.',
      'This design lets the JVM change the strategy later and avoids a class file per lambda.',
    ],
    followUps: [
      'They often point straight at the existing method, so no synthetic body is needed.',
      'They depend on synthetic method names and capture details, which are brittle and a security risk.',
    ],
  },
  'str-39': {
    points: [
      'Parallel streams use the shared common ForkJoinPool.',
      'Isolation trick: submit the pipeline from inside a custom pool — the stream then uses that pool.',
      'That’s implementation behaviour, not a documented guarantee.',
      'Better: keep parallel streams for CPU work, and use executors or virtual threads for blocking I/O.',
    ],
    followUps: [
      'The calling thread also does work in parallel streams, so parallelism is set to cores − 1.',
      'Virtual threads with a Semaphore, or mapConcurrent, or a bounded executor.',
    ],
  },
  'str-40': {
    points: [
      'Naive benchmarks lie: JIT warm-up, dead code elimination and on-stack replacement skew them.',
      'Use JMH with forks, warm-up iterations and Blackholes.',
      'What really costs: pipeline setup for tiny collections, megamorphic lambda call sites, boxing.',
      'Conclusion: a warmed-up stream on primitives runs close to a loop.',
    ],
    followUps: [
      'It consumes results so the JIT can’t eliminate the computation as dead code.',
      'A call site that has seen three or more receiver types, so it can’t be inlined.',
    ],
  },
  'str-41': {
    points: [
      'An exception aborts the whole pipeline at the first failure.',
      'Model expected errors as values: sealed interface Result permits Ok, Err.',
      'Map each element to a Result, then partition successes and failures.',
      'Libraries like Vavr offer Try and Either; keep exceptions for unexpected failures.',
    ],
    followUps: [
      'The compiler checks every case is handled, so adding a new error type breaks the build instead of being missed.',
      'Collect failures into a list and stop after N, or take the first N with filter and limit.',
    ],
  },
  'str-42': {
    points: [
      'java.util.stream pulls data synchronously and is finite — in-memory processing.',
      'Reactive Streams (Reactor, RxJava) push data asynchronously with back-pressure via request(n).',
      'java.util.concurrent.Flow is the JDK copy of the Reactive Streams interfaces.',
      'Use streams for data in hand and reactive for async, event-driven flows with back-pressure.',
    ],
    followUps: [
      'Each operator forwards demand upstream, adjusting it (e.g. prefetch buffers) so the source never emits more than requested.',
      'Virtual threads make blocking code scale, so plain imperative code can replace much reactive code — but you lose built-in back-pressure.',
    ],
  },
  'str-43': {
    points: [
      'reduce(identity, accumulator, combiner) needs associativity, a real identity, and a combiner compatible with the accumulator.',
      'Floating-point addition isn’t associative, so parallel sums can differ slightly.',
      'A non-associative operator like subtraction gives wrong answers in parallel.',
      'Identity mistakes, like starting at 1 for a sum, get applied once per chunk.',
    ],
    followUps: ['max is associative; average isn’t — compute it from a sum and a count.', 'Reduce to a (sum, count) pair, then divide at the end.'],
  },
  'str-44': {
    points: [
      'An ordered parallel limit(100) must return the first 100 in encounter order, which needs buffering and coordination.',
      'iterate produces an ordered, unsized stream that splits terribly — parallelism barely helps.',
      'Sources that are SIZED and SUBSIZED (arrays, ArrayList, range) split well.',
      'Use unordered() or sequential for limit and skip on parallel streams.',
    ],
    followUps: [
      'They allow exact splitting and pre-sized results — copying a prefix straight into an array.',
      'Parallelism pays off roughly when elements × cost per element exceeds about 10,000.',
    ],
  },
  'str-45': {
    points: [
      'Use primitive streams: mapToInt(...).sum(), .average(), .max().',
      'sum() returns int (0 when empty); average() returns OptionalDouble; max() returns OptionalInt.',
      'On a Stream<Integer> use collectors or reduce, which box.',
      'Handle empty lists explicitly.',
    ],
    followUps: [
      'An average of nothing is undefined and can be fractional; a sum of nothing is simply 0.',
      'Sort and take the middle (average the two middle values for even counts), or use two heaps for streaming data.',
    ],
  },
  'str-46': {
    points: [
      'Maps aren’t streams — stream their entrySet().',
      'Filter: entrySet().stream().filter(...).collect(toMap(Entry::getKey, Entry::getValue)).',
      'Invert: toMap(Entry::getValue, Entry::getKey) — or groupingBy if values repeat.',
      'Preserve order with a LinkedHashMap supplier.',
    ],
    followUps: [
      'Stream the entries sorted by comparingByValue() and collect into a LinkedHashMap.',
      'Stream both entry sets and toMap with Integer::sum as the merge function, or putAll then merge.',
    ],
  },
  'str-47': {
    points: [
      'Carry state as a pair: Stream.iterate(new long[]{0, 1}, p -> new long[]{p[1], p[0] + p[1]}).map(p -> p[0]).',
      'iterate(seed, next) is infinite; iterate(seed, hasNext, next) (Java 9) stops itself.',
      'Use limit or takeWhile to stop.',
      'Mind overflow — use BigInteger for big values.',
    ],
    followUps: ['filter checks every element forever; use takeWhile to stop at the first failure.', 'iterate through odd numbers and keep those not divisible by any smaller prime up to √n.'],
  },
  'str-48': {
    points: [
      'findAll on millions of rows loads them all into memory.',
      'Stream-returning repository methods must be used inside a transaction and closed (try-with-resources).',
      'Set a fetch size so the driver streams results (MySQL needs special settings).',
      'Detach or clear the persistence context as you go; or page with keysets.',
    ],
    followUps: [
      'It avoids holding long transactions and connections, and survives restarts — each page is a short, indexed query.',
      'Write as you read to the response stream (StreamingResponseBody or NDJSON), with back-pressure from the socket.',
    ],
  },
  'str-49': {
    points: [
      'Collection suppliers: toCollection(TreeSet::new), toCollection(ArrayDeque::new).',
      'Map factories: toMap(k, v, merge, LinkedHashMap::new), groupingBy(k, TreeMap::new, downstream).',
      'Combine them to control both the outer map and inner collections.',
      'Choose the container for the ordering and lookup you need.',
    ],
    followUps: [
      'Orders with the same createdAt compare as equal, so TreeSet treats them as duplicates; add a tie-breaker such as ID.',
      'collectingAndThen(toList(), List::copyOf) or Collections::unmodifiableList.',
    ],
  },
  'str-50': {
    points: [
      'Streams evaluate only at the terminal operation.',
      'Bug 1: returning Files.lines from a try-with-resources block — the file is closed before anyone reads it.',
      'Bug 2: the pipeline reads the source when the terminal operation runs, not when it was built, so later changes show up.',
      'Collect eagerly when you need a snapshot, or keep resource ownership with the caller.',
    ],
    followUps: [
      'For large or lazy results where callers process incrementally — and document that they must close it.',
      'It registers a handler that runs when the stream is closed, typically to release resources.',
    ],
  },
  'str-51': {
    points: [
      'Use a canonical key per word — its sorted characters.',
      'groupingBy(word -> sortedKey(word)) collects the anagram groups.',
      'Complexity: O(n · k log k) for n words of length k.',
      'A character-count key makes it O(n · k); output order isn’t guaranteed unless you choose the map.',
    ],
    followUps: ['Build an int[26] count per word and turn it into a string key such as "1#0#2…".', 'Use a map from code point to count instead of a fixed array, and normalise the text first.'],
  },
  'str-52': {
    points: [
      'Count characters into a LinkedHashMap to keep insertion order.',
      'Return the first entry with count 1.',
      'The map type matters: HashMap loses order and could return the wrong character.',
      'O(n) time, O(alphabet) space.',
    ],
    followUps: [
      'Scan with a seen-set and return the first character already in it.',
      'Keep counts plus a LinkedHashSet of candidates, removing a character when it repeats; the head is the answer.',
    ],
  },
};
