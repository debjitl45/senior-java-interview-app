import type { Authored } from '../author';

/** Exceptions, enums, annotations and the bugs plain Java still causes. */
export const CORE_PRACTICE: Authored[] = [
  {
    id: 'core-11',
    title: 'Checked vs Unchecked Exceptions',
    difficulty: 'Core',
    tags: ['Exceptions', 'Basics'],
    scenario:
      'A service method declares `throws SQLException`, so the controller declares it, so the scheduler declares it. The interviewer asks: “Who is actually going to handle this?”',
    question: 'What is the difference between checked and unchecked exceptions, and how do you decide which to use?',
    points: [
      'Checked exceptions (`IOException`, `SQLException`) must be caught or declared. Unchecked ones extend `RuntimeException` and need neither. `Error` is for the JVM: don’t catch it.',
      'Use checked when the caller can reasonably do something about it. Use unchecked for bugs and for failures the caller cannot fix.',
      'Modern Java and Spring lean unchecked: Spring turns `SQLException` into `DataAccessException`.',
      'When you translate an exception, always pass the original as the cause.',
    ],
    answer: `### The family
\`\`\`text
Throwable
 ├─ Error                 OutOfMemoryError, StackOverflowError
 └─ Exception             checked: IOException, SQLException
     └─ RuntimeException  unchecked: NullPointerException, IllegalStateException
\`\`\`
### Translate at the boundary
\`\`\`java
try {
    return jdbc.load(id);
} catch (SQLException e) {
    throw new OrderStoreException("Could not load order " + id, e);   // keep the cause
}
\`\`\`
- The service above no longer knows that SQL exists.

### Deciding
| Situation | Use |
|---|---|
| Caller broke the contract | \`IllegalArgumentException\` |
| Object in the wrong state | \`IllegalStateException\` |
| Business rule said no | your own unchecked exception, mapped to 4xx |
| Caller must choose what to do | checked, or a result type |

### Why checked fell out of favour
- They leak details up the layers, and they don’t fit lambdas: \`Function\` cannot throw them.`,
    pitfalls: [
      '`catch (Exception e) {}`: the failure disappears and someone else debugs it for a day.',
      'Wrapping without the cause, so the real stack trace is gone.',
    ],
    followUps: [
      ['Does Spring roll back a transaction on a checked exception?', 'Not by default. It rolls back on RuntimeException and Error; add `rollbackFor` for checked ones.'],
      ['What is the difference between throw and throws?', '`throw` raises an exception now. `throws` in a signature warns callers which checked exceptions may come out.'],
    ],
    why: 'Everyone can list the types. The interview is about whether you can decide who should handle a failure.',
  },
  {
    id: 'core-12',
    title: 'try, finally and the Exception That Vanished',
    difficulty: 'Solid',
    tags: ['Exceptions', 'Resources'],
    scenario:
      'A file import fails in production, but the log shows only “Stream closed”. The real error, a bad row, is nowhere. The code closes the stream in `finally`.',
    question: 'How do `finally` and try-with-resources behave when things go wrong twice, and what are the traps?',
    points: [
      'If both the try block and `finally` throw, the one from `finally` wins and the first is lost.',
      'try-with-resources keeps the first exception and attaches the close failure to it as a suppressed exception.',
      'It closes everything that implements `AutoCloseable`, in reverse order, even when an exception is thrown.',
      'Never `return` or throw from `finally`: it silently replaces whatever was happening.',
    ],
    answer: `### Losing the real error
\`\`\`java
try {
    parse(in);            // throws BadRowException
} finally {
    in.close();           // throws IOException: this is the only one you see
}
\`\`\`
### Keeping it
\`\`\`java
try (InputStream in = Files.newInputStream(path);
     BufferedReader r = new BufferedReader(new InputStreamReader(in, UTF_8))) {
    parse(r);
}   // r closes first, then in
\`\`\`
- The log shows \`BadRowException\` with a line \`Suppressed: java.io.IOException\`.

### The return trap
\`\`\`java
int f() {
    try { throw new RuntimeException("lost"); }
    finally { return 1; }     // returns 1, the exception is gone
}
\`\`\`
### Does finally always run?
- Almost: not after \`System.exit()\`, a JVM crash or a killed process.
- So don’t rely on it for things that must survive a crash, such as releasing a database lock. Use a timeout there.`,
    pitfalls: [
      'Returning from `finally`.',
      'Opening several resources in one expression: if the outer constructor fails, the inner one may leak. Give each its own line.',
    ],
    followUps: [
      ['What does your own class need for try-with-resources?', 'Implement `AutoCloseable` with a `close()` that is safe to call twice and, ideally, throws nothing checked.'],
      ['How do you read suppressed exceptions?', 'They are printed in the stack trace, and `getSuppressed()` returns them.'],
    ],
    why: 'The vanished exception is a real incident pattern. It shows you have debugged clean-up code, not only written it.',
  },
  {
    id: 'core-13',
    title: 'Where Should This Exception Be Caught?',
    difficulty: 'Solid',
    tags: ['Exceptions', 'Design'],
    scenario:
      'One failed payment produces the same stack trace four times in the logs: from the repository, the service, the controller and a filter. On-call cannot tell whether it was one failure or four.',
    question: 'How do you organise exception handling across the layers of a service?',
    points: [
      'Catch where you can do something useful: retry, use a fallback, or turn it into a response. Otherwise let it pass.',
      'Log or rethrow, never both. One failure should be logged once, at the edge.',
      'Translate at boundaries: SQL and HTTP client errors become your own exceptions with a cause.',
      'At the edge, one `@RestControllerAdvice` maps exceptions to status codes with a safe message and a trace id.',
    ],
    answer: `### The flow
1. **Repository/client**: translate technical errors, add context (\`order 42\`), keep the cause.
2. **Service**: throw business exceptions (\`PaymentDeclinedException\`). Catch only to retry or compensate.
3. **Edge**: one handler logs and answers.

\`\`\`java
@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler(PaymentDeclinedException.class)
    ProblemDetail declined(PaymentDeclinedException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_ENTITY, e.getMessage());
    }
    @ExceptionHandler(Exception.class)
    ProblemDetail other(Exception e) {
        log.error("Unexpected failure", e);
        return ProblemDetail.forStatus(500);     // no internals in the body
    }
}
\`\`\`
### Log levels
- **4xx** from the user: info or a metric, not error. Otherwise alerts ring for typos.
- **5xx**: error, once, with the stack trace.

### Other edges need one too
- Kafka listeners, \`@Scheduled\` jobs and \`@Async\` methods don’t pass through the controller advice. Each needs its own handler.`,
    pitfalls: [
      '`log.error(...)` followed by `throw e` in every layer.',
      'Sending `e.getMessage()` from a database error to the client: it can show table names.',
    ],
    followUps: [
      ['When is catching Exception acceptable?', 'At the outer edge, or around one item of a batch so a bad row doesn’t stop the rest, and always with logging.'],
      ['How do you avoid exceptions for normal outcomes?', 'Return an Optional or a small result type for “not found” or “declined” when the caller handles both cases every time.'],
    ],
    why: 'It is a scenario you meet in every codebase. A clear rule, log once at the edge, shows seniority quickly.',
  },
  {
    id: 'core-14',
    title: 'Enums That Do Work',
    difficulty: 'Solid',
    tags: ['Enums', 'Design'],
    scenario:
      'The same `switch (status)` appears in eleven files. Adding the status REFUNDED meant finding them all, and one was missed.',
    question: 'What can Java enums do beyond being named constants, and how would you remove the repeated switches?',
    points: [
      'An enum is a full class with a fixed set of instances: it can have fields, constructors and methods.',
      'Move the behaviour into the enum, so a new status must supply its own data and the compiler checks it.',
      'Where a switch is clearer, use a switch expression without `default`: a new constant then fails to compile.',
      'Store enums by name, never by `ordinal()`: reordering would silently change old data.',
    ],
    answer: `### Behaviour inside
\`\`\`java
enum OrderStatus {
    PLACED("Placed", true), SHIPPED("On its way", false), REFUNDED("Refunded", false);

    final String label;
    final boolean cancellable;
    OrderStatus(String label, boolean cancellable) { this.label = label; this.cancellable = cancellable; }

    Set<OrderStatus> next() {
        return switch (this) {
            case PLACED -> EnumSet.of(SHIPPED, REFUNDED);
            case SHIPPED -> EnumSet.of(REFUNDED);
            case REFUNDED -> EnumSet.noneOf(OrderStatus.class);
        };   // no default: a new status won't compile until it is handled here
    }
}
\`\`\`
### Useful facts
- One instance per constant, so \`==\` is safe, and null-safe.
- \`EnumMap\` and \`EnumSet\` are smaller and faster than their hash versions.
- \`enum Config { INSTANCE; }\` is the simplest safe singleton.

### At the edges
- **JPA**: \`@Enumerated(EnumType.STRING)\`.
- **JSON from other teams**: an unknown value should not crash you. Map it to \`UNKNOWN\` on purpose.`,
    pitfalls: [
      '`@Enumerated` with the default ORDINAL: insert a constant in the middle and old rows change meaning.',
      'Adding `default ->` to a switch over your own enum, which hides missing cases.',
    ],
    followUps: [
      ['Can an enum implement an interface?', 'Yes, and each constant can even have its own method body. It cannot extend a class, since it already extends `Enum`.'],
      ['When is an enum the wrong choice?', 'When the values change without a release, such as product categories. Those belong in a table.'],
    ],
    why: 'It is a quick way to see whether you design with the type system or around it.',
  },
  {
    id: 'core-15',
    title: 'Write Your Own Annotation',
    difficulty: 'Hard',
    tags: ['Annotations', 'Reflection'],
    scenario:
      '"Your team wants every call to a method marked `@Audited` to be logged with the user and the time taken. Build it. And please, no copy-paste in fifty services."',
    question: 'How do annotations work, and how would you build one that actually does something?',
    points: [
      'An annotation is only metadata. It does nothing until some code reads it.',
      '`@Retention(RUNTIME)` keeps it readable at runtime; `@Target` limits where it can go.',
      'Something must act on it: reflection at startup, a Spring aspect at call time, or an annotation processor at compile time (how Lombok and MapStruct work).',
      'Here an `@Around` aspect on `@annotation(audited)` is the natural fit, with the usual proxy limits.',
    ],
    answer: `### The annotation
\`\`\`java
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
public @interface Audited { String value(); }
\`\`\`
### The behaviour
\`\`\`java
@Aspect @Component
class AuditAspect {
    @Around("@annotation(audited)")
    Object audit(ProceedingJoinPoint call, Audited audited) throws Throwable {
        long start = System.nanoTime();
        try {
            return call.proceed();
        } finally {
            log.info("audit action={} user={} ms={}", audited.value(), currentUser(),
                     (System.nanoTime() - start) / 1_000_000);
        }
    }
}
\`\`\`
### Retention
| Policy | Readable by | Example |
|---|---|---|
| SOURCE | compiler only | \`@Override\` |
| CLASS (default) | bytecode tools | some build tools |
| RUNTIME | reflection | \`@Transactional\` |

### Limits to mention
- A call from inside the same class bypasses the proxy, so it is not audited.
- Reflection is slower and breaks silently on renames. Read annotations once at startup and cache them.
- Native images need hints for anything found by reflection.`,
    pitfalls: [
      'Forgetting `@Retention(RUNTIME)`: the annotation compiles, and nothing ever sees it.',
      'Logging full arguments in an audit aspect: that is how passwords reach the logs.',
    ],
    followUps: [
      ['What is reflection used for in Spring?', 'Finding and creating beans, reading annotations, and setting fields or calling methods whose names are known only at runtime.'],
      ['How is Lombok different?', 'It works during compilation and writes the getters into the class file, so nothing happens at runtime.'],
    ],
    why: 'It shows whether framework magic is magic to you. Service companies ask the theory; product companies ask you to write it.',
  },
  {
    id: 'core-16',
    title: 'The Constructor That Called Too Early',
    difficulty: 'Hard',
    tags: ['Objects', 'Initialization'],
    scenario:
      'A subclass sets `private String prefix = "INV-";` but the first invoice number comes out as “null1001”. The parent constructor calls `generateNumber()`, which the subclass overrides.',
    question: 'In what order is an object initialised, and why is calling an overridable method from a constructor dangerous?',
    points: [
      'Order: static parts of the parent, then of the child (once per class); then the parent’s fields and constructor; then the child’s fields and constructor.',
      'The parent constructor runs before the child’s fields are set. An overridden method called from there sees `null` and `0`.',
      'Keep constructors simple: assign fields, call only private or final methods.',
      'If creation needs several steps, use a static factory method and run them after construction.',
    ],
    answer: `### Walk through it
\`\`\`java
class Invoice {
    final String number;
    Invoice() { number = generateNumber(); }        // calls the child's version
    String generateNumber() { return "1001"; }
}
class TaxInvoice extends Invoice {
    private String prefix = "INV-";                  // not run yet
    @Override String generateNumber() { return prefix + "1001"; }
}
new TaxInvoice().number     // "null1001"
\`\`\`
### The full order for new TaxInvoice()
1. \`static\` fields and blocks of Invoice, then TaxInvoice, only the first time.
2. All fields get default values (\`null\`, \`0\`, \`false\`).
3. Invoice field initialisers and instance blocks, then its constructor body.
4. TaxInvoice field initialisers and instance blocks, then its constructor body.

### Fix
\`\`\`java
class TaxInvoice extends Invoice {
    TaxInvoice(String prefix) { super(prefix + "1001"); }   // pass the value up
}
\`\`\`
- The same problem appears when \`this\` escapes from a constructor: registering a listener or starting a thread shows other code a half-built object.`,
    pitfalls: [
      'Overridable calls, thread starts or listener registration inside constructors.',
      'Assuming a `private` field initialiser runs before the parent constructor.',
    ],
    followUps: [
      ['Why can’t you use `this` in the call to `super(...)`?', 'The object isn’t initialised yet. Java 25 lets you run statements before `super(...)`, but they still cannot use the unfinished object.'],
      ['What does Spring offer instead?', '`@PostConstruct`, which runs after the constructor and injection are finished.'],
    ],
    why: 'The output surprises even experienced developers, and the explanation proves you know what really happens on `new`.',
  },
  {
    id: 'core-17',
    title: 'Serialization, serialVersionUID and transient',
    difficulty: 'Solid',
    tags: ['Serialization', 'Compatibility'],
    scenario:
      'After a release, users are logged out and the log fills with `InvalidClassException: local class incompatible`. The session objects are stored in Redis with Java serialization, and someone added a field.',
    question: 'What is `serialVersionUID`, what does `transient` do, and would you use Java serialization today?',
    points: [
      'Serialization turns an object graph into bytes. The class must implement `Serializable`, and so must everything it points to.',
      '`serialVersionUID` is the version stamp. Without one the compiler derives it from the class, so adding a field changes it and old bytes are rejected.',
      '`transient` fields are skipped, for caches, secrets and things that can’t be serialized. They come back as null or zero.',
      'Avoid it for new code: it is fragile and unsafe with untrusted data. Use JSON, Avro or Protobuf with a schema.',
    ],
    answer: `### What failed
- Old pods wrote sessions with UID \`A\`. The new class has UID \`B\`. Reading throws.
- Declaring \`private static final long serialVersionUID = 1L;\` keeps old bytes readable: the new field is simply null.

### Rules
\`\`\`java
class Session implements Serializable {
    private static final long serialVersionUID = 1L;
    private String userId;
    private transient Logger log;       // skipped
    private transient String token;     // don't write secrets
}
\`\`\`
- Reading does **not** run the constructor of the serializable class, so its checks are skipped.
- \`static\` fields are never written: they belong to the class.

### Safer choices
| Need | Use |
|---|---|
| Sessions, cache | JSON with tolerant reading |
| Events between teams | Avro or Protobuf with a schema registry |
| Must read old streams | keep the class, set an \`ObjectInputFilter\` allow-list |

### During a rolling deploy
- Both versions run at once, so each must read what the other writes. That is true for **any** format.`,
    pitfalls: [
      'Reading Java-serialized bytes from outside your system: it can run attacker-chosen code.',
      'Changing a field’s type while keeping the same UID: it fails later, and less clearly.',
    ],
    followUps: [
      ['Serializable vs Externalizable?', 'With Externalizable you write `writeExternal` and `readExternal` yourself and control every byte; a public no-argument constructor is required.'],
      ['How do you keep a singleton single after deserialization?', 'Return the instance from `readResolve()`, or use an enum, which is handled for you.'],
    ],
    why: 'Old, but still asked, and it breaks real deployments whenever sessions or caches use it.',
  },
  {
    id: 'core-18',
    title: 'The Rupee Sign That Became a Question Mark',
    difficulty: 'Solid',
    tags: ['Strings', 'Encoding'],
    scenario:
      'Invoices show “?499” instead of “₹499” on the server, while every developer laptop is fine. The code uses `text.getBytes()` and `new FileReader(file)`.',
    question: 'What is going wrong between characters and bytes, and how do you make it impossible?',
    points: [
      'A String holds characters; files and networks carry bytes. A charset maps between them, and both sides must use the same one.',
      'Calls without a charset use the default. Before Java 18 that came from the operating system, so a container with a plain “C” locale used ASCII and had no ₹.',
      'Since Java 18 the default is UTF-8. Still pass `StandardCharsets.UTF_8`: it documents the choice.',
      'Once written as “?”, the character is lost. Fix the writer and regenerate the data.',
    ],
    answer: `### Make it explicit
\`\`\`java
byte[] b = text.getBytes(StandardCharsets.UTF_8);
String s = new String(b, StandardCharsets.UTF_8);
Files.readString(path);                 // UTF-8 by default
new FileReader(file, UTF_8);            // Java 11+
\`\`\`
### Reading the symptoms
| You see | Cause |
|---|---|
| \`?499\` | written with a charset that has no ₹: data lost |
| \`â‚¹499\` | UTF-8 bytes read as Windows-1252: data is fine, the reader is wrong |
| boxes | the font has no such character |

### Check the whole path
1. Java source encoding (Maven \`project.build.sourceEncoding\`).
2. The HTTP \`Content-Type: ...; charset=UTF-8\`.
3. The database: in MySQL use \`utf8mb4\`, since the old \`utf8\` cannot store emoji.
4. CSV opened in Excel: may need a BOM.

### length() is not letters
- \`"👍".length()\` is 2: a char is 16 bits, and emoji need two. Use \`codePointCount\` when it matters.`,
    pitfalls: [
      '“Works on my machine”: the default charset depended on the machine.',
      'Calling `getBytes()` again to repair text that has already lost characters.',
    ],
    followUps: [
      ['Is a character always one byte in UTF-8?', 'No. ASCII takes one, ₹ and Hindi letters three, emoji four. That matters for column sizes and buffer splits.'],
      ['What are compact strings?', 'Since Java 9 a String made only of Latin-1 characters uses one byte per character inside, which saves heap. You don’t have to do anything.'],
    ],
    why: 'A true “fails only in production” story, and a neat test of whether you understand text at all.',
  },
  {
    id: 'core-19',
    title: 'The Batch That Ran on the Wrong Day',
    difficulty: 'Solid',
    tags: ['Dates', 'Bugs'],
    scenario:
      'A settlement job picks “yesterday’s” payments. Since the move to cloud servers, payments made between midnight and 5:30 AM land in the wrong day’s report.',
    question: 'What went wrong with time zones, and how should a backend store and compare time?',
    points: [
      'The servers run in UTC. India is 5:30 ahead, so `LocalDate.now()` on the server is still yesterday until 5:30 AM IST.',
      'Store moments as `Instant` in UTC. Convert to a zone only to show them, or to apply a business rule.',
      '“Yesterday” is a business idea: calculate it with `ZoneId.of("Asia/Kolkata")` and turn it into a start and an end instant.',
      'Inject a `Clock` so tests can sit exactly on the boundary.',
    ],
    answer: `### Do it explicitly
\`\`\`java
ZoneId india = ZoneId.of("Asia/Kolkata");
LocalDate day = LocalDate.now(clock.withZone(india)).minusDays(1);
Instant from = day.atStartOfDay(india).toInstant();
Instant to   = day.plusDays(1).atStartOfDay(india).toInstant();
repo.findByPaidAtGreaterThanEqualAndPaidAtLessThan(from, to);   // half-open range
\`\`\`
### Which type
| Type | Means | Use for |
|---|---|---|
| \`Instant\` | a moment | events, created-at |
| \`LocalDate\` | a date, no zone | birthdays, due dates |
| \`LocalDateTime\` | wall clock, no zone | rarely: it is not a moment |
| \`ZonedDateTime\` | moment with zone rules | meetings, schedules |

### More traps
- \`@Scheduled(cron = "0 0 1 * * *", zone = "Asia/Kolkata")\`: set the zone, or it runs at 1 AM UTC.
- Use \`[from, to)\`. \`BETWEEN ... AND 23:59:59\` loses the last second.
- Other countries change clocks: a day can last 23 or 25 hours. Add \`1 day\`, not \`24 hours\`.`,
    pitfalls: [
      'Fixing it by setting the server zone to IST: it breaks again on the next machine or region.',
      'Storing `LocalDateTime` for events.',
    ],
    followUps: [
      ['Why inject a Clock?', 'So a test can say “it is 00:10 on 1 April in India” and check the report picks 31 March.'],
      ['What do you store for a meeting next year?', 'The local date-time and the zone name, because zone rules can change before it happens.'],
    ],
    why: 'Almost every Indian team with cloud servers has met this bug. Telling it well sounds like experience, because it is.',
  },
];
