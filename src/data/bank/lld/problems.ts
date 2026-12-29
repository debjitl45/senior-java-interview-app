import type { Authored } from '../author';

/** The machine-coding and low-level design problems product companies reuse. */
export const LLD_PROBLEMS: Authored[] = [
  {
    id: 'lld-10',
    title: 'How to Survive a 90-Minute Machine Coding Round',
    difficulty: 'Solid',
    tags: ['Machine coding', 'Interview skills'],
    scenario:
      'You get a two-page problem, an empty IDE and 90 minutes. Last time you drew perfect class diagrams and had nothing running at the end.',
    question: 'How do you plan and spend the time, and what do reviewers look for?',
    points: [
      'Working code first: the listed features run from a `main` or a test, in memory, no database and no framework.',
      'Plan: 10 minutes to read and ask, 10 for the main classes and interfaces, 50 to build in working slices, 20 to test and tidy.',
      'Reviewers look at correctness, clear classes, easy extension where the problem hints at change, and handling of bad input.',
      'Mention concurrency, and handle it where two users can really collide, such as booking the same seat.',
    ],
    answer: `### The clock
| Minutes | Do |
|---|---|
| 0–10 | Read twice. List must-haves. Ask what is out of scope |
| 10–20 | Entities, services, one repository interface per entity |
| 20–70 | One feature end to end, run it, then the next |
| 70–85 | Edge cases, custom exceptions, a few tests |
| 85–90 | Read it as the reviewer. Delete dead code |

### A layout that always works
\`\`\`text
model/       Order, Item, enums
repository/  interface + InMemory... (ConcurrentHashMap)
service/     the rules
strategy/    the part the problem says "may change"
Main.java    a driver that shows every feature
\`\`\`
### Where to put flexibility
- Look for hints: “currently only cashback, later vouchers” means an interface there, and nowhere else.

### In the review after it
- Explain one trade-off you made, one thing you would do next, and how it would change with a real database.
- Many rounds ask you to add a feature live. Small classes make that easy.`,
    pitfalls: [
      'Spending an hour on design and having nothing that runs.',
      'Adding Spring, a database or a UI that nobody asked for.',
    ],
    followUps: [
      ['Is it fine to use a map as the database?', 'Yes, it is expected. Put it behind a repository interface so the answer to “and with MySQL?” is one new class.'],
      ['How much testing is enough?', 'Two or three tests of the main rules and one failure case. They also save you when you change something at minute 80.'],
    ],
    why: 'Flipkart, PhonePe, Swiggy, Uber and others are known for this round. More people fail on time than on skill.',
  },
  {
    id: 'lld-11',
    title: 'Design a Parking Lot',
    difficulty: 'Solid',
    tags: ['LLD', 'OOP'],
    scenario:
      '“Several floors, bikes, cars and trucks. Give a ticket at entry, calculate the fee at exit, show free spots per floor. Pricing may change.”',
    question: 'Walk through the classes, the main flow and the parts that can change.',
    points: [
      'Entities: `ParkingLot`, `Floor`, `Spot(size)`, `Vehicle(type)`, `Ticket(entry time, spot)`.',
      'Two things vary, so make them strategies: how a spot is chosen, and how the fee is calculated.',
      'Keep free spots per size in a queue, so finding one is O(1) and not a scan.',
      'Two gates can pick the same spot: taking it from a concurrent queue is atomic, so only one car gets it.',
    ],
    answer: `### Core classes
\`\`\`java
enum Size { SMALL, MEDIUM, LARGE }
record Spot(String id, int floor, Size size) {}
record Ticket(String id, String plate, Spot spot, Instant in) {}

class ParkingLot {
    private final Map<Size, Queue<Spot>> free;          // ConcurrentLinkedQueue
    private final Map<String, Ticket> active = new ConcurrentHashMap<>();
    private final PricingPolicy pricing; private final Clock clock;

    Ticket park(Vehicle v) {
        for (Size s : v.type().sizesThatFit()) {        // smallest first
            Spot spot = free.get(s).poll();             // atomic
            if (spot != null) return open(v, spot);
        }
        throw new LotFullException(v.type());
    }
    Money leave(String ticketId) {
        Ticket t = active.remove(ticketId);             // only one exit wins
        if (t == null) throw new UnknownTicketException(ticketId);
        Money fee = pricing.fee(t, clock.instant());
        free.get(t.spot().size()).add(t.spot());
        return fee;
    }
}
interface PricingPolicy { Money fee(Ticket t, Instant out); }
\`\`\`
### Say these out loud
- **A bike in a car spot?** A rule: ask. Here a vehicle lists the sizes it fits, smallest first.
- **Nearest spot first?** Use a priority queue by distance from the gate.
- **Display board**: an \`AtomicInteger\` per floor and size.
- \`Clock\` is injected so a test can park for three hours in a millisecond.

### Growing it
- Monthly passes: another \`PricingPolicy\`. Electric charging: a feature on the spot, matched when choosing.
- Real gates on several machines: the free list moves to a database row claimed with a conditional update.`,
    pitfalls: [
      'Subclasses `BikeSpot`, `CarSpot` and `TruckSpot` with no behaviour of their own. An enum is enough.',
      'A fee calculation inside `Ticket`: pricing is what changes most.',
    ],
    followUps: [
      ['How do you handle a lost ticket?', 'Search active tickets by number plate, or charge a fixed maximum. It is a second index, not a new design.'],
      ['How would you test two cars racing for the last spot?', 'Start two threads on a latch, then assert that exactly one gets a ticket and one gets LotFullException.'],
    ],
    why: 'The most common LLD question of all. Clear classes, a pricing strategy and the race on the last spot are what they tick off.',
  },
  {
    id: 'lld-12',
    title: 'Design Splitwise',
    difficulty: 'Hard',
    tags: ['LLD', 'Machine coding'],
    scenario:
      '“Friends add shared expenses: equally, by exact amounts or by percent. Show who owes whom, and simplify the debts.”',
    question: 'Design the classes and the balance logic, and explain how to simplify debts.',
    points: [
      'An `Expense` has a payer, an amount and shares. A `SplitStrategy` turns the input into shares: equal, exact, percent.',
      'Validate that the shares add up to the total, and decide who takes the last paisa.',
      'Keep a net balance per pair, or per person in a group. An expense only adds and subtracts.',
      'Simplify: match the biggest debtor with the biggest creditor until everyone is at zero. At most n-1 payments.',
    ],
    answer: `### Splitting
\`\`\`java
interface SplitStrategy { Map<User, Long> split(long paise, List<Part> parts); }

class EqualSplit implements SplitStrategy {
    public Map<User, Long> split(long total, List<Part> parts) {
        long each = total / parts.size(), left = total % parts.size();
        Map<User, Long> out = new LinkedHashMap<>();
        for (Part p : parts) out.put(p.user(), each + (left-- > 0 ? 1 : 0));   // ₹100 / 3
        return out;
    }
}
\`\`\`
### Balances
\`\`\`java
void add(Expense e) {
    net.merge(e.payer(), e.total(), Long::sum);
    e.shares().forEach((user, share) -> net.merge(user, -share, Long::sum));
}
\`\`\`
- The sum of all balances is **always zero**. Test exactly that.

### Simplify
\`\`\`java
PriorityQueue<Balance> owes, gets;           // biggest first
while (!owes.isEmpty()) {
    Balance d = owes.poll(), c = gets.poll();
    long pay = Math.min(d.amount(), c.amount());
    out.add(new Transfer(d.user(), c.user(), pay));
    if (d.amount() > pay) owes.add(d.minus(pay));
    if (c.amount() > pay) gets.add(c.minus(pay));
}
\`\`\`
- This gives few payments, not always the fewest possible: the true minimum is a hard problem (it hides subset sum). Saying so earns points.

### Also mention
- Editing an expense: undo the old shares, apply the new ones. Keep the expenses as the source and treat balances as calculated.
- Group and personal balances are separate.`,
    pitfalls: [
      'Using double for amounts.',
      'Storing only balances: then no one can answer “why do I owe ₹340?”.',
    ],
    followUps: [
      ['How do you settle up?', 'Record a payment as its own entry: from, to, amount. It changes the balance like an expense and stays in the history.'],
      ['What about different currencies?', 'Keep a balance per currency, or convert at the rate on the expense date and store that rate.'],
    ],
    why: 'Popular at Amazon and Flipkart. It combines a strategy, money handling and a small algorithm in 45 minutes.',
  },
  {
    id: 'lld-13',
    title: 'Design Seat Booking for a Movie App',
    difficulty: 'Hard',
    tags: ['LLD', 'Concurrency'],
    scenario:
      '“Show halls, shows and seats. A user picks seats, gets 8 minutes to pay, and nobody else can take them. Two people always click the same seat.”',
    question: 'Design the classes and make double booking impossible.',
    points: [
      'Entities: `Show`, `Seat`, `ShowSeat` (a seat for one show, with its status), `Booking`.',
      'Hold first, then pay: AVAILABLE to HELD with an owner and an expiry, then BOOKED after payment.',
      'The hold must be one atomic step for all chosen seats: all or nothing.',
      'Expired holds count as free when somebody asks. A clean-up job is only housekeeping.',
    ],
    answer: `### In memory (machine coding)
\`\`\`java
class ShowSeats {
    private final Map<String, Hold> holds = new HashMap<>();
    private final Set<String> booked = new HashSet<>();

    synchronized Hold hold(String user, Set<String> seats) {        // one lock per show
        Instant now = clock.instant();
        for (String s : seats) {
            Hold h = holds.get(s);
            if (booked.contains(s) || (h != null && h.until().isAfter(now) && !h.user().equals(user)))
                throw new SeatTakenException(s);
        }
        Hold mine = new Hold(user, seats, now.plus(HOLD_TIME));
        seats.forEach(s -> holds.put(s, mine));
        return mine;
    }
}
\`\`\`
- A lock **per show** is enough: shows never compete with each other.

### With a database
\`\`\`sql
UPDATE show_seat SET status = 'HELD', held_by = :u, held_until = now() + interval '8 minutes'
WHERE show_id = :show AND seat_id IN (:seats)
  AND (status = 'AVAILABLE' OR (status = 'HELD' AND held_until < now()));
\`\`\`
- If the count of changed rows is not the number of seats, roll back.

### Payment arrives late
- The hold expired at 8:00 and payment succeeds at 8:03. Try to book; if the seat is gone, refund automatically. Never keep the money without the seat.

### Pricing and rules
- \`PricingStrategy\` for weekend and recliner prices. Limits, such as at most ten seats, are checks before the hold.`,
    pitfalls: [
      'Checking availability first and booking in a second step without a lock.',
      'Locking the whole hall or the whole service for one seat.',
    ],
    followUps: [
      ['What if ten thousand people want one show?', 'Put them in a waiting queue and let them in at a rate the database can handle. The seat logic itself stays the same.'],
      ['Optimistic or pessimistic?', 'The conditional update is optimistic and short. For a few very hot seats, taking a Redis lock first avoids many failed updates.'],
    ],
    why: 'The best LLD question for concurrency. If two threads can get the same seat, the rest of the design hardly matters.',
  },
  {
    id: 'lld-14',
    title: 'Design an Elevator System',
    difficulty: 'Hard',
    tags: ['LLD', 'Scheduling'],
    scenario:
      '“Ten floors, three lifts. People press up or down outside and a floor number inside. Don’t make me wait while an empty lift stands next to me.”',
    question: 'Design the classes and the way lifts are chosen and moved.',
    points: [
      'Two kinds of request: a hall call (floor, direction) and a car call (floor, inside one lift).',
      'A `Dispatcher` picks a lift for each hall call through a strategy; each lift plans its own stops.',
      'Each lift moves like a disk arm (LOOK): keep going in one direction while there are stops, then turn.',
      'Two sorted sets of stops, above and below, give the next floor quickly.',
    ],
    answer: `### One lift
\`\`\`java
class Lift {
    int floor; Direction dir = IDLE;
    final NavigableSet<Integer> stops = new TreeSet<>();

    void step() {
        if (stops.isEmpty()) { dir = IDLE; return; }
        if (dir == IDLE) dir = stops.first() > floor ? UP : DOWN;
        Integer next = dir == UP ? stops.ceiling(floor) : stops.floor(floor);
        if (next == null) { dir = dir.opposite(); return; }     // nothing ahead: turn
        if (next == floor) { stops.remove(floor); openDoors(); return; }
        floor += dir == UP ? 1 : -1;
    }
}
\`\`\`
### Choosing a lift
\`\`\`java
interface DispatchStrategy { Lift choose(List<Lift> lifts, HallCall call); }
\`\`\`
- Cost idea: distance if the lift is idle or already coming that way; otherwise distance to its last stop and back.
- Skip lifts that are full or out of service.

### A clear simulation
- A \`Clock\` tick calls \`step()\` on every lift. That makes the whole thing testable without threads: “after 6 ticks lift 1 is on floor 4”.

### States of the doors
- MOVING, DOORS_OPEN, IDLE, OUT_OF_SERVICE. A lift must never move with its doors open: check it in one place.`,
    pitfalls: [
      'First come, first served: the lift runs up and down past waiting people.',
      'One thread per lift sharing unprotected sets with the dispatcher.',
    ],
    followUps: [
      ['How do you handle the morning rush?', 'A different strategy: send idle lifts back to the ground floor, or serve odd and even floors separately.'],
      ['How would you stop someone waiting forever?', 'Add waiting time to the cost, so an old call becomes more and more attractive.'],
    ],
    why: 'Asked at Microsoft and Amazon. The design is half the answer; a simple, testable movement rule is the other half.',
  },
  {
    id: 'lld-15',
    title: 'Design a Logging Library',
    difficulty: 'Solid',
    tags: ['LLD', 'Patterns'],
    scenario:
      '“Build a small logger: levels, several destinations, different formats. Logging must not slow the request down.”',
    question: 'Design it, and show which patterns appear naturally.',
    points: [
      '`Logger` checks the level first and creates a `LogEvent`. `Appender` writes it somewhere. `Formatter` turns it into text.',
      'One logger can have many appenders, each with its own level and format.',
      'To stay fast, put events in a bounded queue; one background thread writes in batches.',
      'Decide what happens when the queue is full: block, drop debug lines, or count the losses. Say it aloud.',
    ],
    answer: `\`\`\`java
enum Level { DEBUG, INFO, WARN, ERROR }
record LogEvent(Instant at, Level level, String logger, String message, Throwable error) {}

interface Appender { void append(LogEvent e); }
interface Formatter { String format(LogEvent e); }

class Logger {
    void log(Level l, Supplier<String> message) {
        if (l.compareTo(level) < 0) return;               // cheapest check first
        var e = new LogEvent(clock.instant(), l, name, message.get(), null);
        for (Appender a : appenders) a.append(e);
    }
}
\`\`\`
### Async as a decorator
\`\`\`java
class AsyncAppender implements Appender {
    private final BlockingQueue<LogEvent> queue = new ArrayBlockingQueue<>(10_000);
    private final LongAdder dropped = new LongAdder();
    public void append(LogEvent e) {
        if (queue.offer(e)) return;
        if (e.level().compareTo(Level.WARN) >= 0) next.append(e);   // never lose errors
        else dropped.increment();
    }
}
\`\`\`
### Patterns that appeared
- Strategy (formatter), Decorator (async around file), Observer or composite (many appenders), Singleton (the registry of loggers).

### Details people like
- A \`Supplier\` or \`{}\` placeholders avoid building text that is never written.
- Rolling files by size and date.
- On shutdown, empty the queue with a time limit.
- One failing appender must not stop the others.`,
    pitfalls: [
      'An unbounded queue: a slow disk becomes an OutOfMemoryError.',
      'Writing to the file inside a global `synchronized` block in the request thread.',
    ],
    followUps: [
      ['How do you add the request id to every line?', 'Keep it in a ThreadLocal context (MDC) and copy it into the event on the calling thread, because the writer thread doesn’t have it.'],
      ['How do you change the level without a restart?', 'Keep the level in a volatile field and expose a setter through an admin endpoint, as Spring Boot’s `/actuator/loggers` does.'],
    ],
    why: 'Everyone has used a logger, so the discussion gets deep quickly: performance, back-pressure and failure.',
  },
  {
    id: 'lld-16',
    title: 'Design an In-Memory Cache With Pluggable Eviction',
    difficulty: 'Hard',
    tags: ['LLD', 'Concurrency'],
    scenario:
      '“A generic cache with a maximum size and a time to live. LRU now, LFU next month. Many threads.”',
    question: 'Design the classes so that eviction can be changed, and make it thread-safe.',
    points: [
      '`Cache<K,V>` keeps the data. An `EvictionPolicy<K>` is told about reads, writes and removals, and names the next victim.',
      'LRU: a map plus a doubly linked list gives O(1) for everything.',
      'Expiry: check it on read, and clean the rest in the background.',
      'Start with one lock and say why. Then discuss splitting into segments, and that in production you would use Caffeine.',
    ],
    answer: `\`\`\`java
interface EvictionPolicy<K> {
    void touched(K key);
    void removed(K key);
    K victim();
}
class LruPolicy<K> implements EvictionPolicy<K> {
    private final LinkedHashSet<K> order = new LinkedHashSet<>();
    public void touched(K k) { order.remove(k); order.add(k); }   // newest at the end
    public void removed(K k) { order.remove(k); }
    public K victim() { return order.iterator().next(); }
}
class LocalCache<K, V> {
    private final Map<K, Entry<V>> data = new HashMap<>();
    private final ReentrantLock lock = new ReentrantLock();

    Optional<V> get(K key) {
        lock.lock();
        try {
            Entry<V> e = data.get(key);
            if (e == null) return Optional.empty();
            if (e.expired(clock)) { remove(key); return Optional.empty(); }
            policy.touched(key);
            return Optional.of(e.value());
        } finally { lock.unlock(); }
    }
}
\`\`\`
### Why not ConcurrentHashMap alone?
- A read changes the LRU order as well, so map and order must change **together**. Two thread-safe parts don’t make a safe whole.

### Making it scale
- Split by hash into 16 caches, each with its own lock and 1/16 of the size.
- Caffeine writes reads into small buffers and updates the order later, so reads hardly wait.

### Loading
- \`get(key, loader)\` must call the loader once per key, or fifty threads query the database together. Never hold the big lock while loading.`,
    pitfalls: [
      'A read-write lock for LRU: a “read” writes, so it is wrong.',
      'Counting entries when the values differ greatly in size. Offer a weight.',
    ],
    followUps: [
      ['How do you do LFU in O(1)?', 'Keep a map from count to an ordered set of keys, plus the current minimum count. On a hit, move the key to the next count.'],
      ['What would you measure?', 'Hit rate, evictions, load time and size. A cache without a hit rate is a guess.'],
    ],
    why: 'It mixes design, data structures and threads in one problem, so it fits any level.',
  },
  {
    id: 'lld-17',
    title: 'Machine Coding: A Wallet With Cashback',
    difficulty: 'Hard',
    tags: ['LLD', 'Machine coding', 'Payments'],
    scenario:
      '“Users add money, send it to each other and get cashback from offers: first payment, 10% up to ₹50, and more next month. Show each user’s history. In memory, 90 minutes.”',
    question: 'Design it so that money is never lost or created, and offers are easy to add.',
    points: [
      'Store entries, not only a balance: each transfer writes a debit and a credit with the same transaction id.',
      'A transfer is one atomic step on two accounts. Lock them in a fixed order (by id) to avoid deadlock.',
      'An `Offer` is an interface: does it apply, and how much? Cashback is just another transfer, from a promotions account.',
      'A client-supplied request id makes a retry safe.',
    ],
    answer: `### Transfer
\`\`\`java
Receipt send(String requestId, String from, String to, long paise) {
    if (paise <= 0 || from.equals(to)) throw new InvalidTransferException();
    return done.computeIfAbsent(requestId, id -> {
        Account a = accounts.get(from), b = accounts.get(to);
        Account first = a.id().compareTo(b.id()) < 0 ? a : b, second = first == a ? b : a;
        synchronized (first) { synchronized (second) {
            a.debit(id, paise);        // throws when the balance is too low
            b.credit(id, paise);
        } }
        return new Receipt(id, paise);
    });
}
\`\`\`
- If \`debit\` throws, nothing is stored under the request id, so the user can add money and try again.

### Offers
\`\`\`java
interface Offer { long cashback(Payment p, History h); }      // 0 = doesn't apply

record PercentOffer(int percent, long maxPaise) implements Offer {
    public long cashback(Payment p, History h) { return Math.min(maxPaise, p.paise() * percent / 100); }
}
\`\`\`
- A policy decides between several offers: best one or all of them. **Ask**.

### Tests that prove it
1. The sum of all balances, including promotions, never changes in a transfer.
2. Two threads sending A to B and B to A 10,000 times: no deadlock, same total.
3. The same request id twice moves the money once.`,
    pitfalls: [
      '`balance -= amount` with no history: you cannot explain or repair anything.',
      'Locking sender then receiver: two opposite transfers deadlock.',
    ],
    followUps: [
      ['How does it change with a database?', 'One transaction: insert both entries and update balances with `WHERE balance >= :amount`, with a unique index on the request id.'],
      ['How do you undo a payment?', 'Add a reverse transfer that points to the original. Entries are never changed or deleted.'],
    ],
    why: 'Close to problems reported at Flipkart and PhonePe. Correct money handling matters more than pretty classes.',
  },
  {
    id: 'lld-18',
    title: 'Design Snake and Ladder',
    difficulty: 'Solid',
    tags: ['LLD', 'OOP'],
    scenario:
      'A friendly warm-up at many product companies: “2 to 4 players, a 100-square board, snakes and ladders. Now add two dice. Now a square that skips a turn.”',
    question: 'Design it so that the later requests are easy.',
    points: [
      '`Board` maps a square to an effect. Snakes and ladders are the same thing: a jump from one square to another.',
      '`Dice` is an interface, so two dice, or a loaded one in tests, is one new class.',
      '`Game` runs the turns with a queue of players and knows the winning rule.',
      'New squares are new effects, not new `if` lines in the loop.',
    ],
    answer: `\`\`\`java
interface Dice { int roll(); }
interface Effect { void apply(Player p, Game g); }

record Jump(int to) implements Effect {                  // snake or ladder
    public void apply(Player p, Game g) { p.moveTo(to); }
}
record SkipTurn() implements Effect { public void apply(Player p, Game g) { g.skipNext(p); } }

class Game {
    private final Deque<Player> turns; private final Map<Integer, Effect> board; private final Dice dice;

    Player play() {
        while (true) {
            Player p = turns.pollFirst();
            if (!skipped.remove(p)) {
                int target = p.square() + dice.roll();
                if (target <= size) p.moveTo(target);              // needs the exact number
                Effect e = board.get(p.square());
                if (e != null) e.apply(p, this);
                if (p.square() == size) return p;
            }
            turns.addLast(p);
        }
    }
}
\`\`\`
### Check the board when you build it
- No jump on the first or last square, no two effects on one square, and no loops such as 10 → 40 → 10.

### Test with fixed dice
\`\`\`java
Dice fixed = new ListDice(4, 6, 1);     // same game every time
\`\`\`
### Extensions they ask for
| Request | Change |
|---|---|
| Two dice | \`new SumDice(d1, d2)\` |
| A six rolls again | rule in \`Game\`, limit it to three |
| Undo or replay | keep a list of moves |`,
    pitfalls: [
      'Separate `Snake` and `Ladder` classes with the same fields and logic.',
      '`new Random()` inside Game: no test can be repeated.',
    ],
    followUps: [
      ['How do you make it multiplayer over the network?', 'The server owns the game and the dice. Clients send “roll”, the server checks whose turn it is and sends the new state to everyone.'],
      ['What if a jump lands on another jump?', 'Decide the rule: apply effects until the square has none, and forbid loops when building the board.'],
    ],
    why: 'It looks like a toy. What they grade is whether the second and third requests are painful.',
  },
  {
    id: 'lld-19',
    title: 'Design a Meeting-Room Scheduler',
    difficulty: 'Solid',
    tags: ['LLD', 'Intervals'],
    scenario:
      '“Book a room for a time slot, list free rooms, no overlaps. Then: repeat every Monday, and find a slot that suits five people.”',
    question: 'Design the data structure and API, and handle two people booking the same slot.',
    points: [
      'Keep each room’s bookings in a `TreeMap` by start time. Only the neighbours before and after can overlap.',
      'Overlap rule for half-open times: `a.start < b.end && b.start < a.end`. A meeting ending at 10 doesn’t clash with one that starts at 10.',
      'Check and insert under one lock per room, or let the database reject overlaps.',
      'Choosing a room is a strategy: smallest that fits, or same floor.',
    ],
    answer: `\`\`\`java
class Room {
    private final NavigableMap<Instant, Booking> byStart = new TreeMap<>();

    synchronized Booking book(String who, Instant from, Instant to) {
        if (!from.isBefore(to)) throw new IllegalArgumentException("Empty slot");
        var before = byStart.lowerEntry(to);                    // last one starting before we end
        if (before != null && before.getValue().end().isAfter(from))
            throw new SlotTakenException(before.getValue());
        Booking b = new Booking(who, from, to);
        byStart.put(from, b);
        return b;
    }
}
\`\`\`
- O(log n) per booking. One look at the neighbour is enough because the saved bookings never overlap each other.

### A common free slot for five people
1. Collect all their busy intervals and sort by start.
2. Merge the overlapping ones.
3. The gaps between are free for everyone. Return the first that is long enough and inside working hours.

### Repeating meetings
- Store the **rule** (“every Monday 10:00 Asia/Kolkata until June”) and exceptions, not 500 rows. Expand it for the days being shown.
- Checking conflicts for “forever” is impossible: check up to a horizon, such as one year.

### In PostgreSQL
\`\`\`sql
EXCLUDE USING gist (room_id WITH =, tstzrange(starts, ends) WITH &&)
\`\`\`
- The database refuses any overlap, whatever the application does.`,
    pitfalls: [
      'Comparing with every booking, or with only the start times.',
      'Forgetting time zones when people sit in Pune and London.',
    ],
    followUps: [
      ['How do you free rooms nobody uses?', 'Check-in: if nobody confirms within ten minutes, release the booking with a timer or when the next person asks.'],
      ['How do you find the free room quickly out of 200?', 'Filter by size and floor first, then check each with its tree. 200 × log n is tiny.'],
    ],
    why: 'Common at Google, Microsoft and Atlassian, because intervals and concurrency hide in an everyday problem.',
  },
  {
    id: 'lld-20',
    title: 'Design a Cab-Booking System’s Classes',
    difficulty: 'Hard',
    tags: ['LLD', 'Strategy', 'Concurrency'],
    scenario:
      '“Riders ask for a cab, the nearest free driver gets it, fares change with demand. Then: pool rides, and driver ratings above 4.5 for premium.” LLD, not system design.',
    question: 'Design the core classes, the matching and the ride’s lifecycle.',
    points: [
      'Entities: `Rider`, `Driver` (location, status), `Ride` (state, fare). Services: matching and pricing.',
      'Matching and pricing are strategies: nearest, best rated; base fare, surge.',
      'Claiming a driver must be atomic: AVAILABLE to OFFERED with compare-and-set, so two riders cannot get the same one.',
      'A ride is a state machine: REQUESTED, ACCEPTED, STARTED, COMPLETED, or CANCELLED.',
    ],
    answer: `\`\`\`java
interface MatchingStrategy { List<Driver> rank(Point pickup, Collection<Driver> nearby); }
interface PricingStrategy  { Money fare(Trip t); }

class RideService {
    Ride request(Rider r, Point from, Point to) {
        for (Driver d : matching.rank(from, drivers.near(from, 5_000))) {
            if (!d.tryOffer()) continue;                   // someone else was faster
            if (d.accepts(from, OFFER_SECONDS)) return Ride.accepted(r, d, pricing.quote(from, to));
            d.release();
        }
        throw new NoCabsException();
    }
}
class Driver {
    private final AtomicReference<DriverStatus> status = new AtomicReference<>(AVAILABLE);
    boolean tryOffer() { return status.compareAndSet(AVAILABLE, OFFERED); }
}
\`\`\`
### Nearby drivers
- Divide the map into cells: \`Map<Cell, Set<Driver>>\`. Look in the pickup cell and its eight neighbours instead of at every driver.

### Fares
\`\`\`java
PricingStrategy p = new SurgePricing(new BaseFare(perKm, perMin), demand);   // decorator
\`\`\`
- Fix the price in the quote. Surge changes later must not change a fare the rider accepted.

### New requests
- **Premium**: filter by rating before ranking.
- **Pool**: \`Ride\` has a list of stops and riders. Matching also asks “how long is the detour?”.`,
    pitfalls: [
      'Ranking and then assigning without an atomic claim.',
      'A `Ride` with public setters for its state.',
    ],
    followUps: [
      ['What if the driver doesn’t answer?', 'The offer times out after some seconds, the driver becomes available again and the next one is asked.'],
      ['How do you test the matching?', 'Give the strategy a fixed list of drivers and locations. It has no clock and no network, so the result is always the same.'],
    ],
    why: 'Uber, Ola and Rapido style rounds. They check the atomic claim first, then how easily pooling fits.',
  },
];
