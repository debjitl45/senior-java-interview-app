import type { BriefMap } from './types';

export const COLLECTIONS_BRIEFS: BriefMap = {
  'col-1': {
    points: [
      'Duplicates appear because equals() was overridden without hashCode(), so “equal” objects land in different buckets and are never compared.',
      'Contract: equal objects must have equal hash codes; equals must be reflexive, symmetric, transitive and consistent; nothing equals null.',
      'Build both from the same fields — Objects.equals and Objects.hash, or a record.',
      'Don’t use mutable fields: changing them after insertion strands the entry in the wrong bucket.',
    ],
    followUps: [
      'Still correct, but every entry lands in one bucket, so lookups degrade to O(n) (or O(log n) once treeified).',
      'equals(User) is an overload, not an override; @Override fails to compile because Object.equals takes an Object.',
      'From all components automatically. That’s wrong when some fields (caches, IDs from a database, mutable arrays) shouldn’t count.',
    ],
  },
  'col-2': {
    points: [
      'put() spreads the hash (h ^ h>>>16), picks a bucket with (n − 1) & hash, then adds to or replaces in that bucket.',
      'The table is a power of two; when size passes capacity × 0.75 it doubles and rehashes — expensive for big maps.',
      'A bucket of 8+ entries (with table ≥ 64) becomes a red-black tree, so lookups go O(n) → O(log n).',
      'Fix for constant resizing: pre-size the map (HashMap.newHashMap(n) in Java 19+).',
    ],
    followUps: [
      'So (n − 1) & hash works as a fast modulo, and resizing splits each bucket into exactly two.',
      'Even if an attacker forces collisions into one bucket, lookups stay O(log n) instead of O(n), as long as keys are Comparable.',
      'You get predictable insertion or access order via a doubly linked list, at the cost of two extra references per entry.',
    ],
  },
  'col-3': {
    points: [
      'Hashtable and synchronizedMap use one lock for everything, so all threads serialise on it.',
      'ConcurrentHashMap reads are lock-free; writes CAS into empty bins or lock just one bin.',
      'Resizing is cooperative, and size() is assembled from distributed counters.',
      'Semantics differ: iterators are weakly consistent (no ConcurrentModificationException) and null keys and values aren’t allowed.',
    ],
    followUps: [
      'Because get() returning null must mean “absent” — with concurrency you can’t follow up with containsKey without a race.',
      'A marker left in a moved bin during resize; threads that hit one help copy bins into the new table, then retry there.',
      'When several operations or several maps must change together as one atomic unit.',
    ],
  },
  'col-4': {
    points: [
      'Big-O counts operations, not memory access; ArrayList’s contiguous array is cache-friendly and prefetched.',
      'LinkedList chases a pointer per node — a likely cache miss each time — plus about 24 bytes of node overhead.',
      'Middle insertion still needs O(n) traversal for LinkedList, while ArrayList’s shift is a fast memmove.',
      'LinkedList fits only if you already hold the node or iterator; otherwise use ArrayList or ArrayDeque.',
    ],
    followUps: [
      'It grows by about 1.5× and copies when full, so add() is amortised O(1).',
      'ArrayDeque is array-backed, cache-friendly and unsynchronised; Stack is synchronised legacy and LinkedList allocates a node per element.',
      'Every element is a pointer to a separate object; Valhalla value classes could store them flat inside the array.',
    ],
  },
  'col-5': {
    points: [
      'Collections keep a modCount; the iterator records it and throws if anything other than the iterator itself modifies the collection.',
      'So removing inside a for-each loop throws even with one thread — it’s a best-effort bug detector, not thread safety.',
      'Fixes: removeIf, an explicit Iterator.remove(), or collect the items and remove after the loop.',
      'For truly concurrent access use concurrent collections.',
    ],
    followUps: [
      'set() replaces an element without changing the structure, so iteration stays valid; add() changes the size.',
      'Their iterators are weakly consistent: they walk the live table and tolerate concurrent changes without failing.',
      'Writes copy the whole array (O(n)) while reads and iteration are lock-free snapshots — great for rarely changing, often read lists.',
    ],
  },
  'col-6': {
    points: [
      'HashMap: O(1) average, no ordering guarantee at all.',
      'LinkedHashMap: insertion order, or access order for an LRU cache via removeEldestEntry.',
      'TreeMap: sorted keys with O(log n) operations and range queries — right for a leaderboard.',
      'None are thread-safe; for concurrency use ConcurrentHashMap or ConcurrentSkipListMap.',
    ],
    followUps: [
      'TreeMap decides equality with compareTo, so keys that compare equal but aren’t equal() overwrite each other or go missing.',
      'Use Caffeine, or a ConcurrentHashMap plus a lock-free or striped eviction policy instead of one global lock.',
      'TinyLFU admits a new entry only if it’s more frequently used than the eviction candidate, so it resists scans and one-off keys.',
    ],
  },
  'col-7': {
    points: [
      'The bug: an internal list escaped, so callers could mutate it.',
      'Collections.unmodifiableList is a read-only view — changes to the original still show through.',
      'List.copyOf and List.of are true immutable snapshots that reject nulls.',
      'All are shallow: the elements themselves can still change. Copy on the way in, return immutable copies.',
    ],
    followUps: [
      'Nulls are almost always bugs and make the compact, immutable implementations simpler and faster.',
      'Arrays.asList is a fixed-size view writing through to the array; List.of is immutable; new ArrayList is a fully mutable copy.',
      'Records give final, shallow-immutable fields; you still need defensive copies of mutable components like lists in the constructor.',
    ],
  },
  'col-8': {
    points: [
      'Bug 1: return a − b overflows for large values and flips the sign.',
      'Bug 2: inconsistent rules break transitivity (a < b and b < c, but c < a).',
      'TimSort notices impossible orderings while merging and throws “Comparison method violates its general contract”.',
      'Use Integer.compare or Comparator.comparing(...).thenComparing(...) — never hand-rolled subtraction.',
    ],
    followUps: [
      'TimSort is stable (it matters for objects) and fast on partially ordered data; primitives have no identity, so faster unstable quicksort is fine.',
      'compare(a, b) == 0 exactly when a.equals(b); otherwise a TreeSet treats different objects as duplicates and drops them.',
      'It wraps another comparator and handles nulls before delegating, keeping the null logic in one consistent place.',
    ],
  },
  'col-9': {
    points: [
      'Boxed keys and values plus a HashMap.Node cost about 80 bytes per entry for 16 bytes of data.',
      'Only small Integers come from the cache — every other value is a separate object.',
      'Biggest remedies: primitive collections (fastutil, Eclipse Collections) or open-addressing maps.',
      'Then parallel arrays or off-heap storage, or a real cache with eviction.',
    ],
    followUps: [
      'JOL prints each field’s offset and size plus the header; objects are padded to 8-byte multiples.',
      'Value objects could be stored flat inside arrays and maps without headers or pointers, removing most of this overhead.',
      'When the data is huge and long-lived, needs persistence or sharing between processes, or GC pauses can’t be tuned away.',
    ],
  },
  'col-10': {
    points: [
      'TreeSet decides membership with compareTo or the comparator — it never calls equals().',
      'A comparator that returns 0 for different objects makes TreeSet treat them as duplicates.',
      'HashSet uses hashCode and equals instead.',
      'Make the ordering a total order consistent with equals (add tie-breakers).',
    ],
    followUps: [
      'compare returns 0 only for equal objects; BigDecimal (2.0 vs 2.00) and case-insensitive String ordering are known exceptions.',
      'subSet returns a live view backed by the same tree, restricted to the range; inserting outside the range throws.',
      'When data is built once and then only read: binary search over a sorted array is compact and cache-friendly.',
    ],
  },
  'col-11': {
    points: [
      'Minimum: extend AbstractCollection — implement iterator() and size(); add more methods for performance.',
      'A Spliterator tells streams how to traverse and split your data.',
      'Characteristics (SIZED, ORDERED, DISTINCT, SORTED, NONNULL, IMMUTABLE, CONCURRENT) let streams skip work or split efficiently.',
      'For a paged, lazy source, fetch pages on demand and split by page.',
    ],
    followUps: [
      'It can’t be split further, so that chunk is processed sequentially.',
      'It splits until there are roughly 4 tasks per worker thread, or until trySplit returns null.',
      'Without order, threads don’t have to coordinate which elements come first, so limit() and distinct() avoid buffering.',
    ],
  },
  'col-12': {
    points: [
      'It OOMs because an unbounded queue turns a throughput problem into a memory problem.',
      'Options: ArrayBlockingQueue (bounded, one lock), LinkedBlockingQueue (two locks), SynchronousQueue (direct hand-off), plus priority and delay queues.',
      'Correct design: a bounded queue plus a deliberate rejection or blocking policy for back-pressure.',
      'With Kafka, commit offsets only after processing, never on enqueue.',
    ],
    followUps: [
      'Queue size ≈ acceptable wait time × throughput (e.g. 200 ms at 5,000 msg/s ≈ 1,000).',
      'Abort fails fast; CallerRuns slows producers (natural back-pressure) but blocks the caller; DiscardOldest drops data silently.',
      'A pre-allocated ring buffer reused for every event, with sequence numbers coordinated by CAS — no locks, no allocation per event.',
    ],
  },
  'col-13': {
    points: [
      'Arrays are covariant: a String[] is an Object[], so storing an Integer compiles and throws ArrayStoreException at runtime.',
      'Generics are invariant: List<String> is not a List<Object>, so mistakes are caught at compile time.',
      'They don’t mix: generic arrays like new T[] can’t be created because of erasure.',
      'In APIs prefer List<E> over arrays and use PECS wildcards — read with extends, write with super.',
    ],
    followUps: [
      'A variable of a generic type refers to the wrong type; generic varargs create a T[] that can be filled unsafely — hence @SafeVarargs.',
      'Because of erasure you have to supply an array of the right runtime type for it to fill or copy.',
      'Collections would know their element types at runtime — new T[] and instanceof List<String> would work without workarounds.',
    ],
  },
  'col-14': {
    points: [
      'A synchronized LinkedHashMap LRU mutates the linked list on every read, so every get() takes the global lock.',
      'Caffeine: ConcurrentHashMap storage, reads recorded in striped, lossy ring buffers, writes buffered.',
      'Eviction is applied in batches, with a TinyLFU admission policy and timer-wheel expiry.',
      'Pragmatic answer: use Caffeine, and plan for invalidation and stampedes.',
    ],
    followUps: [
      'A count-min sketch keeps small 4-bit counters, periodically halved, in a few hashed arrays — approximate frequency in little memory.',
      'refreshAfterWrite serves stale data while reloading in the background — better for hot keys, but values can be stale.',
      'Check local, then Redis, then the database; invalidate local copies through pub/sub messages, with short local TTLs as a safety net.',
    ],
  },
  'col-15': {
    points: [
      'Iterable → Collection → List, Set, Queue and Deque; Map is a separate hierarchy.',
      'Map isn’t a Collection because it holds key–value pairs; it offers keySet, values and entrySet views.',
      'Java 21 adds SequencedCollection and SequencedMap for ordered types.',
      'Helpers live in Collections and Arrays.',
    ],
    followUps: [
      'It removes the corresponding entry from the map — the views write through.',
      'A common API for first and last elements in ordered collections: getFirst, getLast, addFirst, removeLast, reversed().',
    ],
  },
  'col-16': {
    points: [
      'Ask: access by key? need uniqueness? does position matter? processing order?',
      'Wizard steps → List; unique tags → Set.',
      'Jobs by priority → PriorityQueue; profiles by ID → Map.',
      'Then choose the implementation (ArrayList, HashSet, PriorityQueue, HashMap) by ordering and concurrency needs.',
    ],
    followUps: [
      'ArrayList and LinkedList O(n); HashSet and HashMap O(1) average; TreeSet O(log n); PriorityQueue O(n).',
      'Memory overhead dominates: consider primitive collections, sorted arrays, off-heap storage or a database.',
    ],
  },
  'col-17': {
    points: [
      'A HashSet is a HashMap with the elements as keys.',
      'Duplicates are detected by the hash bucket, then equals().',
      'Duplicates get in when equals is overridden without hashCode, or when fields change after insertion.',
      'Rule: equal objects must share a hash code, and set elements must not change.',
    ],
    followUps: [
      'Predictable insertion-order iteration, via a linked list through the entries.',
      'With compareTo or the comparator — elements that compare as 0 are duplicates.',
    ],
  },
  'col-18': {
    points: [
      'Arrays: fixed size, can hold primitives, covariant. ArrayList: resizable and generic, but boxes primitives.',
      'ArrayList grows by about 1.5× and copies when full — amortised O(1) add.',
      'Size and capacity differ: capacity is the backing array’s length.',
      'Fix the batch job by pre-sizing (new ArrayList<>(n)) to avoid repeated copying.',
    ],
    followUps: [
      'Shrinks the backing array to the current size to free memory.',
      'Most adds are O(1), but occasionally one triggers a full copy — a latency spike.',
    ],
  },
  'col-19': {
    points: [
      'Removing from a list inside a for-each loop throws ConcurrentModificationException.',
      'Removing the second-to-last element doesn’t throw — the loop ends early and silently skips the last one.',
      'Correct: removeIf, an explicit Iterator.remove(), or build a new filtered list.',
      'Or loop backwards by index.',
    ],
    followUps: [
      'It shifts the survivors once in a single pass instead of an O(n) shift per removal.',
      'Their iterators are weakly consistent or snapshots, so they don’t throw — but they may not reflect concurrent changes.',
    ],
  },
  'col-20': {
    points: [
      'Arrays.asList returns a fixed-size view over the array: add and remove throw, and set writes through to the array.',
      'Passing an int[] gives a List<int[]> with one element, because primitives don’t box.',
      'List.of is immutable and rejects nulls.',
      'For a normal mutable list, use new ArrayList<>(Arrays.asList(...)).',
    ],
    followUps: [
      'copyOf makes an immutable snapshot; unmodifiableList wraps the original, so its changes show through.',
      'It’s safer by default and lets the implementation skip defensive copies — use collect(toList()) if you need to mutate.',
    ],
  },
  'col-21': {
    points: [
      'Use ArrayDeque for both stacks and queues.',
      'Stack is synchronised legacy built on Vector; LinkedList allocates a node per element and is cache-unfriendly.',
      'ArrayDeque doesn’t allow null, and its iterator goes front to back.',
      'Mind the pairs: push/pop/peek, offer/poll and add/remove (remove throws, poll returns null). For concurrency use BlockingDeque.',
    ],
    followUps: ['The front (head): push is addFirst and pop is removeFirst.', 'When you need nulls, List and Deque together, or removal through an iterator in the middle.'],
  },
  'col-22': {
    points: [
      'Looping over keySet() and calling get() does a second lookup per key.',
      'Iterate entrySet() to get key and value together, or use map.forEach((k, v) -> ...).',
      'Use values() if you need only values.',
      'Don’t add or remove during iteration (use Iterator.remove or removeIf); order depends on the map type.',
    ],
    followUps: [
      'Yes — setValue changes the value without changing the structure, so iteration stays valid.',
      'Use ConcurrentHashMap.forEach(parallelismThreshold, action), or a parallel stream over entrySet.',
    ],
  },
  'col-23': {
    points: [
      'new LinkedHashMap<>(capacity, 0.75f, true) keeps entries in access order.',
      'Override removeEldestEntry to return size() > max, so inserts evict the least recently used entry.',
      'get and put are O(1).',
      'It isn’t thread-safe; in production use Caffeine.',
    ],
    followUps: [
      'A HashMap from key to node plus a doubly linked list: move nodes to the front on access, evict from the tail.',
      'Its TinyLFU admission keeps frequently used entries and resists one-off scans.',
    ],
  },
  'col-24': {
    points: [
      'PriorityQueue is a binary min-heap in an array: offer and poll are O(log n), peek is O(1).',
      'Iteration order isn’t sorted.',
      'Top-K: keep a min-heap of size K, push each item and pop when it exceeds K — O(n log K).',
      'Alternatives: quickselect, or sorting when n is small.',
    ],
    followUps: [
      'Two heaps — a max-heap for the lower half and a min-heap for the upper half — balanced so the median is at the top.',
      'It’s thread-safe and blocking: take() waits until an element exists; it’s unbounded.',
    ],
  },
  'col-25': {
    points: [
      'EnumSet is a bit vector — a single long for up to 64 constants — so operations are fast bitwise ops.',
      'EnumMap is an array indexed by ordinal: compact, ordered by declaration, no hashing.',
      'Both are far faster and smaller than HashSet or HashMap with enum keys.',
      'Bonus: an EnumSet replaces bit-flag ints with type safety.',
    ],
    followUps: [
      'Because of type erasure it needs the Class to find the constants and size its array.',
      'Store a bit mask of the ordinals (or names, if ordering might change).',
    ],
  },
  'col-26': {
    points: [
      'WeakHashMap holds keys through WeakReferences; an entry disappears when the key is no longer strongly reachable.',
      'It’s about key reachability, not memory pressure or age — and string literals are interned, so they never go away.',
      'IdentityHashMap compares keys with ==, not equals().',
      'The graph bug: equal but distinct nodes need identity semantics; a value that refers back to its key keeps a weak entry alive forever.',
    ],
    followUps: [
      'Weak references are cleared at the next GC once the object is weakly reachable; soft references only under memory pressure.',
      'Without equals or hashCode overhead it can store keys and values in one flat array with linear probing — compact and fast.',
    ],
  },
  'col-27': {
    points: [
      'TreeMap is a red-black tree with O(log n) navigation.',
      'For tax brackets, floorEntry(income) returns the bracket at or below the income.',
      'Other operations: ceiling, higher, lower, first/last entry, and live subMap, headMap and tailMap range views.',
      'For concurrency use ConcurrentSkipListMap.',
    ],
    followUps: [
      'Yes, they’re live; inserting a key outside the view’s range throws IllegalArgumentException.',
      'Index the bracket start and query WHERE start <= :income ORDER BY start DESC LIMIT 1.',
    ],
  },
  'col-28': {
    points: [
      'Requirement: equal objects return equal hashes. Quality: spread unequal objects evenly.',
      'x + y is bad — (1, 2) and (2, 1) collide, and so do many other pairs.',
      'Use 31 × h + field over the fields used in equals, or Objects.hash, or a record.',
      'Hash only immutable fields; cache it for expensive immutable objects.',
    ],
    followUps: [
      '31 is an odd prime and 31 × h equals (h << 5) − h, which is cheap — and it spreads values well.',
      'Attackers can send many colliding keys to make lookups slow — hash flooding denial of service.',
    ],
  },
  'col-29': {
    points: [
      'A stable sort keeps the original order of equal elements.',
      'Java sorts objects with TimSort, which is stable, and primitives with dual-pivot quicksort, which isn’t.',
      'So sorting by city and then stably by name works — but one sort with a chained comparator is clearer.',
      'A comparator that breaks the contract can throw at runtime.',
    ],
    followUps: [
      'Objects need stability, and TimSort is stable with an O(n log n) worst case; quicksort is neither.',
      'On already sorted or nearly sorted data — it detects runs and merges them.',
    ],
  },
  'col-30': {
    points: [
      'Binary search needs data sorted by the same ordering, and runs in O(log n).',
      'With duplicates, the index returned is any one of the matches.',
      'If the key is missing it returns −(insertionPoint) − 1, so (−result − 1) is where to insert.',
      'Writing your own: compute mid as low + (high − low) / 2 to avoid overflow.',
    ],
    followUps: [
      'Binary search for the first index whose element is ≥ the key: move high = mid when a[mid] ≥ key, else low = mid + 1.',
      'It’s the tree version of lower bound: the smallest key ≥ the given one, in O(log n).',
    ],
  },
  'col-31': {
    points: [
      'Counting: map.merge(word, 1, Integer::sum).',
      'Grouping: map.computeIfAbsent(key, k -> new ArrayList<>()).add(value).',
      'Others: getOrDefault, putIfAbsent, compute and computeIfPresent; returning null from the function removes the entry.',
      'On ConcurrentHashMap these are atomic; or use streams with groupingBy and counting.',
    ],
    followUps: ['Nothing is stored and it returns null.', 'ConcurrentHashMap implements merge atomically per bin; synchronizedMap uses the default method, which makes several separate calls.'],
  },
  'col-32': {
    points: [
      'Before Java 21 there was no common API for first and last elements of ordered collections.',
      'JEP 431 adds SequencedCollection (getFirst, getLast, addFirst, addLast, removeFirst, removeLast, reversed), plus SequencedSet and SequencedMap.',
      'Implemented by List, Deque, LinkedHashSet, SortedSet, LinkedHashMap and SortedMap.',
      'Gotchas: reversed() is a view; putFirst on a LinkedHashMap moves an existing key.',
    ],
    followUps: [
      'A view is O(1) and stays in sync with the original — no copying.',
      'Iterate to the end, or reflect on the tail entry; there was no direct method.',
    ],
  },
  'col-33': {
    points: [
      'Java 7: concurrent resizes with head insertion could create a cycle in a bucket, so get() looped forever at 100% CPU.',
      'Java 8+: tail insertion avoids the cycle, but entries are still lost and size goes wrong.',
      'Treeification can also corrupt under races.',
      'The only fixes are ConcurrentHashMap or external synchronisation.',
    ],
    followUps: [
      'It locks per bin, uses CAS, and moves bins cooperatively, leaving forwarding nodes so reads still work.',
      'Threads stuck RUNNABLE inside HashMap.get or put with high CPU across several dumps.',
    ],
  },
  'col-34': {
    points: [
      'Capacity is the table size; the resize threshold is capacity × 0.75.',
      'new HashMap<>(1000) rounds to 1024 buckets with a threshold of 768, so 1000 entries still resize.',
      'Size for n entries with n ÷ 0.75 + 1, or HashMap.newHashMap(n) in Java 19+.',
      'A lower load factor means fewer collisions but more memory; it only matters for big or hot maps.',
    ],
    followUps: [
      'So (n − 1) & hash replaces modulo and resizing splits each bucket cleanly in two.',
      'Iteration walks every bucket, so a huge, mostly empty table is slow to iterate.',
    ],
  },
  'col-35': {
    points: [
      'Attackers send many keys with the same hash (for example in request parameters), making a HashMap O(n²) to build.',
      'Java 8 turns a bucket of 8+ entries into a red-black tree, giving O(log n) per lookup.',
      'That helps most when keys are Comparable; it doesn’t randomise hashes.',
      'Extra defences: limit parameter counts and request sizes, and use randomised hashing where possible.',
    ],
    followUps: [
      'Below 64 buckets the map resizes instead — collisions are more likely to come from a small table than from bad hashes.',
      'Python, Ruby and Rust seed SipHash with a random key per process, so attackers can’t predict collisions.',
    ],
  },
  'col-36': {
    points: [
      'A skip list is a sorted linked list with express lanes of random height: O(log n) expected search.',
      'Updates CAS individual links, so it’s lock-free and highly concurrent.',
      'You get a sorted, concurrent NavigableMap with weakly consistent iteration.',
      'Alternative: a synchronized TreeMap, which serialises all access.',
    ],
    followUps: [
      'It doesn’t keep a counter — it walks every element, and the result can be stale.',
      'Put each instrument on a single thread with an array-based price ladder, fed by a lock-free queue (LMAX style).',
    ],
  },
  'col-37': {
    points: [
      'subList returns a view backed by the parent list — no copy.',
      'Keeping a small subList keeps the whole parent alive (a memory leak).',
      'Structurally modifying the parent invalidates the view (ConcurrentModificationException).',
      'Fix: copy with new ArrayList<>(list.subList(a, b)) or List.copyOf.',
    ],
    followUps: ['list.subList(100, 201).clear() — a single shift of the remaining elements.', 'substring used to share the parent’s char array (a leak); since 7u6 it copies the characters.'],
  },
  'col-38': {
    points: [
      'Combine a HashMap from key to node with a doubly linked list.',
      'get: look up the node and move it to the front. put: insert at the front, update or evict the tail when over capacity.',
      'Every operation is O(1); use sentinel head and tail nodes.',
      'Invariants: the map and list hold the same nodes, size ≤ capacity, and the tail is least recently used.',
    ],
    followUps: [
      'Shard by key into several LRUs each with its own lock, or buffer reads and apply recency lazily like Caffeine.',
      'Map key → node plus frequency → linked list of nodes, and track the minimum frequency to evict in O(1).',
    ],
  },
  'col-39': {
    points: [
      'An array of buckets indexed by hash & (n − 1), each holding a linked list of entries.',
      'Collisions append to the bucket; get scans it with equals().',
      'Resize when size passes 0.75 × capacity: double and rehash.',
      'Average O(1), worst case O(n); mention null keys and good hash spreading.',
    ],
    followUps: [
      'Find the bucket, walk the list keeping the previous node, unlink the match and decrement the size.',
      'Store entries directly in the array and probe for the next free slot; deletes need tombstones; better cache locality.',
    ],
  },
  'col-40': {
    points: [
      'Generics are invariant: List<Integer> isn’t a List<Number>.',
      '? extends T lets you read Ts but not add; ? super T lets you add Ts but reads give Object.',
      'PECS: Producer Extends, Consumer Super — Collections.copy(List<? super T> dest, List<? extends T> src).',
      'Use wildcards in parameters, not in return types.',
    ],
    followUps: [
      'A comparator for a supertype (like Comparator<Object>) can sort Ts too — sort only consumes elements.',
      'List<?> is a list of some unknown type (read-only in practice); List<Object> holds anything but won’t accept a List<String>.',
    ],
  },
  'col-41': {
    points: [
      'Generic types exist only at compile time; at runtime List<String> is just List.',
      'So new T[10], instanceof List<String> and List<int> aren’t allowed.',
      'Some information survives in signatures — superclass type arguments are available through reflection.',
      'Valhalla aims to add primitive and value support to generics.',
    ],
    followUps: [
      'An anonymous subclass records its generic superclass, which can be read at runtime with getGenericSuperclass().',
      'A variable of a parameterised type refers to an object of the wrong type, causing a ClassCastException later.',
    ],
  },
  'col-42': {
    points: [
      'A Bloom filter answers “definitely absent” or “probably present” using k hash functions over a bit array.',
      'No false negatives; about 10 bits per element gives 1% false positives.',
      'Check it before an expensive lookup (database or cache) to skip misses.',
      'Others: HyperLogLog for cardinality, Count-Min Sketch for frequency, t-digest or HDR Histogram for percentiles.',
    ],
    followUps: [
      'm = −n·ln p / (ln 2)² bits and k = (m/n)·ln 2 hash functions.',
      'So a read can skip SSTables that definitely don’t contain the key, avoiding disk reads.',
    ],
  },
  'col-43': {
    points: [
      'A sorted list makes updates O(n); a hash map can’t compute rank.',
      'You need an order-statistic structure: O(log n) updates and O(log n) rank.',
      'Options: an augmented balanced tree, a skip list with span counts, or Redis sorted sets.',
      'If scores are bounded, use a Fenwick or segment tree over score buckets.',
    ],
    followUps: [
      'Partition by score range, or keep a top-N per shard and merge them; for exact global rank, sum counts from every shard.',
      'Compose the score with a tie-breaker, such as earlier achievement time or user ID, into one sort key.',
    ],
  },
  'col-44': {
    points: [
      'A trie is a tree of characters; a prefix search walks the prefix, then collects the subtree.',
      'Store the top K completions at each node so suggestions are O(prefix length).',
      'Cut memory with radix (compressed) tries or FSTs.',
      'In production, use a search engine (Elasticsearch completion suggester) or prebuilt FSTs.',
    ],
    followUps: ['Store a score per word and keep each node’s top-K list sorted by score, updated incrementally.', 'Search with a small edit distance (Levenshtein automata) or use n-gram indexes.'],
  },
  'col-45': {
    points: [
      'hash mod N reshuffles almost every key when N changes.',
      'Consistent hashing puts nodes on a ring; a key goes to the first node clockwise, so only about 1/N of keys move.',
      'Virtual nodes give each server many ring positions for even load.',
      'Implement with a TreeMap: ceilingEntry(hash), wrapping to firstEntry.',
    ],
    followUps: [
      'Each key is stored on the next N distinct nodes clockwise, which form its replica set.',
      'Rendezvous hashing scores every node for the key and picks the highest — no ring needed, and it’s even, but O(N) per lookup.',
    ],
  },
  'col-46': {
    points: [
      'Copy-on-write costs O(n) per change.',
      'Persistent structures keep old versions valid and share most of their structure with new ones.',
      'Examples: persistent vectors and HAMTs (32-way trees), cons lists; Vavr and pcollections in Java.',
      'Useful for undo, snapshots and lock-free sharing; costs are more allocation and slower access.',
    ],
    followUps: [
      'Depth is log₃₂(n): a million elements need only four levels, so updates copy just a few small nodes.',
      'Copy-on-write snapshots swapped with an AtomicReference, or a read–write lock with immutable copies.',
    ],
  },
  'col-47': {
    points: [
      'An array of objects is an array of pointers, so each element can be a cache miss.',
      'Restructure as struct-of-arrays — parallel primitive arrays — which the JIT can auto-vectorise.',
      'Or use flat off-heap layouts and the Vector API.',
      'Valhalla value classes will let the JVM flatten objects inside arrays.',
    ],
    followUps: [
      'Measure with hardware counters (perf, async-profiler’s cache-miss events) or JMH with perfnorm.',
      'Without identity the JVM can copy, flatten and inline values — store them directly in arrays and registers.',
    ],
  },
  'col-48': {
    points: [
      'A HashMap with boxed keys and values costs about 80–150 bytes per entry, and GC has to trace every object.',
      'Options by effort: a low-pause GC (ZGC), primitive-keyed maps, flattened records.',
      'Then off-heap storage, or moving the data out of process (Redis, RocksDB).',
      'Decide with data: measure the heap, GC time and access patterns.',
    ],
    followUps: [
      'It marks and relocates concurrently with load barriers, so pauses only cover root scanning.',
      'Use JOL, or compare heap after a forced GC with and without the data.',
    ],
  },
  'col-49': {
    points: [
      'ArrayList: get O(1), add amortised O(1), insert or remove in the middle O(n).',
      'LinkedList: add or remove at the ends O(1), get(i) O(n).',
      'HashMap and HashSet: O(1) average, O(log n) worst with treeified buckets; TreeMap: O(log n).',
      'PriorityQueue: offer and poll O(log n), peek O(1). Linked insertion is O(1) only if you already have the position.',
    ],
    followUps: [
      'O(n) — it marks what to remove, then compacts in one pass.',
      'It does a linear search to find the element before an O(log n) heap fix-up.',
    ],
  },
  'col-50': {
    points: [
      'Keep order with new ArrayList<>(new LinkedHashSet<>(list)), or stream().distinct().',
      'For custom equality (like case-insensitive), dedupe on a normalised key with a seen-set or LinkedHashMap.',
      'Normalise first: trim, lower-case, Unicode normalisation.',
      'Don’t sort if order matters.',
    ],
    followUps: [
      'filter assumes no side effects; a shared mutable set breaks with parallel streams and when reused.',
      'Hash-partition to disk, dedupe each partition in memory, or use an external sort followed by a linear pass.',
    ],
  },
  'col-51': {
    points: [
      'A BitSet uses one bit per ID: 100 million flags fit in about 12.5 MB.',
      'Operations are fast bitwise ANDs, ORs and cardinality counts.',
      'Limits: non-negative int indexes, and memory follows the largest index — bad for sparse data.',
      'For sparse or huge ranges, use Roaring Bitmaps.',
    ],
    followUps: [
      'Per 64K chunk: a sorted array for sparse chunks, a bitmap for dense ones, run-length encoding for long runs.',
      'toLongArray() or toByteArray() and write the bytes; restore with valueOf.',
    ],
  },
  'col-52': {
    points: [
      'Keep existing bookings in a TreeMap from start to end.',
      'A new booking [s, e) conflicts if the floor entry (start ≤ s) ends after s, or the ceiling entry starts before e.',
      'Otherwise insert it — O(log n) per booking.',
      'Variants: multiple rooms or capacity → a sweep line over start and end points.',
    ],
    followUps: [
      'Track overlap counts with a sweep line (a TreeMap of +1 at starts and −1 at ends) and reject if any point would reach 3.',
      'An exclusion constraint on a range column (PostgreSQL tsrange with EXCLUDE USING gist) so the database rejects overlaps.',
    ],
  },
  'col-53': {
    points: [
      'Map each key to a TreeMap from timestamp to value; get(key, t) uses floorEntry(t).',
      'If timestamps only increase, append to a list per key and binary-search it.',
      'Concurrency: ConcurrentHashMap of ConcurrentSkipListMaps, or per-key locks.',
      'Memory: retention or compaction of old versions — the same idea as MVCC.',
    ],
    followUps: [
      'PostgreSQL keeps old row versions with transaction IDs, and readers see the version valid for their snapshot.',
      'Partition keys across nodes with consistent hashing and replicate each partition; timestamps need consistent clocks or logical time.',
    ],
  },
  'col-54': {
    points: [
      'Chaining (java.util.HashMap): each bucket holds a list or tree of entries.',
      'Open addressing stores entries in the array itself and probes for free slots — better cache locality.',
      'Java chose chaining because entries are exposed as Map.Entry objects, deletes are simple, and bad hashes degrade gracefully.',
      'Modern open-addressing designs: Robin Hood hashing, Swiss tables.',
    ],
    followUps: [
      'An entry far from its home slot can take the slot of one that’s closer to home, evening out probe lengths.',
      'Its keys are weak references in a small, single-thread table, so a compact array with linear probing is simple and fast.',
    ],
  },
};
