import type { Authored } from '../author';

/** The object model and the everyday language rules. */
export const CORE_LANGUAGE: Authored[] = [
  {
    id: 'core-1',
    title: 'The Four Pillars of OOP, Without Cars and Animals',
    difficulty: 'Core',
    tags: ['OOP', 'Basics'],
    scenario:
      'The interviewer says: “Explain OOP. But use your own project. If I hear about a Dog that extends Animal, I’ll cry.”',
    question: 'What are the four pillars of object-oriented programming, and where do they show up in a real backend?',
    points: [
      'Encapsulation: state is private and changes only through methods that protect the rules. An `Account` has `debit()`, not `setBalance()`.',
      'Abstraction: callers depend on what something does, not how. `PaymentGateway.charge()` hides which provider is behind it.',
      'Inheritance: a class reuses and specialises another. Useful in small doses; most reuse is better done with composition.',
      'Polymorphism: one call, many behaviours, chosen at runtime by the actual object. That is what lets you add UPI without editing the checkout code.',
    ],
    answer: `### Encapsulation
\`\`\`java
class Account {
    private long balancePaise;
    void debit(long paise) {
        if (paise <= 0 || paise > balancePaise) throw new InsufficientFundsException();
        balancePaise -= paise;
    }
}
\`\`\`
- The rule “never go below zero” lives in one place. A public setter would let every caller break it.

### Abstraction and polymorphism
\`\`\`java
interface PaymentGateway { Receipt charge(Money amount); }
class UpiGateway  implements PaymentGateway { ... }
class CardGateway implements PaymentGateway { ... }

Receipt r = gateway.charge(total);   // runs the real object's version
\`\`\`
- Checkout knows only the interface. Adding a wallet means one new class and no change to checkout.

### Inheritance
- \`abstract class AuditedEntity { Instant createdAt; }\` is a fair use: every entity **is** an audited entity.
- Extending a class only to borrow its methods ties you to its internals.

### How to say it in the room
1. One sentence of definition.
2. One example from **your** service.
3. What would go wrong without it.`,
    pitfalls: [
      'Reciting definitions with no example from your own work.',
      'Mixing up abstraction (hiding how) and encapsulation (protecting state).',
      'Saying inheritance is the main way to reuse code.',
    ],
    followUps: [
      ['What is the difference between abstraction and encapsulation?', 'Abstraction is about the interface: showing only what callers need. Encapsulation is about the state: keeping it private so the object can enforce its own rules.'],
      ['Compile-time vs runtime polymorphism?', 'Overloading is picked by the compiler from the argument types. Overriding is picked at runtime from the actual class of the object.'],
    ],
    why: 'It opens most Java rounds in service companies and banks. Everybody knows the four words, so the project example is what separates candidates.',
  },
  {
    id: 'core-2',
    title: 'Abstract Class vs Interface Now That Interfaces Have Methods',
    difficulty: 'Core',
    tags: ['OOP', 'Interfaces'],
    scenario:
      'Three exporters (CSV, PDF, Excel) share the same header and audit code. One teammate wants an abstract class, another says “interfaces have default methods now, so abstract classes are dead.”',
    question: 'When do you use an abstract class and when an interface, after Java 8?',
    points: [
      'An interface is a contract: a class can implement many, and it cannot hold instance state. An abstract class is a partial implementation: only one parent, but it can have fields and constructors.',
      'Default methods let an interface add behaviour later without breaking implementers. They still cannot keep state.',
      'Start with an interface for the type callers use. Add an abstract class only when subclasses really share fields or a fixed sequence of steps.',
      'Here: an `Exporter` interface for callers, and an `AbstractExporter` with the shared header and audit steps.',
    ],
    answer: `### Side by side
| | Interface | Abstract class |
|---|---|---|
| How many | many | one |
| Instance fields | no (only constants) | yes |
| Constructor | no | yes |
| Method bodies | default, static, private | any |
| Meaning | can do | is a |

### Use both
\`\`\`java
interface Exporter { byte[] export(Report r); }

abstract class AbstractExporter implements Exporter {
    private final AuditLog audit;
    protected AbstractExporter(AuditLog audit) { this.audit = audit; }

    public final byte[] export(Report r) {   // the fixed steps
        byte[] out = body(r);
        audit.exported(r.id(), out.length);
        return out;
    }
    protected abstract byte[] body(Report r);
}
\`\`\`
- Callers depend on \`Exporter\`, so a test can pass a lambda.
- The JDK does the same: \`List\` is the interface, \`AbstractList\` the helper.

### Why default methods exist
- Java 8 had to add \`stream()\` and \`forEach()\` to \`Collection\` without breaking every class that implements it.`,
    pitfalls: [
      'Saying interfaces cannot have method bodies: that stopped being true in Java 8.',
      'Using a base class just to share helper methods; a plain helper object does that.',
    ],
    followUps: [
      ['Can an abstract class have a constructor if you can’t create it?', 'Yes. It runs when a subclass is created, to set up the shared fields.'],
      ['What happens if two interfaces give the same default method?', 'The class will not compile until it overrides the method. It can pick one with `A.super.hello()`.'],
    ],
    why: 'A classic screening question. The answer changed with Java 8, so it quietly checks whether your knowledge did too.',
  },
  {
    id: 'core-3',
    title: 'Overloading vs Overriding: Which Method Runs?',
    difficulty: 'Core',
    tags: ['OOP', 'Polymorphism'],
    scenario:
      'The panel shares an editor: `print(Object)` and `print(String)` both exist. "What does `print(null)` do? And what if the variable is declared Object but holds a String?"',
    question: 'How does Java choose between overloaded methods, and how is that different from overriding?',
    points: [
      'Overloading is resolved at compile time from the declared types of the arguments. Overriding is resolved at runtime from the real class of the object.',
      '`print(null)` calls `print(String)`: both fit, and the compiler picks the most specific one.',
      'An `Object` variable holding a String still calls `print(Object)`, because the compiler only looks at the declared type.',
      '`static`, `private` and `final` methods are not overridden. A static method with the same signature is hidden, not overridden.',
    ],
    answer: `### The puzzle
\`\`\`java
void print(Object o) { out.println("object"); }
void print(String s) { out.println("string"); }

Object o = "hi";
print(o);      // object:  chosen from the declared type
print("hi");   // string
print(null);   // string:  the most specific match
\`\`\`
- Add \`print(Integer i)\` and \`print(null)\` stops compiling: String and Integer are equally specific.

### Overriding
\`\`\`java
Animal a = new Dog();
a.speak();     // Dog's version: chosen from the object
\`\`\`
### Rules for a legal override
- Same name and parameters; the return type may be a **subtype** (covariant return).
- Access can widen (protected to public), never narrow.
- It cannot throw new or broader **checked** exceptions.
- Always add \`@Override\`. Without it, a typo such as \`equals(User u)\` silently becomes an overload.

### What the order of matching looks like
1. Exact or widening match (\`int\` to \`long\`).
2. Boxing (\`int\` to \`Integer\`).
3. Varargs, last.`,
    pitfalls: [
      'Thinking the runtime type of an argument affects which overload is called.',
      'Writing `equals(MyType o)` and believing it overrides `equals(Object)`.',
    ],
    followUps: [
      ['Can you override a static method?', 'No. A static method with the same signature in the subclass hides the parent’s one, and the call is decided by the declared type.'],
      ['Why does `remove(1)` on a `List<Integer>` surprise people?', 'There are two overloads: `remove(int index)` and `remove(Object o)`. `remove(1)` removes by index; use `remove(Integer.valueOf(1))` to remove the value.'],
    ],
    why: 'Panels love it because it takes one minute and shows whether you know what the compiler decides and what the JVM decides.',
  },
  {
    id: 'core-4',
    title: 'A final List That Still Changes',
    difficulty: 'Core',
    tags: ['Immutability', 'Basics'],
    scenario:
      'A code review comment says: “This list is final, so it’s thread-safe and nobody can modify it.” The list is modified two lines later.',
    question: 'What does `final` guarantee on a variable, a method and a class, and what does it not guarantee?',
    points: [
      'On a variable: it is assigned exactly once. The reference is fixed; the object it points to can still change.',
      'On a method: subclasses cannot override it. On a class: it cannot be extended, like `String`.',
      'It does not make an object immutable or thread-safe by itself. A final field does guarantee that other threads see its value correctly once the constructor has finished.',
      'For a list nobody can change, use `List.of(...)` or `List.copyOf(list)`.',
    ],
    answer: `### The reference, not the object
\`\`\`java
final List<String> names = new ArrayList<>();
names.add("Sachin");          // fine
names = new ArrayList<>();    // does not compile

List<String> fixed = List.copyOf(names);
fixed.add("Ananya");          // UnsupportedOperationException
\`\`\`
- \`Collections.unmodifiableList(names)\` is only a **view**: if \`names\` changes, so does the view. \`List.copyOf\` takes a snapshot.

### final, finally, finalize
| Word | What it is |
|---|---|
| \`final\` | cannot be reassigned, overridden or extended |
| \`finally\` | block that runs after try/catch, for clean-up |
| \`finalize()\` | old hook before garbage collection. Deprecated for removal: never use it |

### Why lambdas care
- A lambda can use a local variable only if it is final or **effectively final** (never reassigned), because it works on a copy of the value.`,
    pitfalls: [
      'Treating a final reference as an immutable object.',
      'Using `finalize()` to close resources; use try-with-resources.',
    ],
    followUps: [
      ['Is a class with only final fields immutable?', 'Only if those fields point to immutable objects or are never leaked. A final `Date` or `List` field handed out by a getter can still be changed.'],
      ['Can a final variable be set outside its declaration?', 'Yes: a final field in a constructor or initializer block, and a local one later in the method, as long as it happens exactly once on every path.'],
    ],
    why: 'It is a quick check, but the follow-ups lead straight into immutability and thread safety, where the real round begins.',
  },
  {
    id: 'core-5',
    title: 'String, StringBuilder and StringBuffer in a Report Job',
    difficulty: 'Core',
    tags: ['Strings', 'Performance'],
    scenario:
      'A nightly job builds a 50 MB report with `report += line` inside a loop. It used to take seconds. With this month’s data it takes forty minutes and the GC graph looks like a saw.',
    question: 'Why is this slow, and when do you use String, StringBuilder and StringBuffer?',
    points: [
      'String is immutable, so each `+=` copies everything built so far. Over n lines that is O(n²) copying and a lot of garbage.',
      '`StringBuilder` is one growing buffer: appending is cheap on average. Use it when you build text in a loop.',
      '`StringBuffer` is the same with synchronized methods. It is rarely needed, because a builder is normally used by one thread.',
      'For 50 MB, don’t build it in memory at all: write each line to a `BufferedWriter`.',
    ],
    answer: `### The fix, twice
\`\`\`java
StringBuilder sb = new StringBuilder(1 << 20);
for (Row r : rows) sb.append(r.toCsv()).append('\\n');

// better for big output: constant memory
try (BufferedWriter w = Files.newBufferedWriter(path)) {
    for (Row r : rows) { w.write(r.toCsv()); w.newLine(); }
}
\`\`\`
### When plain + is fine
- \`"Hello " + name + "!"\` in one expression is fine: the compiler already builds it efficiently.
- The problem is \`+=\` **across loop iterations**, where each round starts a new copy.

### Pick one
| Need | Use |
|---|---|
| Fixed text, map keys, constants | \`String\` |
| Building in a loop, one thread | \`StringBuilder\` |
| Joining a list | \`String.join\`, \`Collectors.joining\` |
| Shared between threads (rare) | \`StringBuffer\`, or better, don’t share |`,
    pitfalls: [
      'Replacing every `+` with a builder, even in a single expression: no gain and harder to read.',
      'Choosing StringBuffer “to be safe”. Its locking protects single calls, not a sequence of appends.',
    ],
    followUps: [
      ['Why is String immutable?', 'So it can be shared safely between threads, cached in the string pool, keep its hash code for map lookups, and not change after a security check on a path or URL.'],
      ['What does the StringBuilder size argument do?', 'It sets the first buffer size. If you know roughly how long the result is, it avoids several grow-and-copy steps.'],
    ],
    why: 'Asked at Goldman, TCS and nearly everywhere in between. The strong answer explains the O(n²) copying, not just “it’s immutable”.',
  },
  {
    id: 'core-6',
    title: '0.1 + 0.2 and the Missing Paisa',
    difficulty: 'Core',
    tags: ['Numbers', 'BigDecimal'],
    scenario:
      'Finance reports that monthly settlement totals are off by a few rupees. The code adds amounts as `double`. A teammate changed it to `new BigDecimal(0.1)` and it is still wrong.',
    question: 'Why are floating-point types wrong for money, and how do you store and calculate it?',
    points: [
      '`double` stores binary fractions, so 0.1 has no exact value and small errors add up.',
      'Use `BigDecimal` built from a String (`new BigDecimal("0.1")`), or keep whole paise in a `long`.',
      '`new BigDecimal(0.1)` copies the inexact double, so it copies the error too. `BigDecimal.valueOf(0.1)` is fine.',
      'Always give a scale and a rounding mode when you divide, and compare with `compareTo`, not `equals`.',
    ],
    answer: `### See it
\`\`\`java
0.1 + 0.2                       // 0.30000000000000004
new BigDecimal(0.1)             // 0.1000000000000000055511151231257827...
new BigDecimal("0.1")           // 0.1
\`\`\`
### Division and comparison
\`\`\`java
total.divide(new BigDecimal("3"), 2, RoundingMode.HALF_EVEN);
// without a scale: ArithmeticException for 1/3

new BigDecimal("2.0").equals(new BigDecimal("2.00"));      // false: scale differs
new BigDecimal("2.0").compareTo(new BigDecimal("2.00"));   // 0
\`\`\`
### In the system
- **Database**: \`DECIMAL(19,4)\` or a \`BIGINT\` of paise. Never \`FLOAT\`.
- **JSON**: send the amount as a string or as whole paise, with the currency.
- **Splitting** ₹100 three ways: 33.33 + 33.33 + 33.34. Decide who gets the last paisa, and test that the parts add up.
- \`HALF_EVEN\` (banker’s rounding) avoids always rounding up over millions of rows.`,
    pitfalls: [
      '`new BigDecimal(double)`: it looks fixed and isn’t.',
      'Comparing BigDecimals with `equals`, or using them as map keys without fixing the scale.',
    ],
    followUps: [
      ['When would you choose long paise over BigDecimal?', 'When speed and simple storage matter, such as ledgers. You lose nothing as long as every amount has the same smallest unit; interest calculations still need more decimals.'],
      ['Where are doubles fine?', 'Measurements, statistics, graphics: anywhere a tiny error does not matter.'],
    ],
    why: 'Banks and payment companies ask it early. Getting it wrong tells them you have not worked with money.',
  },
  {
    id: 'core-7',
    title: 'Integer Overflow in a Total',
    difficulty: 'Solid',
    tags: ['Numbers', 'Bugs'],
    scenario:
      'An analytics page shows a negative revenue for the first time on a record sales day. The column is right in the database. The Java code sums `int` paise.',
    question: 'What happened, how do you find such bugs, and how do you prevent them?',
    points: [
      '`int` holds up to about 2.1 billion. One more and it wraps to a negative number, with no exception.',
      '2.1 billion paise is only ₹2.1 crore, so a busy day is enough.',
      'Use `long` for sums and `Math.addExact` or `Math.multiplyExact` where an overflow must fail loudly.',
      'Watch the order: `long ms = days * 24 * 60 * 60 * 1000` still multiplies as int unless one operand is long.',
    ],
    answer: `### The silent wrap
\`\`\`java
int x = Integer.MAX_VALUE;
x + 1                         // -2147483648

long ms = 30 * 24 * 60 * 60 * 1000;     // wrong: int maths, then widened
long ok = 30L * 24 * 60 * 60 * 1000;    // right
Duration.ofDays(30).toMillis();         // clearer
\`\`\`
### Fail instead of lying
\`\`\`java
int total = Math.addExact(a, b);   // ArithmeticException on overflow
int size  = Math.toIntExact(bigLong);
\`\`\`
### The other famous places
- **Binary search**: \`(lo + hi) / 2\` overflows for huge arrays. Use \`lo + (hi - lo) / 2\`.
- **Comparators**: \`(a, b) -> a.score - b.score\` breaks for large values. Use \`Integer.compare\`.
- **Streams**: \`mapToInt(...).sum()\` returns an int. Use \`mapToLong\`.
- **Math.abs(Integer.MIN_VALUE)** is still negative.`,
    pitfalls: [
      'Declaring the result as long but doing the maths in int.',
      'Subtracting in a comparator.',
    ],
    followUps: [
      ['Why doesn’t Java throw on overflow?', 'Checking every addition would cost speed, and wrap-around is defined behaviour used by hashing. The exact methods are there when you want the check.'],
      ['How would you catch this in review or tests?', 'Test with values near the limits, and look for int fields that hold money, milliseconds, bytes or counters.'],
    ],
    why: 'A small bug with a big story. It shows whether you think about ranges, not only happy values.',
  },
  {
    id: 'core-8',
    title: 'Composition Over Inheritance, and the Counter That Doubled',
    difficulty: 'Solid',
    tags: ['OOP', 'Design'],
    scenario:
      'A teammate extends `HashSet` to count how many items were ever added. Calling `addAll` with three items makes the counter say six.',
    question: 'Why did the counter double, and why do people say “favour composition over inheritance”?',
    points: [
      'The parent’s `addAll` calls `add` for each item. The subclass counts in both, so every item is counted twice.',
      'Inheritance depends on how the parent works inside, and the parent can change without knowing about you.',
      'Composition: keep a `Set` in a field and forward calls to it. You depend only on its public contract.',
      'Inherit only for a true “is a” relation, and from classes designed for it.',
    ],
    answer: `### The broken version
\`\`\`java
class CountingSet<E> extends HashSet<E> {
    int added;
    @Override public boolean add(E e) { added++; return super.add(e); }
    @Override public boolean addAll(Collection<? extends E> c) {
        added += c.size();
        return super.addAll(c);   // calls our add() for each item
    }
}
\`\`\`
### The composed version
\`\`\`java
class CountingSet<E> {
    private final Set<E> items = new HashSet<>();
    private int added;
    boolean add(E e) { added++; return items.add(e); }
    boolean addAll(Collection<? extends E> c) { added += c.size(); return items.addAll(c); }
}
\`\`\`
- It works with any Set, is easy to test with a fake, and exposes only what you choose.

### The JDK’s own regrets
- \`Stack extends Vector\`, so you can insert into the middle of a stack.
- \`Properties extends Hashtable\`, so you can put non-strings in.

### When inheritance is right
- Framework base classes with documented hooks, sealed hierarchies for a closed set of types, and shared code where every subclass really **is a** parent.`,
    pitfalls: [
      'Extending a class to reuse two of its methods.',
      'Deep hierarchies where a change at the top breaks things four levels down.',
    ],
    followUps: [
      ['What is the fragile base class problem?', 'A harmless change in the parent, such as one method now calling another, breaks subclasses that relied on the old behaviour.'],
      ['How does Spring prefer composition?', 'Beans get their collaborators through constructors, and extra behaviour such as transactions is wrapped around them by proxies instead of inherited.'],
    ],
    why: 'It is a design question in disguise. A concrete bug like this one is worth more than quoting the principle.',
  },
  {
    id: 'core-9',
    title: 'Shallow Copy, Deep Copy and Why clone() Is Avoided',
    difficulty: 'Solid',
    tags: ['Objects', 'Immutability'],
    scenario:
      'An “edit draft” feature copies an Order so users can change it without touching the original. When someone removes an item from the draft, it disappears from the original too.',
    question: 'What is the difference between a shallow and a deep copy, and how would you copy the order properly?',
    points: [
      'A shallow copy copies the fields. Both orders then point to the same items list, so a change shows in both.',
      'A deep copy also copies the mutable objects inside.',
      'Prefer a copy constructor or a static `copyOf`. `clone()` is shallow, skips constructors and has a confusing contract.',
      'If the parts are immutable (records, `List.copyOf`), sharing them is safe and no deep copy is needed.',
    ],
    answer: `### What went wrong
\`\`\`java
Order draft = (Order) order.clone();   // copies the reference to items
draft.getItems().remove(0);            // the original loses it too
\`\`\`
### Copy constructor
\`\`\`java
Order(Order other) {
    this.customer = other.customer;    // immutable: safe to share
    this.items = other.items.stream()
        .map(Item::new)                // mutable: copy each one
        .collect(Collectors.toCollection(ArrayList::new));
}
\`\`\`
### Better: nothing to copy
\`\`\`java
record Order(String customer, List<Item> items) {
    Order { items = List.copyOf(items); }
    Order withoutItem(int i) {
        var next = new ArrayList<>(items); next.remove(i);
        return new Order(customer, next);
    }
}
\`\`\`
### Why not clone()
- \`Cloneable\` has no \`clone\` method; it only switches on \`Object.clone()\`.
- No constructor runs, so final fields and checks are bypassed.
- Every subclass must get it right too.`,
    pitfalls: [
      'Copying the list but not the mutable items inside it.',
      'Deep copying through JSON or serialization in a hot path: slow, and it drops types and transient fields.',
    ],
    followUps: [
      ['Is `new ArrayList<>(list)` a deep copy?', 'No. The list is new, but it holds the same elements. It is enough only when the elements are immutable.'],
      ['How do you copy an array?', '`arr.clone()` or `Arrays.copyOf` for one level. A 2-D array needs each row copied as well.'],
    ],
    why: 'The bug is common in real code: two screens, one object. It also opens the door to immutability.',
  },
  {
    id: 'core-10',
    title: 'Inner, Static Nested, Local and Anonymous Classes',
    difficulty: 'Solid',
    tags: ['Classes', 'Memory'],
    scenario:
      'A heap dump shows thousands of large `ReportScreen` objects kept alive by small `Row` objects sitting in a cache. `Row` is declared as a non-static class inside `ReportScreen`.',
    question: 'What kinds of nested classes does Java have, and why is the wrong one keeping memory alive?',
    points: [
      'A non-static inner class holds a hidden reference to its outer object. Cache the inner one and the whole outer one stays too.',
      'A static nested class has no such link. Make nested classes `static` unless they really use the outer object.',
      'Local and anonymous classes live inside a method, and also keep the outer object if they use it.',
      'Records, enums and interfaces declared inside a class are static automatically.',
    ],
    answer: `### The leak
\`\`\`java
class ReportScreen {
    byte[] chart = new byte[20_000_000];
    class Row { String text; }          // hidden field: this$0 -> ReportScreen
}
cache.put(id, screen.new Row());        // keeps 20 MB for one line of text
\`\`\`
### The fix
\`\`\`java
static class Row { String text; }       // or: record Row(String text) {}
\`\`\`
### The four kinds
| Kind | Link to outer | Typical use |
|---|---|---|
| Static nested | no | \`Map.Entry\`, builders, DTOs |
| Inner | yes | iterators that read the outer object |
| Local | if used | a small helper in one method |
| Anonymous | if used | one-off listener; mostly replaced by lambdas |

- A **lambda** keeps the outer object only if it uses one of its fields or methods.`,
    pitfalls: [
      'Leaving nested classes non-static by default.',
      'Putting instance-bound listeners into a static or long-lived registry and never removing them.',
    ],
    followUps: [
      ['Why is a Builder a static nested class?', 'You need the builder before the object exists, so it cannot require an instance of the outer class.'],
      ['What does `this` mean in a lambda and in an anonymous class?', 'In a lambda it is the enclosing object. In an anonymous class it is the anonymous object itself.'],
    ],
    why: 'It links a language detail to a real memory leak, which is the kind of answer senior interviewers write down.',
  },
];
