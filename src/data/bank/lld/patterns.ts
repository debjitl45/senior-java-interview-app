import type { Authored } from '../author';

/** SOLID and the patterns you meet in Spring code every day. */
export const LLD_PATTERNS: Authored[] = [
  {
    id: 'lld-1',
    title: 'SOLID in One Pull Request',
    difficulty: 'Core',
    tags: ['SOLID', 'OOP'],
    scenario:
      'You review a class called `OrderManager`: 900 lines that check stock, calculate tax, send email, write to the database and build a PDF. The author says “but it works”.',
    question: 'Explain the SOLID principles using this class.',
    points: [
      'Single responsibility: one reason to change. A new email template and a new tax rule should not touch the same class.',
      'Open/closed: add behaviour with a new class, not a new `if`. Liskov: a subtype must work wherever its parent does.',
      'Interface segregation: small interfaces, so nobody depends on methods they don’t use.',
      'Dependency inversion: business code depends on an interface; the email or database class implements it. That is what makes it testable.',
    ],
    answer: `### Before and after
\`\`\`java
class OrderService {
    private final Stock stock; private final TaxPolicy tax;
    private final Orders orders; private final OrderEvents events;

    Order place(Cart cart) {
        stock.reserve(cart);
        Order o = Order.from(cart, tax.on(cart));
        orders.save(o);
        events.placed(o);      // email and PDF listen to this
        return o;
    }
}
\`\`\`
### Each letter as a smell
| Letter | You notice |
|---|---|
| S | the class name ends in Manager and everyone edits it |
| O | every new payment type adds an \`else if\` in five places |
| L | a subclass throws \`UnsupportedOperationException\` |
| I | a test must fake 20 methods to use one |
| D | \`new SmtpClient()\` inside the business logic |

### Don’t overdo it
- An interface with one implementation and no second one in sight can wait. SOLID is for the parts that change.

### In review, be useful
- Say “tax rules change every budget; can we move them out?” rather than “this violates SRP”.`,
    pitfalls: [
      'Reciting the five names without one example.',
      'Splitting a class into twenty tiny ones, so that a simple change needs ten open files.',
    ],
    followUps: [
      ['Give a real Liskov violation.', '`Square extends Rectangle`: setting the width also changes the height, so code written for rectangles breaks. Or a read-only list passed where `add` is expected.'],
      ['Is dependency inversion the same as dependency injection?', 'No. Inversion is the design rule: depend on abstractions. Injection is one way to hand over the implementation, which Spring automates.'],
    ],
    why: 'Every company asks it. Explaining it through an ugly class you have really seen is what gets remembered.',
  },
  {
    id: 'lld-2',
    title: 'Singleton: Five Ways to Write It, Four Ways to Break It',
    difficulty: 'Solid',
    tags: ['Patterns', 'Concurrency'],
    scenario:
      '“Write a singleton.” You do. “Two threads?” You add synchronized. “Reflection? Serialization? Two class loaders?” The interviewer is smiling.',
    question: 'How do you write a correct singleton in Java, how can each version be broken, and when should you avoid it?',
    points: [
      'The simplest correct one is an enum with one constant: thread-safe, and safe against reflection and serialization.',
      'If you need lazy creation, use the holder class idiom: the JVM guarantees a class is initialised once.',
      'Double-checked locking works only with a `volatile` field. Without it another thread can see a half-built object.',
      'In a Spring app you rarely write one: a bean is a single instance per container and can still be replaced in tests.',
    ],
    answer: `### Two good versions
\`\`\`java
enum Config { INSTANCE; String get(String key) { ... } }

class Registry {
    private Registry() {}
    private static class Holder { static final Registry IT = new Registry(); }
    static Registry get() { return Holder.IT; }     // created on first use
}
\`\`\`
### Double-checked locking
\`\`\`java
private static volatile Registry it;
static Registry get() {
    Registry r = it;
    if (r == null) synchronized (Registry.class) {
        r = it;
        if (r == null) it = r = new Registry();
    }
    return r;
}
\`\`\`
### How they break
| Attack | Class version | Enum |
|---|---|---|
| Two threads, plain lazy \`if\` | two objects | safe |
| Reflection on the constructor | possible | refused by the JVM |
| Serialization | new object, unless \`readResolve()\` | safe |
| Two class loaders | one each | one each |

### Why people avoid it
- Global state hides dependencies and leaks between tests.
- “One per JVM” is not “one in the system”: with ten pods you have ten.`,
    pitfalls: [
      'Forgetting `volatile` in double-checked locking.',
      'Using a singleton to pass data between classes.',
    ],
    followUps: [
      ['Is a Spring singleton bean the same thing?', 'No. It is one instance per container and per bean name, not per JVM, and it is not automatically thread-safe.'],
      ['How do you make sure only one pod does a job?', 'A database or Redis lock with a time limit, or a scheduler that runs it once. A Java singleton cannot help across processes.'],
    ],
    why: 'The most asked pattern question. It is really about thread safety, class loading and judgement.',
  },
  {
    id: 'lld-3',
    title: 'Factory Method, Abstract Factory and Builder',
    difficulty: 'Core',
    tags: ['Patterns', 'Object creation'],
    scenario:
      'Code review: `new Notification("a@b.com", null, null, true, false, 3, "HIGH")`. Next to it, an eight-branch `if` decides which sender class to create.',
    question: 'What are the creational patterns for, and which one fixes which part of this code?',
    points: [
      'Builder: many optional parameters. Names appear at the call, and `build()` can check the whole object.',
      'Factory: the caller asks for “a sender for SMS” and does not know the class. The choice lives in one place.',
      'Abstract factory: creates a family of objects that belong together, such as all AWS or all Azure clients.',
      'In Spring, a `Map` of beans by type is often the best factory.',
    ],
    answer: `### Builder
\`\`\`java
var n = Notification.to("a@b.com").text("Shipped").priority(HIGH).retries(3).build();
\`\`\`
- For two or three required fields, a record with a static factory is simpler.

### Factory with Spring
\`\`\`java
interface Sender { Channel channel(); void send(Notification n); }

@Component
class Senders {
    private final Map<Channel, Sender> byChannel;
    Senders(List<Sender> all) {                        // Spring passes every Sender
        byChannel = all.stream().collect(toMap(Sender::channel, s -> s));
    }
    Sender of(Channel c) {
        return Optional.ofNullable(byChannel.get(c))
            .orElseThrow(() -> new IllegalArgumentException("No sender for " + c));
    }
}
\`\`\`
- A new channel is a new class. No \`if\` to edit.

### Which is which
| Pattern | Question it answers | JDK example |
|---|---|---|
| Static factory | which instance? | \`List.of\`, \`Optional.of\` |
| Factory method | subclass decides the class | \`Collection.iterator()\` |
| Abstract factory | which family? | \`DocumentBuilderFactory\` |
| Builder | how to assemble it? | \`HttpRequest.newBuilder()\` |`,
    pitfalls: [
      'A builder without validation: it allows an object with missing required fields.',
      'Wrapping a plain `new` in a factory for no reason.',
    ],
    followUps: [
      ['Factory vs dependency injection?', 'Injection gives you objects known at startup. A factory is for choices made at runtime, such as by country or channel.'],
      ['Is `StringBuilder` the Builder pattern?', 'It builds a String step by step, so in spirit yes, but the pattern usually means building a configured object with named options.'],
    ],
    why: 'They want to see that you know patterns as fixes for concrete pain, not as a list.',
  },
  {
    id: 'lld-4',
    title: 'Strategy: Killing the if-else for Payments',
    difficulty: 'Core',
    tags: ['Patterns', 'OOP'],
    scenario:
      'Checkout has `if (type.equals("UPI")) ... else if (type.equals("CARD")) ...` with fees, limits and refunds in each branch. Marketing wants “Pay later” by Friday.',
    question: 'How does the Strategy pattern help, and how would you wire it in Spring?',
    points: [
      'Put each algorithm behind one interface and pick an implementation at runtime. The calling code never changes.',
      'Each payment type becomes a class with its own fee, limit and refund rule, tested alone.',
      'Spring injects all strategies as a list; index them by type.',
      'If a strategy is one line, a lambda or an enum with a function is enough.',
    ],
    answer: `\`\`\`java
interface PaymentMethod {
    PaymentType type();
    Money fee(Money amount);
    Receipt pay(Order order);
}

@Component class PayLater implements PaymentMethod { ... }   // Friday's work: one class

@Service class Checkout {
    private final Map<PaymentType, PaymentMethod> methods;
    Receipt pay(Order o, PaymentType t) {
        PaymentMethod m = methods.get(t);
        if (m == null) throw new UnsupportedPaymentException(t);
        return m.pay(o);
    }
}
\`\`\`
### Small strategies are functions
\`\`\`java
enum Discount {
    NONE(p -> p), FESTIVE(p -> p.minusPercent(10));
    final UnaryOperator<Money> rule;
    Discount(UnaryOperator<Money> r) { rule = r; }
}
\`\`\`
### Already in the JDK
- \`Comparator\` passed to \`sort\` is a strategy. So is \`RejectedExecutionHandler\` in a thread pool.

### Strategy or State?
- **Strategy**: the caller chooses, and the strategies don’t know each other.
- **State**: the object moves itself from one to the next.`,
    pitfalls: [
      'Keeping the `switch` and only moving it into a “strategy factory” that everyone still edits.',
      'Passing ten parameters because one strategy needs them. Pass the order.',
    ],
    followUps: [
      ['When is if-else better?', 'Two or three stable cases that fit on one screen. A pattern there only adds files.'],
      ['How do you turn a strategy on for 5% of users?', 'Choose it through a feature flag at the lookup, so the strategies stay unaware of the rollout.'],
    ],
    why: 'The pattern you are most likely to have used, so expect “show me where in your project”.',
  },
  {
    id: 'lld-5',
    title: 'Observer, Spring Events or Kafka?',
    difficulty: 'Solid',
    tags: ['Patterns', 'Events'],
    scenario:
      'Placing an order must also send an email, add loyalty points and update analytics. All three calls sit inside `placeOrder()`, and yesterday a slow email server stopped people from ordering.',
    question: 'What is the Observer pattern, and how do in-process events and a message broker compare?',
    points: [
      'Observer: the subject announces “order placed”; listeners react. The subject doesn’t know who they are.',
      'In one JVM use Spring events. They are synchronous by default, so a slow listener still slows the order.',
      'Use `@TransactionalEventListener(AFTER_COMMIT)` so nobody gets an email for an order that was rolled back.',
      'Across services, or when an event must not be lost, use a broker with an outbox.',
    ],
    answer: `### In-process
\`\`\`java
events.publishEvent(new OrderPlaced(order.id()));

@Async
@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
void email(OrderPlaced e) { mailer.confirm(e.orderId()); }
\`\`\`
- If the pod dies between the commit and the email, the event is gone. Fine for analytics, not for loyalty points.

### Compare
| | Spring event | Kafka |
|---|---|---|
| Reach | one JVM | any service |
| Survives a crash | no | yes, with an outbox |
| Order | call order | per partition |
| Cost | nothing | a system to run |

### Two shapes of event
- **Thin**: \`OrderPlaced(id)\`. Listeners load what they need.
- **Fat**: carries the data. Fewer calls back, but it is a public contract that must be versioned.

### The price
- The flow is harder to follow: nothing in \`placeOrder()\` says that points are added. Good names and one list of events help.`,
    pitfalls: [
      'Doing required work in a listener that can fail silently.',
      'Publishing before the commit.',
    ],
    followUps: [
      ['What is the lapsed listener problem?', 'A listener registered with a long-lived subject and never removed is kept in memory forever: a common leak.'],
      ['Observer vs pub/sub?', 'In Observer the subject holds its listeners. In pub/sub a broker sits between, so neither side knows the other.'],
    ],
    why: 'It starts as a pattern question and ends in system design. Follow it there.',
  },
  {
    id: 'lld-6',
    title: 'Decorator, Proxy, Adapter and Facade',
    difficulty: 'Solid',
    tags: ['Patterns', 'Spring'],
    scenario:
      '"`new BufferedReader(new InputStreamReader(in))`, `@Transactional`, and the class that hides our ugly legacy SOAP client. Three wrappers. Name the pattern of each."',
    question: 'How do Decorator, Proxy, Adapter and Facade differ, and where do you meet them?',
    points: [
      'All four wrap something. The difference is why.',
      'Decorator adds behaviour and keeps the interface. Proxy keeps the interface and controls access: transactions, lazy loading, remote calls.',
      'Adapter changes the interface to the one you need. Facade puts one simple front on many parts.',
      'So: `BufferedReader` decorates, `InputStreamReader` adapts bytes to characters, `@Transactional` is a proxy, and the SOAP wrapper is an adapter.',
    ],
    answer: `### Side by side
| Pattern | Interface | Purpose | Example |
|---|---|---|---|
| Decorator | same | add behaviour, stackable | \`BufferedInputStream\` |
| Proxy | same | control access | \`@Transactional\`, Hibernate lazy entity |
| Adapter | different | make it fit | \`InputStreamReader\`, your SOAP wrapper |
| Facade | new, simpler | hide complexity | \`JdbcTemplate\` |

### Decorating a client
\`\`\`java
class CachingRates implements Rates {
    private final Rates next; private final Cache cache;
    public Rate get(String pair) { return cache.get(pair, () -> next.get(pair)); }
}
Rates rates = new CachingRates(new RetryingRates(new HttpRates(client)));
\`\`\`
- Order matters: the cache outside means that a hit never retries.

### The adapter pays off twice
- Your code talks to \`CreditCheck\`, not to \`SoapScoreServiceV2Stub\`. Changing the vendor touches one class, and tests use a fake.

### The proxy trap
- A Spring proxy only sees calls from **outside**. \`this.save()\` skips the transaction.`,
    pitfalls: [
      'Naming the pattern but not the reason for the wrapper.',
      'Letting vendor classes leak through the adapter’s method signatures.',
    ],
    followUps: [
      ['JDK proxy vs CGLIB?', 'A JDK proxy implements the bean’s interfaces. CGLIB creates a subclass, so it cannot wrap final classes or methods. Spring Boot uses CGLIB by default.'],
      ['Where is the Facade in your code?', 'Often the service class: one method that hides three repositories and a client.'],
    ],
    why: 'They look alike, so the question checks understanding. Spring examples show you have looked under the hood.',
  },
  {
    id: 'lld-7',
    title: 'Template Method and Chain of Responsibility',
    difficulty: 'Solid',
    tags: ['Patterns', 'Spring'],
    scenario:
      'Three import jobs repeat the same steps: open, validate, map, save, report. Only “map” differs. Meanwhile the order checks (stock, fraud, limits) are one 200-line method.',
    question: 'How do Template Method and Chain of Responsibility solve these, and where does Spring use them?',
    points: [
      'Template Method fixes the steps in a base class; subclasses fill in one of them. Good for the imports.',
      'The callback form does the same without inheritance: pass the changing step as a function. That is `JdbcTemplate`.',
      'Chain of Responsibility: independent handlers in an order; each may pass on or stop. Good for the checks.',
      'Spring Security’s filters and Spring MVC’s interceptors are chains.',
    ],
    answer: `### Template by callback
\`\`\`java
<T> Report runImport(Path file, Function<String[], T> map, Consumer<List<T>> save) {
    try (var lines = Files.lines(file)) {
        List<T> rows = lines.skip(1).map(l -> l.split(",")).map(map).toList();
        save.accept(rows);
        return Report.ok(rows.size());
    } catch (IOException e) { return Report.failed(e); }
}
\`\`\`
### A chain of checks
\`\`\`java
interface OrderCheck { Optional<String> problem(Order o); }

@Component @Order(1) class StockCheck implements OrderCheck { ... }
@Component @Order(2) class FraudCheck implements OrderCheck { ... }

Optional<String> firstProblem(Order o) {
    return checks.stream().map(c -> c.problem(o)).flatMap(Optional::stream).findFirst();
}
\`\`\`
- Spring injects \`List<OrderCheck>\` sorted by \`@Order\`. Streams are lazy, so it stops at the first problem.
- Want to show **all** problems in a form? Collect instead of \`findFirst\`.

### Which to choose
| Need | Pattern |
|---|---|
| Fixed steps, one varies | template or callback |
| A list of independent rules | chain |
| One algorithm out of many | strategy |`,
    pitfalls: [
      'Template classes with many protected hooks: nobody knows which ones to override.',
      'A chain whose handlers secretly depend on each other’s order.',
    ],
    followUps: [
      ['What happens if a security filter forgets to call `chain.doFilter`?', 'The request stops there and the client gets an empty 200 or whatever was set. It is a classic hard-to-find bug.'],
      ['Cheap checks first or last?', 'Cheap and most likely to fail first, so you avoid the slow fraud call for an order with no stock.'],
    ],
    why: 'Both patterns are all over Spring, so it checks if you can connect theory to the framework you use daily.',
  },
  {
    id: 'lld-8',
    title: 'State Machine for an Order',
    difficulty: 'Solid',
    tags: ['Patterns', 'Domain modelling'],
    scenario:
      'Production has an order that is both REFUNDED and SHIPPED. Four services set `order.setStatus(...)` wherever they like.',
    question: 'How do you model an order’s lifecycle so that impossible states cannot happen?',
    points: [
      'List the states and the allowed moves between them, and put them in one place.',
      'Remove `setStatus`. Offer `ship()`, `cancel()`, `refund()`: each checks the current state or throws.',
      'Protect it from two requests at once with a version column or a conditional update.',
      'Record every move with who and when.',
    ],
    answer: `### The table of moves
| From | Allowed next |
|---|---|
| PLACED | PAID, CANCELLED |
| PAID | SHIPPED, REFUNDED |
| SHIPPED | DELIVERED, RETURNED |
| RETURNED | REFUNDED |

### In code
\`\`\`java
enum Status {
    PLACED, PAID, SHIPPED, DELIVERED, RETURNED, CANCELLED, REFUNDED;
    private static final Map<Status, Set<Status>> NEXT = Map.of(
        PLACED,   EnumSet.of(PAID, CANCELLED),
        PAID,     EnumSet.of(SHIPPED, REFUNDED),
        SHIPPED,  EnumSet.of(DELIVERED, RETURNED),
        RETURNED, EnumSet.of(REFUNDED));
    boolean canBecome(Status s) { return NEXT.getOrDefault(this, Set.of()).contains(s); }
}

void ship() { moveTo(SHIPPED); }
private void moveTo(Status s) {
    if (!status.canBecome(s)) throw new IllegalStateException(status + " -> " + s);
    history.add(new Move(status, s, clock.instant()));
    status = s;
}
\`\`\`
### Two requests at once
\`\`\`sql
UPDATE orders SET status = 'SHIPPED' WHERE id = :id AND status = 'PAID';
\`\`\`
- Zero rows changed means that somebody else moved it first. Reload and decide.

### When to use the full State pattern
- One class per state is worth it when each state has a lot of **behaviour**, like a vending machine. For a simple flow, a table is easier to read.`,
    pitfalls: [
      'Checking the state in the controller only: jobs and listeners skip it.',
      'Ignoring late or repeated webhooks: “payment success” may arrive after “cancelled”.',
    ],
    followUps: [
      ['What do you do with a payment that succeeds after cancellation?', 'Accept the fact, record it, and move to a refund. Never drop it, because money has moved.'],
      ['Is a workflow engine better?', 'For long processes with timers, retries and people in the loop, yes. For seven states in one service, a table is enough.'],
    ],
    why: 'Payments and commerce teams ask it because this exact bug costs them money.',
  },
  {
    id: 'lld-9',
    title: 'Untangle a God Class Without Breaking Anything',
    difficulty: 'Hard',
    tags: ['Refactoring', 'SOLID'],
    scenario:
      'You inherit `CustomerService`: 4,000 lines, 60 methods, no tests, changed by five teams every week. Your manager gives you “some time between features”.',
    question: 'How do you break it up safely while the feature work continues?',
    points: [
      'No rewrite. Small, always releasable steps, starting where changes hurt most.',
      'Put tests around the current behaviour first, even the odd parts. These are characterisation tests.',
      'Find the groups: methods that use the same fields belong together. Move one group into its own class and let the old method call it.',
      'Move callers over time, then delete the old method. Measure it by how often two teams collide.',
    ],
    answer: `### The steps
1. **Look at the history**: which methods change most, and together? \`git log\` tells you more than the code.
2. **Pin the behaviour**: call the public methods with real cases and save the results as expected output.
3. **Extract one responsibility**, such as address handling:

\`\`\`java
class CustomerService {
    private final CustomerAddresses addresses;          // new class
    @Deprecated
    public void updateAddress(long id, Address a) {     // old door still works
        addresses.update(id, a);
    }
}
\`\`\`
4. **Move callers** one by one, in small pull requests.
5. **Stop the growth**: an ArchUnit rule or a review rule that no new method goes into the old class.

### Good first candidates
- Code with few links to the rest: formatting, validation, notifications.
- Leave the tangled core for later, when it is smaller and you know it better.

### Selling it
- “This class caused 9 of our last 20 bugs” works better than “it is not clean”.`,
    pitfalls: [
      'A long-lived refactoring branch that can never be merged.',
      'Changing behaviour and structure in the same commit: nobody can review it.',
    ],
    followUps: [
      ['What if you find a bug while writing the tests?', 'Write down the current behaviour, don’t fix it silently. Someone may depend on it; fix it as a separate, visible change.'],
      ['How do you break a circular dependency found on the way?', 'Move the shared part into a third class, or publish an event instead of calling back.'],
    ],
    why: 'Seniors inherit code far more often than they start fresh. It tests patience and method.',
  },
];
