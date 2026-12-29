import type { Authored } from '../author';

/** The ideas behind trees, graphs and dynamic programming, through systems that use them. No coding problems: those live in the linked sheets. */
export const CS_ALGORITHMS: Authored[] = [
  {
    id: 'cs-1',
    title: 'Big-O in a Code Review',
    difficulty: 'Core',
    tags: ['Complexity', 'Basics'],
    scenario:
      'A pull request adds `if (blocked.contains(user))` inside a loop over all users. `blocked` is an ArrayList. With 200 users in the test it is instant.',
    question: 'How do you explain the problem, and what does Big-O tell you and not tell you?',
    points: [
      'The loop runs n times and each `contains` scans m entries: O(n × m). With 1 million users and 50,000 blocked, that is 50 billion checks.',
      'Copy the list to a `HashSet` first: O(n + m).',
      'Big-O describes growth, not speed. For small n, constants and memory layout win.',
      'Know the three words: worst case, average, and amortised (rare expensive steps spread over many cheap ones).',
    ],
    answer: `### The fix
\`\`\`java
Set<Long> blocked = new HashSet<>(blockedList);     // m once
users.removeIf(u -> blocked.contains(u.id()));      // n times O(1)
\`\`\`
### How big can n be in one second?
| Complexity | Roughly fine up to |
|---|---|
| O(log n) | anything |
| O(n) | 100 million |
| O(n log n) | 5–10 million |
| O(n²) | 10,000 |
| O(2ⁿ) | 25 |

- Useful backwards: “n up to 100,000” in a question means that O(n²) is not what they want.

### Amortised: ArrayList.add
- Most adds are O(1). When the array is full it is copied, O(n), but it grows by half each time, so on average each add stays O(1).

### What it hides
- An \`ArrayList\` beats a \`LinkedList\` even where both are O(n), because the CPU reads neighbouring memory far faster.
- A query per item is O(n) too, but each step costs a millisecond. Count **network calls** before you count comparisons.

### Space counts as well
- Loading ten million rows to sort them is O(n) memory, which may be your whole heap.`,
    pitfalls: [
      'Quoting HashMap as always O(1): bad hash codes or resizing change that.',
      'Optimising a loop over 20 items.',
    ],
    followUps: [
      ['What is the complexity of two nested loops?', 'Not automatically O(n²). If the inner index only ever moves forward, as with a sliding window, the total is O(n).'],
      ['What is O(log n) in practice?', 'Each step halves what is left. A billion entries take about 30 steps, which is why indexes feel instant.'],
    ],
    why: 'The base for every coding round. Applying it to a real review comment makes it yours.',
  },
  {
    id: 'cs-2',
    title: 'Hash Table, Binary Tree or B-Tree?',
    difficulty: 'Solid',
    tags: ['Trees', 'Data structures'],
    scenario:
      '“A HashMap finds a key in O(1). So why does TreeMap exist? Why is a database index a tree? And why isn’t it a binary one?”',
    question: 'Compare hash tables, balanced binary trees and B-trees, and say where each is used.',
    points: [
      'Hash: fastest for exact keys, but no order: no ranges, no “next larger”, no sorting.',
      'A plain binary search tree becomes a list if keys arrive sorted. Balanced ones (red-black, AVL) rotate to keep the height near log n. `TreeMap` is red-black.',
      'A B-tree has hundreds of keys per node, sized to a disk page. A billion rows are 4 or 5 levels deep, so 4 or 5 page reads.',
      'Choose by question: “equal to” means hash; “between”, “sorted” or “starts with” means tree.',
    ],
    answer: `### Compare
| | HashMap | TreeMap | B-tree index |
|---|---|---|---|
| Find one | O(1) average | O(log n) | O(log n), few disk reads |
| Range, order | no | yes | yes |
| Memory | loose | node per entry | dense pages |
| Used in | caches, joins | order books, schedules | PostgreSQL, InnoDB, Oracle |

### Why height matters on disk
- A balanced binary tree with a billion keys has about 30 levels: 30 separate reads. With 300 keys per page it takes 4.
- The upper levels stay in memory, so usually only one real read is left.

### AVL or red-black?
- AVL is stricter: slightly faster lookups, more rotations when writing. Red-black is looser: a good middle, and what the JDK uses, also inside crowded HashMap buckets.

### B+ tree detail
- Values sit only in the leaves, and the leaves are linked. A range scan walks along them without going back up.

### Try it in words
- “All orders between 10:00 and 10:05”: go down once, then walk right along the leaves.`,
    pitfalls: [
      '“Trees are slower than hash tables, so avoid them”: a hash cannot answer a range at all.',
      'Forgetting that inserting sorted keys breaks a tree that doesn’t balance itself.',
    ],
    followUps: [
      ['How do you check that a binary tree is a valid search tree?', 'Pass down a minimum and a maximum for each node. Comparing only with the direct children misses errors deeper down.'],
      ['When would a database use a hash index?', 'For equality only, such as long URLs. In practice B-trees are nearly as fast and can do more, so hash indexes are rare.'],
    ],
    why: 'Trees are an Oracle favourite, and the link to indexes lets you move from theory to something you know well.',
  },
  {
    id: 'cs-3',
    title: 'BFS or DFS? Friends, Folders and Cycles',
    difficulty: 'Core',
    tags: ['Graphs', 'Basics'],
    scenario:
      'Three features on the board: “people you may know” within three steps, the total size of a folder tree, and detecting that module A needs B needs C needs A.',
    question: 'How do breadth-first and depth-first search differ, and which fits each feature?',
    points: [
      'BFS uses a queue and goes level by level, so it finds the shortest path by number of steps. Good for “within three steps”.',
      'DFS uses a stack or recursion and goes deep first. Good for folder sizes and cycle detection.',
      'Both visit each node and edge once: O(V + E). Both need a “visited” set, or a cycle runs forever.',
      'Memory differs: BFS keeps a whole level, DFS one path. A person with 5,000 friends makes BFS levels explode.',
    ],
    answer: `### BFS by levels
\`\`\`java
Queue<Long> queue = new ArrayDeque<>(List.of(me));
Set<Long> seen = new HashSet<>(Set.of(me));
for (int depth = 0; depth < 3 && !queue.isEmpty(); depth++)
    for (int i = queue.size(); i > 0; i--)
        for (long f : friends.of(queue.poll()))
            if (seen.add(f)) queue.add(f);
\`\`\`
### Cycle detection with DFS
- Give each node a state: not seen, **in progress**, done. Reaching a node that is *in progress* means a cycle. A plain visited set is not enough in a directed graph.

### How to store the graph
| | Adjacency list | Matrix |
|---|---|---|
| Memory | V + E | V² |
| “Neighbours of X” | direct | scan a row |
| “Is X linked to Y?” | search the list | O(1) |

- Real networks are sparse, so use lists: \`Map<Long, List<Long>>\`.

### In production
- Three steps out from a popular account touches millions of people. Real systems limit neighbours, calculate the list in advance, or search from **both ends** at once.
- Deep recursion ends in a StackOverflowError at some thousands of levels. Use your own stack.`,
    pitfalls: [
      'Marking a node visited when it leaves the queue instead of when it enters: it is added many times.',
      'Using DFS for the shortest path.',
    ],
    followUps: [
      ['When is BFS not enough for the shortest path?', 'When steps have different costs, such as minutes per road. Then you need Dijkstra.'],
      ['Which one does the garbage collector use?', 'It walks the object graph from the roots with a work list of its own, not recursion, for exactly the stack reason.'],
    ],
    why: 'Graphs are Uber’s and Google’s home ground. This is the entry ticket before the harder ones.',
  },
  {
    id: 'cs-4',
    title: 'How Does the App Know “Driver Arrives in 6 Minutes”?',
    difficulty: 'Hard',
    tags: ['Graphs', 'Shortest path'],
    scenario:
      '“The city has a million crossings and three million road pieces. Traffic changes every minute. Give me the time from the driver to the rider in under 50 ms.”',
    question: 'Which shortest-path algorithms exist, and why isn’t plain Dijkstra enough here?',
    points: [
      'Model: crossings are nodes, roads are edges, the weight is travel time now.',
      'BFS works for equal weights, Dijkstra for non-negative ones, Bellman-Ford with negative ones (and it finds negative cycles).',
      'Dijkstra expands in all directions. A* adds a guess of the remaining time (straight line at top speed) and heads for the target.',
      'At scale you prepare shortcuts in advance, so a query touches hundreds of nodes instead of hundreds of thousands.',
    ],
    answer: `### Choosing
| Algorithm | Weights | Cost | Use |
|---|---|---|---|
| BFS | all equal | V + E | fewest hops |
| Dijkstra | ≥ 0 | (V + E) log V | roads, networks |
| A* | ≥ 0, with a good guess | less in practice | maps, games |
| Bellman-Ford | may be negative | V × E | currency loops, routing |
| Floyd-Warshall | any, no negative cycle | V³ | all pairs, small graphs |

### Dijkstra in words
1. Start costs 0, everything else infinity. Put the start in a priority queue.
2. Take the cheapest node. Its cost is final.
3. For each neighbour: if the way through here is cheaper, update it and add it to the queue.
4. Skip entries that are already out of date.

### Why negative weights break it
- Step 2 says “final”. A negative road found later could still make it cheaper.

### What real systems add
- **Contraction hierarchies** or similar: precomputed shortcuts over main roads.
- Work inside cells of the map, with borders calculated in advance.
- The guess for A* must never be **higher** than the truth, or the path may not be the best.
- The final time is corrected by a model trained on real trips: turns, signals, monsoon.`,
    pitfalls: [
      'Running Dijkstra for each of 40 nearby drivers. Run it **once, backwards** from the rider.',
      'Forgetting one-way streets: the graph is directed.',
    ],
    followUps: [
      ['How do you find arbitrage between currencies?', 'Use -log(rate) as the weight. A negative cycle is a loop that earns money, and Bellman-Ford finds it.'],
      ['What if one road closes?', 'Set its weight very high in the live layer. Shortcuts that use it are recalculated for that cell only.'],
    ],
    why: 'An Uber classic that starts as an algorithm and becomes a design question. Know both halves.',
  },
  {
    id: 'cs-5',
    title: 'In Which Order Do We Start 40 Services?',
    difficulty: 'Solid',
    tags: ['Graphs', 'Topological sort'],
    scenario:
      'A new test environment must start 40 services. Orders needs Payments and Stock, Payments needs the vault, and so on. Last week two services waited for each other forever.',
    question: 'Which algorithm gives the order, how does it notice the loop, and what else uses it?',
    points: [
      'It is topological sorting on a directed graph: every service comes after everything it needs.',
      'Kahn’s algorithm: start everything that waits for nothing, remove it, repeat.',
      'If nodes are left over and none is free, there is a cycle, and those nodes contain it.',
      'The same idea runs Maven modules, Airflow tasks, Spring beans, spreadsheet cells and course plans.',
    ],
    answer: `### Kahn’s algorithm
\`\`\`java
Queue<Service> ready = all.stream().filter(s -> waits.get(s) == 0).collect(toCollection(ArrayDeque::new));
List<Service> order = new ArrayList<>();
while (!ready.isEmpty()) {
    Service s = ready.poll();
    order.add(s);
    for (Service d : neededBy.get(s))
        if (waits.merge(d, -1, Integer::sum) == 0) ready.add(d);
}
if (order.size() < all.size()) throw new CycleException(leftOver(all, order));
\`\`\`
- O(V + E). There may be many correct orders.

### Start in parallel
- Everything in \`ready\` at the same moment can start **together**. The rounds are the levels, and the longest chain is the shortest possible total time (the critical path).

### In real life
- Better than a perfect order: services that **wait and retry** when something they need is missing. Pods restart at any time, so the order never holds for long.

### Breaking a cycle
- Orders ↔ Payments: let one direction become an event, or move the shared part into a third service. A cycle at start-up is usually a design smell.`,
    pitfalls: [
      'Sorting by “number of dependencies”: 1 dependency can sit at the end of a long chain.',
      'Reporting only “cycle found”. Print the path A → B → C → A.',
    ],
    followUps: [
      ['Can you do it with DFS?', 'Yes. Add each node to the front of the result after all its neighbours are done. Reaching a node that is still in progress means a cycle.'],
      ['How does this help a build tool?', 'Only changed modules and those that depend on them must be rebuilt, in this order and in parallel where possible.'],
    ],
    why: 'Reported often in Google phone screens and Flipkart rounds. The real-world version shows you understand why.',
  },
  {
    id: 'cs-6',
    title: 'Finding Fraud Rings With Union-Find',
    difficulty: 'Hard',
    tags: ['Graphs', 'Union-Find'],
    scenario:
      'Accounts are linked when they share a phone, a card or a device. The risk team wants groups of linked accounts, updated as millions of links arrive.',
    question: 'How would you keep the groups up to date, and why is union-find a good fit?',
    points: [
      'A group is a connected component. BFS finds all of them, but doing it again after every new link is too slow.',
      'Union-find keeps a parent for each account. `find` follows parents to the root; `union` joins two roots.',
      'With path compression and union by size, each operation is almost constant time.',
      'It can only merge. Removing a link means rebuilding.',
    ],
    answer: `\`\`\`java
class Groups {
    private final Map<Long, Long> parent = new HashMap<>(); private final Map<Long, Integer> size = new HashMap<>();
    long find(long x) {
        parent.putIfAbsent(x, x);
        long root = x;
        while (parent.get(root) != root) root = parent.get(root);
        while (parent.get(x) != root) { long next = parent.get(x); parent.put(x, root); x = next; }  // compress
        return root;
    }
    boolean union(long a, long b) {
        long ra = find(a), rb = find(b);
        if (ra == rb) return false;                         // already together
        if (size.getOrDefault(ra, 1) < size.getOrDefault(rb, 1)) { long t = ra; ra = rb; rb = t; }
        parent.put(rb, ra);
        size.put(ra, size.getOrDefault(ra, 1) + size.getOrDefault(rb, 1));
        return true;
    }
}
\`\`\`
### Links through things
- Don’t connect accounts pairwise. Treat the phone number and the device as nodes too: 1,000 accounts on one device are 1,000 links, not 500,000.

### The danger: one giant group
- A hostel’s shared Wi-Fi or a shop’s tablet joins thousands of innocent people. Ignore values used by too many, and give links a weight.

### Where else it appears
- Islands in a grid, the cheapest network (Kruskal), merging duplicate customers, “are these two servers connected?”.`,
    pitfalls: [
      'Treating “connected” as “guilty”. It is a signal for a review, not a verdict.',
      'Skipping compression: the parent chain becomes a long list.',
    ],
    followUps: [
      ['How do you do it for billions of links?', 'A batch job on Spark: every node repeatedly takes the smallest id among its neighbours until nothing changes. Union-find then handles the new links of the day.'],
      ['How do you remove a link?', 'Union-find can’t. Rebuild that group from its remaining links, or rebuild everything nightly.'],
    ],
    why: 'A structure of 20 lines that many forget. In a payments story it stays with the interviewer.',
  },
  {
    id: 'cs-7',
    title: 'Seeing Dynamic Programming: The Best Coupon Combination',
    difficulty: 'Solid',
    tags: ['Dynamic programming', 'Recursion'],
    scenario:
      'Checkout must choose coupons to get the highest discount within a limit of ₹500. The recursive version is right, and with 40 coupons it never finishes.',
    question: 'How do you recognise a dynamic programming problem, and how do you get from the slow recursion to a fast solution?',
    points: [
      'Two signs: a big answer is built from smaller answers, and the same small question comes up again and again.',
      'Write the recursion first: for each coupon, take it or leave it. Without memory that is 2⁴⁰ paths.',
      'Memoise: the answer depends only on (coupon index, limit left). That is 40 × 501 states.',
      'Then, if you like, fill a table from the bottom up and keep only the last row.',
    ],
    answer: `### 1. Recursion
\`\`\`java
int best(int i, int left) {
    if (i == coupons.size()) return 0;
    int skip = best(i + 1, left);
    Coupon c = coupons.get(i);
    int take = c.cost() <= left ? c.value() + best(i + 1, left - c.cost()) : 0;
    return Math.max(skip, take);
}
\`\`\`
### 2. Remember
- Put \`Integer[][] memo\` in front: if \`memo[i][left]\` is known, return it. From 2ⁿ to n × limit.

### 3. Table, one row
\`\`\`java
int[] dp = new int[limit + 1];
for (Coupon c : coupons)
    for (int left = limit; left >= c.cost(); left--)      // backwards: use each coupon once
        dp[left] = Math.max(dp[left], c.value() + dp[left - c.cost()]);
\`\`\`
### Questions that lead you there
1. What is the **last decision**? (take or leave the last coupon)
2. What must I **know** to decide? That is the state.
3. How many states, and how much work per state? That is the running time.

### Families worth knowing
| Family | Everyday version |
|---|---|
| Knapsack | coupons, server packing |
| Two strings | diff, spelling |
| On a line | best days to buy, schedule jobs |
| On a grid | cheapest path |

- Practise them on the linked sheets. Here the point is to see the shape.`,
    pitfalls: [
      'Jumping to the table before you have a correct recursion.',
      'Keeping too much in the state, which makes it as slow as before.',
    ],
    followUps: [
      ['Memoisation or bottom-up?', 'Memoisation is easier to write and only visits the states it needs. Bottom-up avoids deep recursion and lets you save memory.'],
      ['Why does the inner loop run backwards?', 'Forwards, `dp[left - cost]` could already include this coupon, so it could be used twice. That is right for unlimited coupons, wrong here.'],
    ],
    why: 'DP frightens people, so interviewers look for a method. Saying the three questions aloud is worth more than remembering a formula.',
  },
  {
    id: 'cs-8',
    title: 'When the Obvious Greedy Answer Is Wrong',
    difficulty: 'Solid',
    tags: ['Greedy', 'Dynamic programming'],
    scenario:
      'A kiosk gives change with as few coins as possible: always take the biggest coin that fits. It works for Indian coins. The company launches in a park with tokens of 1, 3 and 4. For 6 it gives 4+1+1.',
    question: 'When is a greedy algorithm correct, and how do you find out?',
    points: [
      'Greedy takes the best local choice and never goes back. It is fast and simple, but only right if a local best always leads to the global best.',
      'For 1, 3, 4 the best is 3+3. Greedy fails, and dynamic programming finds it.',
      'Test it: look for a small counterexample first. If you can’t find one, argue by exchange: any best solution can be changed into the greedy one without getting worse.',
      'Greedy is right for: most meetings in one room (earliest end first), Huffman coding, Dijkstra, cheapest network.',
    ],
    answer: `### The counterexample
| Amount | Greedy | Best |
|---|---|---|
| 6 | 4+1+1 = 3 | 3+3 = 2 |
| 8 | 4+4 = 2 | 4+4 = 2 |

- One success proves nothing. One failure proves everything.

### The DP version
\`\`\`java
int[] coins = {1, 3, 4}, dp = new int[amount + 1];
Arrays.fill(dp, 1, amount + 1, amount + 1);        // "impossible"
for (int a = 1; a <= amount; a++)
    for (int c : coins) if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
\`\`\`
### Greedy that works: meeting rooms
- To fit as many meetings as possible in one room, take the one that **ends** first. Not the shortest, and not the earliest start: both have easy counterexamples.

### In production
- Greedy is often good **enough**: packing pods onto nodes, assigning drivers. The perfect answer may cost too much time. Say that you are choosing speed on purpose, and how far off it can be.`,
    pitfalls: [
      'Trusting greedy because it passed three examples.',
      'Reaching for DP when sorting plus one pass is provably right.',
    ],
    followUps: [
      ['Is matching each rider to the nearest driver optimal?', 'No. The nearest driver for me may be the only one for you. Collecting requests for a few seconds and matching them together gives shorter waits overall.'],
      ['Why is Dijkstra greedy and still correct?', 'With non-negative weights, the cheapest open node can’t become cheaper later, so the local choice is safe.'],
    ],
    why: 'Google and Amazon like to watch you test your own idea. Finding the counterexample yourself is the best moment of the round.',
  },
  {
    id: 'cs-9',
    title: '“Mohd. Imran” and “Mohammed Imraan”: Matching Names',
    difficulty: 'Hard',
    tags: ['Strings', 'Dynamic programming'],
    scenario:
      'KYC compares the name on the PAN with the one on the bank account. Exact comparison rejects 18% of honest customers.',
    question: 'How do you measure how similar two names are, and how would you build the check?',
    points: [
      'Edit distance (Levenshtein): the fewest insertions, deletions and replacements to get from one text to the other. It is a small DP over two strings.',
      'Turn it into a score: `1 - distance / longer length`.',
      'Prepare first: lower case, no dots or titles, expand known short forms, sort the words.',
      'Use three zones: accept, reject, and send to a person in between. Measure both kinds of mistake.',
    ],
    answer: `### The table
\`\`\`java
int[][] d = new int[a.length() + 1][b.length() + 1];
for (int i = 0; i <= a.length(); i++) d[i][0] = i;
for (int j = 0; j <= b.length(); j++) d[0][j] = j;
for (int i = 1; i <= a.length(); i++)
    for (int j = 1; j <= b.length(); j++)
        d[i][j] = Math.min(Math.min(d[i-1][j], d[i][j-1]) + 1,
                           d[i-1][j-1] + (a.charAt(i-1) == b.charAt(j-1) ? 0 : 1));
\`\`\`
- O(n × m): nothing for names, too slow for long documents.

### Preparation does most of the work
1. Remove \`Mr\`, \`Smt\`, \`Dr\` and punctuation.
2. Known pairs: \`Mohd\`, \`Md\` → \`Mohammed\`; \`Kr\` → \`Kumar\`.
3. Sort the words: “Rao Priya” = “Priya Rao”.
4. Initials: “S. Kumar” fits “Suresh Kumar”, with a lower score.

### Other measures
| Measure | Good for |
|---|---|
| Jaro-Winkler | short names, same beginning |
| Sound codes | different spelling, same sound |
| Shared letter groups (n-grams) | searching millions quickly |

- To search a whole customer base, first find candidates with an n-gram index, then score only those.

### Fairness
- Check the error rate by language and region. A rule tuned on one group’s names rejects another’s.`,
    pitfalls: [
      'A hard threshold with nobody looking at the cases in between.',
      'Treating a name match as proof of identity. It is one signal among several.',
    ],
    followUps: [
      ['Where else does this DP appear?', '`git diff`, spell checkers, “did you mean” in Maven and Git, and comparing DNA. Longest common subsequence is its close relative.'],
      ['Can you save memory?', 'Yes. Each row needs only the one above it, so two rows are enough for the distance.'],
    ],
    why: 'A very Indian problem with a textbook algorithm inside. It shows DP is not only for whiteboards.',
  },
  {
    id: 'cs-10',
    title: 'Sort a 100 GB File With 4 GB of Memory',
    difficulty: 'Hard',
    tags: ['Sorting', 'Heaps', 'Big data'],
    scenario:
      '“Here is a log file of 100 GB. Sort it by timestamp. The machine has 4 GB of memory and a big disk. No, you can’t buy a bigger one.”',
    question: 'How does external sorting work, and what do you watch for?',
    points: [
      'Split: read about 2 GB, sort it in memory, write it to disk. That gives around 50 sorted files.',
      'Merge: open all 50 and always take the smallest front line, using a priority queue with one entry per file.',
      'Everything is read and written twice, in order. Sequential disk access is what makes it fast.',
      'Watch the details: big buffers, limits on open files, equal timestamps, and disk space for a second copy.',
    ],
    answer: `### The merge
\`\`\`java
record Head(String line, long time, int run) {}
PriorityQueue<Head> heap = new PriorityQueue<>(
    Comparator.comparingLong(Head::time).thenComparingInt(Head::run));     // stable
for (int r = 0; r < runs.size(); r++) push(heap, runs.get(r), r);
while (!heap.isEmpty()) {
    Head h = heap.poll();
    out.write(h.line()); out.newLine();
    push(heap, runs.get(h.run()), h.run());        // next line of the same file
}
\`\`\`
- n lines and k files: O(n log k). With 50 files that is about six comparisons per line.

### Numbers
- 100 GB in, 100 GB out, twice: 400 GB of traffic. At 500 MB/s about 13 minutes, plus the sorting.

### In Java
- 2 GB of text needs far more than 2 GB as Strings. Sort \`byte[]\` lines or (timestamp, position) pairs, and choose smaller chunks.
- Give each file a buffer of a few MB, or the disk jumps between 50 places.

### Where it is used
- \`sort\` in Linux does exactly this. Databases do it when a sort doesn’t fit in \`work_mem\`. Merging is also the heart of Cassandra’s compaction and of MapReduce.

### Before you write it
- Logs are nearly sorted already. A small heap that holds the last few seconds may be enough.`,
    pitfalls: [
      'Reading the whole file “as a stream” and calling `.sorted()`: it collects everything in memory.',
      'Merging the files two at a time: many more passes over the disk.',
    ],
    followUps: [
      ['And with 10 machines?', 'Take a sample to find split points, send each range of times to one machine, and sort there. The parts are then in order without a merge.'],
      ['How do you find the 100 most frequent IPs in the same file?', 'Split by hash of the IP, so each IP is in one file. Count each file in memory, keep a heap of 100, combine.'],
    ],
    why: 'An old question that never gets old: Amazon, Oracle and Google use it to connect algorithms with real hardware.',
  },
];
