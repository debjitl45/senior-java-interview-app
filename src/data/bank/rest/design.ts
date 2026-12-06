import type { Authored } from '../author';

/** Intermediate and advanced HTTP / REST API questions. */
export const REST_DESIGN: Authored[] = [
  {
    id: 'rest-8',
    title: 'Content Negotiation: Accept, Content-Type, 406 and 415',
    difficulty: 'Solid',
    tags: ['HTTP', 'Spring MVC', 'Content negotiation'],
    scenario:
      'A partner integration sends XML to your JSON endpoint and gets “415 Unsupported Media Type”. Another client sending Accept: text/csv gets “406 Not Acceptable”. Both teams think your API is broken.',
    question: 'How does content negotiation work, and what do 406 and 415 mean?',
    points: [
      'Content-Type describes the body the client sends; Accept lists the formats the client wants back, with optional quality weights.',
      '415: the server can’t read the request body’s Content-Type. 406: the server can’t produce any format the Accept header allows.',
      'In Spring, consumes and produces on mappings plus registered HttpMessageConverters decide what’s supported.',
      'Document supported media types, default to JSON, and return a clear problem-details error naming what is supported.',
    ],
    answer: `### The two directions
- **Request body** → \`Content-Type: application/json\`. The server picks a converter that can read it, or answers **415**.
- **Response body** → \`Accept: application/json, text/csv;q=0.5\`. The server picks the best format it can write, or answers **406**.

### In Spring MVC
- \`@PostMapping(consumes = "application/json", produces = {"application/json", "text/csv"})\`.
- \`HttpMessageConverter\`s (Jackson for JSON, Jackson XML if on the classpath) do the reading and writing.
- A missing \`Accept\` header means "anything", and Spring uses its first producible type.

### Good practice
- Default to JSON; add other formats deliberately (CSV export, XML for a legacy partner).
- Vendor media types can carry versions (\`application/vnd.shop.v2+json\`), though many teams prefer path versioning.
- On 406 or 415, return a problem-details body listing the supported types.`,
    pitfalls: [
      'Confusing Accept with Content-Type.',
      'Returning 400 or 500 for unsupported formats instead of 415 and 406.',
      'Adding jackson-dataformat-xml and accidentally switching some responses to XML.',
    ],
    followUps: [
      ['Why might responses suddenly turn into XML?', 'Adding the Jackson XML module registers an XML converter; clients sending Accept: */* or browsers preferring XML may then get XML unless produces is set.'],
      ['How do q-values work?', 'They rank preferences from 0 to 1; the server picks the highest-ranked type it can produce.'],
    ],
    why: 'Tests understanding of how HTTP describes formats in both directions, a common source of integration bugs.',
  },
  {
    id: 'rest-9',
    title: 'Error Responses With Problem Details',
    difficulty: 'Solid',
    tags: ['REST', 'Error handling', 'Spring Boot', 'API design'],
    scenario:
      'Each controller in your service returns errors differently: some return plain strings, some {"error": …}, some stack traces. A partner asks for a consistent, machine-readable error format.',
    question: 'How do you design consistent API errors, and how do you implement them in Spring Boot?',
    points: [
      'Use RFC 9457 Problem Details (application/problem+json): type, title, status, detail and instance, plus your own fields like errors and traceId.',
      'Handle errors centrally with @RestControllerAdvice, mapping exceptions to the right status and a ProblemDetail body.',
      'Spring Boot 3 supports ProblemDetail natively (spring.mvc.problemdetails.enabled=true) and ErrorResponseException.',
      'Never leak stack traces or internals; include a trace id so support can find the logs.',
    ],
    answer: `### The format
\`\`\`json
{
  "type": "https://api.shop.com/problems/validation",
  "title": "Validation failed",
  "status": 422,
  "detail": "2 fields are invalid",
  "instance": "/orders",
  "errors": [{"field": "quantity", "message": "must be at least 1"}],
  "traceId": "4bf92f3577b34da6"
}
\`\`\`
- \`type\` is a stable identifier clients can branch on; \`title\` a short human summary; \`detail\` specific to this occurrence.

### Central handling
- One \`@RestControllerAdvice\` maps domain exceptions (\`OrderNotFound\` → 404, \`DuplicateEmail\` → 409) and framework ones (\`MethodArgumentNotValidException\` → 400 or 422).
- Extend \`ResponseEntityExceptionHandler\` to cover Spring MVC's built-in exceptions consistently.
- A catch-all for unexpected exceptions → 500 with a generic message, full details in the logs only.`,
    code: `@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {

    @ExceptionHandler(OrderNotFoundException.class)
    ProblemDetail notFound(OrderNotFoundException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        pd.setType(URI.create("https://api.shop.com/problems/order-not-found"));
        pd.setTitle("Order not found");
        return pd;
    }

    @ExceptionHandler(Exception.class)
    ProblemDetail unexpected(Exception ex) {
        log.error("Unhandled error", ex);   // details stay in the logs
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong");
    }
}`,
    pitfalls: [
      'Returning exception messages or stack traces to clients.',
      'Different error shapes from different controllers or services.',
      'Using 200 with an error flag in the body.',
    ],
    followUps: [
      ['Should validation errors be 400 or 422?', 'Both are common. 400 is the Spring default for bean validation; 422 separates “well-formed but invalid” from malformed. Pick one and be consistent.'],
      ['How do clients use the type field?', 'As a stable code to branch on, while title and detail are for humans and may change.'],
    ],
    why: 'Error contracts matter as much as success contracts; this checks you design them and know Spring’s central handling.',
  },
  {
    id: 'rest-10',
    title: 'ETags and Conditional Requests',
    difficulty: 'Solid',
    tags: ['HTTP', 'Caching', 'Concurrency', 'REST'],
    scenario:
      'Two support agents open the same customer record. Agent A changes the address and saves; a minute later agent B changes the phone number and saves, silently overwriting A’s address with the old value.',
    question: 'How can HTTP conditional requests prevent this lost update, and how do ETags help with caching too?',
    points: [
      'An ETag is a version identifier for a resource representation, returned in a header on GET.',
      'For safe updates, the client sends If-Match with the ETag it read; if the resource changed meanwhile, the server returns 412 Precondition Failed instead of overwriting.',
      'For caching, the client sends If-None-Match; if nothing changed, the server returns 304 Not Modified with no body.',
      'In Spring, map the JPA @Version to the ETag; ShallowEtagHeaderFilter only helps caching, not concurrency.',
    ],
    answer: `### Optimistic concurrency over HTTP
1. \`GET /customers/7\` → \`ETag: "v12"\`.
2. Agent A: \`PUT /customers/7\` with \`If-Match: "v12"\` → succeeds, new version \`"v13"\`.
3. Agent B: \`PUT /customers/7\` with \`If-Match: "v12"\` → **412 Precondition Failed**. The UI reloads and shows the latest data.
- Optionally require If-Match on updates and return **428 Precondition Required** when it's missing.

### Cache validation
- \`GET\` with \`If-None-Match: "v13"\` → **304 Not Modified**, no body. Saves bandwidth for large or frequently polled resources.

### Implementation
- Use the entity's \`@Version\` column as the ETag; compare it on update (JPA throws \`OptimisticLockException\` if stale, map it to 412 or 409).
- \`ShallowEtagHeaderFilter\` hashes the response body: it saves bandwidth, but the server still does all the work and it can't protect updates.`,
    code: `@GetMapping("/customers/{id}")
ResponseEntity<CustomerDto> get(@PathVariable long id) {
    Customer c = service.find(id);
    return ResponseEntity.ok().eTag("\\"" + c.getVersion() + "\\"").body(CustomerDto.from(c));
}

@PutMapping("/customers/{id}")
ResponseEntity<CustomerDto> update(@PathVariable long id,
                                   @RequestHeader("If-Match") String ifMatch,
                                   @RequestBody CustomerDto body) {
    long expected = Long.parseLong(ifMatch.replace("\\"", ""));
    Customer saved = service.update(id, expected, body);   // throws if version differs -> 412
    return ResponseEntity.ok().eTag("\\"" + saved.getVersion() + "\\"").body(CustomerDto.from(saved));
}`,
    pitfalls: [
      'Last-write-wins updates with no version check.',
      'Expecting ShallowEtagHeaderFilter to stop concurrent overwrites.',
      'Weak ETags (W/) used for If-Match, which requires strong comparison.',
    ],
    followUps: [
      ['412 or 409 for a version conflict?', '412 when the client’s If-Match precondition fails; 409 is common when the version travels in the body instead of a header.'],
      ['What is the difference between strong and weak ETags?', 'Strong means byte-for-byte identical; weak (W/"…") means semantically equivalent. If-Match needs strong ETags.'],
    ],
    why: 'Lost updates are a real business bug; conditional requests show deep HTTP knowledge beyond CRUD.',
  },
  {
    id: 'rest-11',
    title: 'Keep-Alive and HTTP Client Connection Pools',
    difficulty: 'Solid',
    tags: ['HTTP', 'Connection pooling', 'Performance', 'Spring'],
    scenario:
      'A service calls a partner API 500 times per second. Latency is high and the machine runs out of ephemeral ports, with thousands of sockets in TIME_WAIT. The code creates a new HTTP client for each request.',
    question: 'Why does this happen, and how should HTTP clients be configured in a Java service?',
    points: [
      'A new client per request means a new TCP (and TLS) connection per call: extra handshakes, and closed sockets stuck in TIME_WAIT until ports run out.',
      'Create one client per downstream, share it, and let its connection pool reuse keep-alive connections.',
      'Size the pool for concurrency (max connections total and per route), and set timeouts, including how long to wait for a pooled connection.',
      'Evict idle connections before the server or load balancer closes them, to avoid resets on stale connections.',
    ],
    answer: `### What goes wrong
- Each new connection costs a TCP handshake, plus a TLS handshake for HTTPS (often more time than the request itself).
- The side that closes first keeps the socket in TIME_WAIT (about 60 s on Linux). At 500 connections/s that's 30,000 sockets, near the ephemeral port limit.

### Do this instead
- **One shared client per downstream** (a Spring bean): \`RestClient\`/\`WebClient\` on top of Apache HttpClient 5, Reactor Netty or the JDK HttpClient.
- **Pool sizing**: max total and max per route ≈ peak concurrent calls (rate × latency), with headroom.
- **Timeouts**: connect, response or read, and **connection request timeout** (waiting for a free pooled connection).
- **Idle eviction**: close pooled connections that have been idle longer than the server's keep-alive timeout.
- HTTP/2 multiplexes many requests over one connection when both sides support it.

### Spring Boot notes
- \`RestTemplate\` with default \`SimpleClientHttpRequestFactory\` uses \`HttpURLConnection\`; prefer a pooled factory.
- Expose pool metrics (leased, pending, available) to spot exhaustion.`,
    pitfalls: [
      'Creating clients, or RestTemplates, per request.',
      'Default per-route limits (Apache HttpClient: 5 per route in older versions) throttling throughput.',
      'No timeout for acquiring a pooled connection, so threads wait forever.',
    ],
    followUps: [
      ['How do you size the pool?', 'Peak concurrent requests to that host = requests per second × average latency in seconds; add headroom, and make sure the downstream can handle it.'],
      ['What does HTTP/2 change?', 'Many concurrent requests share one connection (multiplexing), so you need far fewer connections; head-of-line blocking moves to the TCP level.'],
    ],
    why: 'Misconfigured HTTP clients are a frequent cause of latency and outages in microservices.',
  },
  {
    id: 'rest-12',
    title: 'Timeouts on Outbound HTTP Calls',
    difficulty: 'Solid',
    tags: ['HTTP', 'Timeouts', 'Resilience', 'Spring'],
    scenario:
      'Your service calls three downstream APIs to build a page. The gateway times out at 10 seconds. None of the HTTP clients have timeouts configured.',
    question: 'Which timeouts should every outbound call have, and how do you choose the values?',
    points: [
      'Connect timeout (TCP and TLS setup, around 1 s), read or response timeout (waiting for data), and a timeout for borrowing a pooled connection.',
      'Choose values from the downstream’s measured latency (a little above its p99), not round guesses.',
      'Budget the whole chain: the sum of calls, retries and your own work must fit under the caller’s timeout, so inner layers give up first.',
      'Without timeouts, a slow dependency holds your threads and connections until your service fails too.',
    ],
    answer: `### The timeouts
- **Connect timeout**: host unreachable or overloaded at the TCP level. Short: 0.5–2 s.
- **Read / response timeout**: time without data, or for the full response. Based on the downstream's p99.
- **Pool acquisition timeout**: waiting for a free connection; fail fast, it signals saturation.
- **Overall deadline** for the operation, including retries.

### Choosing values
- Measure the downstream: p99 of 300 ms → read timeout around 500–800 ms.
- Deadline budget: gateway 10 s > service deadline 8 s > per-call timeouts with at most one retry each.
- Propagate deadlines where possible, so downstream work stops when the caller has given up.

### Pair timeouts with
- Retries with backoff for idempotent calls only.
- A circuit breaker, so a dead dependency fails instantly.
- Fallbacks for optional data.`,
    code: `@Bean
RestClient partnerClient(RestClient.Builder builder) {
    HttpClient jdk = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(1))     // TCP + TLS setup
            .build();
    JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(jdk);
    factory.setReadTimeout(Duration.ofMillis(800));    // ~ downstream p99 + margin
    return builder
            .baseUrl("https://partner.example.com")
            .requestFactory(factory)
            .build();
}`,
    pitfalls: [
      'Relying on library defaults, which are often infinite.',
      'Inner timeouts longer than outer ones, so the caller gives up first and the work is wasted.',
      'Retrying with the full timeout each time, blowing the budget.',
    ],
    followUps: [
      ['What happens when the read timeout fires but the server finishes the work?', 'The client sees a failure while the server may have changed data, so retries need idempotency.'],
      ['How do virtual threads change timeouts?', 'They make blocking cheap, but slow calls still hold memory, connections and downstream capacity; timeouts are still required.'],
    ],
    why: 'Missing timeouts cause cascading failures; this is a basic resilience skill for every service developer.',
  },
  {
    id: 'rest-13',
    title: 'Retrying HTTP Calls Safely',
    difficulty: 'Solid',
    tags: ['HTTP', 'Retries', 'Idempotency', 'Resilience'],
    scenario:
      'A teammate wraps every outbound HTTP call in a loop that retries 5 times immediately on any exception. It seemed to reduce errors, until a partner outage turned into a flood of traffic and duplicate payments.',
    question: 'When is it safe to retry an HTTP call, and how should retries be done?',
    points: [
      'Retry only idempotent operations (GET, PUT, DELETE, or POST with an idempotency key), and only for transient errors: connection failures, 502, 503, 504, 429.',
      'Never retry 4xx errors like 400, 401, 403, 404 or 422; the same request will fail again.',
      'Use exponential backoff with jitter, a small attempt limit, respect Retry-After, and keep the total inside the caller’s deadline.',
      'Retry at one layer only, and use a circuit breaker so retries stop when the dependency is down.',
    ],
    answer: `### What to retry
| Retry | Don't retry |
|---|---|
| Connection refused or reset, connect timeout | 400, 401, 403, 404, 409, 422 |
| 502, 503, 504 | Non-idempotent POST without an idempotency key |
| 429 after \`Retry-After\` | Read timeouts on non-idempotent calls |

### How
- **Backoff**: 200 ms, 400 ms, 800 ms… with **jitter** (randomness) so clients don't retry in sync.
- **Limit**: 2–3 attempts, within the overall deadline.
- **Retry-After**: wait as long as the server says.
- **Budget**: one retrying layer; consider limiting retries to a percentage of traffic.
- **Circuit breaker**: after repeated failures, stop calling for a while.

### In Spring
- Resilience4j \`Retry\` with \`IntervalFunction.ofExponentialRandomBackoff\`, configured per downstream; Spring Retry's \`@Retryable\` with \`@Backoff(multiplier, random = true)\`.
- Make the retry predicate explicit: retry on specific exceptions and status codes only.`,
    pitfalls: [
      'Retrying everything, including client errors.',
      'Immediate retries without backoff or jitter.',
      'Retries at the client, gateway and service at the same time.',
    ],
    followUps: [
      ['Why is jitter important?', 'Without it, every client that failed together retries together, hitting the recovering service in waves.'],
      ['How do retries interact with timeouts?', 'Each attempt needs its own timeout, and attempts plus backoff must fit in the overall deadline.'],
    ],
    why: 'Retries help or hurt depending on details; interviewers check idempotency awareness and backoff discipline.',
  },
  {
    id: 'rest-14',
    title: 'HTTP/1.1 vs HTTP/2 vs HTTP/3',
    difficulty: 'Solid',
    tags: ['HTTP', 'Performance', 'Networking'],
    scenario:
      'The platform team plans to enable HTTP/2 between the gateway and your services, and HTTP/3 at the CDN. You’re asked what changes and whether anything could break.',
    question: 'What are the main differences between HTTP/1.1, HTTP/2 and HTTP/3?',
    points: [
      'HTTP/1.1: text protocol, one request at a time per connection (pipelining unused), so clients open several connections.',
      'HTTP/2: binary framing and multiplexing of many streams on one TCP connection, header compression (HPACK), server push (now deprecated).',
      'HTTP/3: HTTP over QUIC on UDP: no TCP head-of-line blocking, faster connection setup, connection migration across networks.',
      'Semantics (methods, status codes, headers) stay the same; what changes is the transport, connection handling and tuning.',
    ],
    answer: `### HTTP/1.1
- One outstanding request per connection; browsers open about 6 connections per host.
- Workarounds: domain sharding, bundling, sprites.

### HTTP/2
- **Multiplexing**: many concurrent streams on one connection.
- **HPACK** header compression (big win for repeated headers like cookies and tokens).
- **Head-of-line blocking** moves to TCP: one lost packet stalls all streams.
- For service-to-service: fewer connections, gRPC is built on it. Load balancing needs care, since long-lived connections can pin traffic to one backend (use L7 or per-request balancing).

### HTTP/3
- Runs on **QUIC** (UDP) with TLS 1.3 built in: lost packets only stall their own stream.
- 0-RTT or 1-RTT setup and connection migration (a phone switching from Wi-Fi to mobile).
- Mostly matters at the edge for mobile and lossy networks.

### In Java
- Tomcat and Jetty support HTTP/2 (\`server.http2.enabled=true\`, h2c without TLS internally); the JDK \`HttpClient\` supports HTTP/2.`,
    pitfalls: [
      'Assuming HTTP/2 automatically speeds everything up internally.',
      'Long-lived HTTP/2 connections defeating connection-level load balancing.',
      'Thinking APIs need to change for HTTP/2: the semantics are identical.',
    ],
    followUps: [
      ['Why does gRPC need HTTP/2?', 'It relies on multiplexed streams for concurrent calls and on streaming in both directions.'],
      ['What is head-of-line blocking?', 'When one delayed item blocks those behind it: requests in HTTP/1.1, packets in TCP for HTTP/2. QUIC avoids the TCP part.'],
    ],
    why: 'A common knowledge check that also tests practical implications for load balancing and gRPC.',
  },
  {
    id: 'rest-15',
    title: 'Long-Running Operations With 202 Accepted',
    difficulty: 'Solid',
    tags: ['REST', 'Async APIs', 'API design'],
    scenario:
      'An endpoint that generates a payroll file takes 2–5 minutes. Clients hold the connection open and often hit gateway timeouts, then retry and start the job again.',
    question: 'How do you design an API for operations that take minutes?',
    points: [
      'Accept the request and return 202 Accepted immediately, with a Location header pointing to a job or status resource.',
      'The client polls GET /jobs/{id} (pending, running, succeeded with a result link, failed with an error), or gets a webhook or event when done.',
      'Make job creation idempotent (an idempotency key or a natural key), so retries don’t start duplicate jobs.',
      'Run the work in a worker or queue consumer, persist job state, and support cancellation and expiry of results.',
    ],
    answer: `### The pattern
1. \`POST /payroll-files\` → **202 Accepted**, \`Location: /jobs/77\`, body \`{"id":77,"status":"PENDING"}\`.
2. Work is queued (Kafka, a DB job table, SQS) and processed by workers.
3. \`GET /jobs/77\` → \`{"status":"RUNNING","progress":40}\` → later \`{"status":"SUCCEEDED","result":"/payroll-files/77"}\`.
4. Optionally \`Retry-After\` on the status response to pace polling.

### Details that matter
- **Idempotency**: an \`Idempotency-Key\` or "one active job per payroll period" avoids duplicates when clients retry.
- **Durable state**: jobs survive pod restarts; workers can resume or retry.
- **Notification**: webhooks, server-sent events or email for clients that don't want to poll.
- **Cancellation**: \`DELETE /jobs/77\` or \`POST /jobs/77/cancellation\`.
- **Result lifetime**: results expire; signed URLs for large files.`,
    pitfalls: [
      'Doing the work inside the HTTP request thread and raising timeouts.',
      'Keeping job state only in memory, so a restart loses it.',
      'No idempotency, so retries start duplicate jobs.',
    ],
    followUps: [
      ['Polling or webhooks?', 'Polling is simple and firewall-friendly; webhooks are efficient but need signing, retries and a reachable client endpoint. Many APIs offer both.'],
      ['How does this look in Spring?', 'The controller saves a job and publishes a message; a @KafkaListener or scheduled worker processes it and updates the job row.'],
    ],
    why: 'A practical API design pattern that also fixes a common class of timeout incidents.',
  },
  {
    id: 'rest-16',
    title: 'Server-Sent Events vs WebSockets vs Polling',
    difficulty: 'Solid',
    tags: ['HTTP', 'Real-time', 'API design'],
    scenario:
      'A trading dashboard must show order status changes within a second. The current page polls GET /orders every second for 50,000 users, and the API servers are struggling.',
    question: 'What are the options for pushing updates to clients, and how do you choose?',
    points: [
      'Short polling: simple but wasteful; most requests return nothing new. Long polling holds the request until there is news.',
      'Server-sent events: one-way server-to-client stream over plain HTTP, with automatic reconnect and event ids for resuming. Great for notifications and status feeds.',
      'WebSockets: full two-way channel, for chat, collaborative editing and games; more complex to scale and proxy.',
      'At scale, connections are stateful: plan for load balancer timeouts, reconnects, fan-out through a broker (Redis, Kafka) and graceful deploys.',
    ],
    answer: `### Options
| | Direction | Transport | Good for |
|---|---|---|---|
| Short polling | Client pulls | Plain HTTP | Rare updates, simplicity |
| Long polling | Pull, held open | Plain HTTP | Moderate updates, old clients |
| **SSE** | Server → client | HTTP stream (\`text/event-stream\`) | Feeds, notifications, status |
| **WebSocket** | Both ways | Upgraded TCP connection | Chat, collaboration, games |

### Choosing for the dashboard
- Updates flow one way → **SSE** fits: works through HTTP proxies, reconnects automatically, \`Last-Event-ID\` resumes missed events.
- Spring: \`SseEmitter\` (MVC) or \`Flux<ServerSentEvent>\` (WebFlux); WebFlux or virtual threads keep many open connections cheap.

### Scaling concerns
- Each client holds a connection: memory and file descriptors per pod.
- Fan-out: a pod only knows its own clients, so publish events through Redis pub/sub or Kafka to all pods.
- Idle timeouts at load balancers: send heartbeats.
- Deploys drop connections: clients must reconnect and resume.`,
    pitfalls: [
      'Polling every second from thousands of clients.',
      'Choosing WebSockets for one-way updates.',
      'Forgetting heartbeats, so proxies silently close idle streams.',
    ],
    followUps: [
      ['How do SSE clients recover missed events?', 'The browser reconnects automatically and sends Last-Event-ID; the server replays events after that id.'],
      ['Why are WebSockets harder to operate?', 'Long-lived stateful connections complicate load balancing, deploys and scaling, and some proxies need explicit support for the upgrade.'],
    ],
    why: 'Real-time features appear in many products; this checks you pick the simplest tool and think about scale.',
  },
  {
    id: 'rest-17',
    title: 'OpenAPI: Code-First vs Design-First',
    difficulty: 'Solid',
    tags: ['REST', 'OpenAPI', 'API design', 'Documentation'],
    scenario:
      'Three teams consume your API. Documentation is a wiki page that’s always out of date, and a field rename last month broke a mobile release.',
    question: 'How would you use OpenAPI to document and protect the API contract?',
    points: [
      'OpenAPI is a machine-readable contract: paths, parameters, schemas, responses and security.',
      'Code-first generates the spec from annotations (springdoc-openapi); design-first writes the spec first and generates server stubs and clients from it.',
      'Either way, publish the spec, generate clients from it, and check pull requests for breaking changes (openapi-diff, oasdiff).',
      'Design-first suits public or multi-team APIs where the contract is agreed before coding; code-first is faster for internal services.',
    ],
    answer: `### Two workflows
- **Code-first**: write controllers; \`springdoc-openapi\` serves \`/v3/api-docs\` and Swagger UI. Docs never drift from code, but design happens in code and accidental changes leak out.
- **Design-first**: write \`openapi.yaml\`, review it with consumers, generate interfaces with \`openapi-generator\` and implement them. The contract is deliberate and reviewed.

### Protecting consumers
- **Breaking-change checks** in CI: compare the new spec with the published one; fail on removed fields, renamed properties, new required parameters, changed types.
- **Generated clients** for consumers, so changes surface at compile time.
- **Contract tests** (Spring Cloud Contract, Pact) for behaviour beyond the schema.
- **Versioning** policy for unavoidable breaking changes.

### Good spec hygiene
- Examples, error responses (problem details), clear descriptions and security schemes.`,
    pitfalls: [
      'Docs on a wiki, maintained by hand.',
      'Generated specs nobody reviews, so breaking changes slip through.',
      'Documenting only the happy path and none of the error responses.',
    ],
    followUps: [
      ['What counts as a breaking change?', 'Removing or renaming fields or endpoints, changing types, making optional inputs required, or tightening validation. Adding optional fields is usually safe if clients ignore unknown fields.'],
      ['How do you make clients tolerant of new fields?', 'Configure deserializers to ignore unknown properties (Jackson FAIL_ON_UNKNOWN_PROPERTIES=false, Spring Boot’s default).'],
    ],
    why: 'API contracts across teams are a constant source of breakage; tooling and process answers show seniority.',
  },
  {
    id: 'rest-18',
    title: 'Webhooks: Signing, Retries and Idempotent Receivers',
    difficulty: 'Solid',
    tags: ['REST', 'Webhooks', 'Security', 'Idempotency'],
    scenario:
      'Your platform must notify merchants when a payment succeeds. Some merchant servers are slow or down for hours, and one merchant processed the same notification three times, shipping three parcels.',
    question: 'How do you design reliable and secure webhooks, both sending and receiving?',
    points: [
      'Sender: persist events and deliver asynchronously from a queue, retrying with exponential backoff for hours or days, then dead-letter and let merchants replay.',
      'Sign every payload (HMAC-SHA256 over the body and a timestamp, in a header) so receivers can verify it came from you and isn’t replayed.',
      'Delivery is at least once, so include a unique event id; receivers must deduplicate on it and respond 2xx quickly.',
      'Receiver: verify the signature, store the event, return 200, and process asynchronously; never do slow work before acknowledging.',
    ],
    answer: `### Sending
- Write the event to an outbox in the same transaction as the business change; a dispatcher delivers it.
- Timeouts of a few seconds; any non-2xx or timeout → retry with exponential backoff (1 min, 5 min, 30 min… up to about 3 days).
- After the final failure: mark as failed, alert the merchant, offer a replay API and dashboard.
- Payload: \`{"id":"evt_123","type":"payment.succeeded","created":...,"data":{...}}\`.

### Security
- \`Signature: t=1700000000,v1=hex(HMAC_SHA256(secret, t + "." + body))\`.
- Receivers check the HMAC with a constant-time comparison and reject old timestamps (replay protection).
- HTTPS only; secret rotation with two valid secrets during rotation.

### Receiving
- Verify, store the event id (unique constraint), respond **200 fast**, process in the background.
- Duplicate id → acknowledge and skip.
- Don't rely on ordering: fetch the current state from the API if order matters.`,
    pitfalls: [
      'Doing slow processing before responding, causing sender timeouts and duplicate deliveries.',
      'No signature verification, so anyone can fake events.',
      'Assuming exactly-once or in-order delivery.',
    ],
    followUps: [
      ['Why sign the timestamp too?', 'So an attacker who captures a valid request can’t replay it later; receivers reject signatures older than a few minutes.'],
      ['How do you handle out-of-order events?', 'Include versions or timestamps and ignore older updates, or treat the webhook as a hint and fetch the latest state from the API.'],
    ],
    why: 'Webhooks are everywhere in payments and SaaS integrations; reliability and idempotency are the core of the answer.',
  },
  {
    id: 'rest-19',
    title: 'Large Payloads: Streaming, Compression and Size Limits',
    difficulty: 'Hard',
    tags: ['HTTP', 'Performance', 'Streaming', 'Spring'],
    scenario:
      'An export endpoint loads 2 million rows into a list, serialises them to a 600 MB JSON string and returns it. Pods are OOMKilled during exports, and uploads over 10 MB fail with “413 Payload Too Large” at the gateway.',
    question: 'How do you handle large responses and uploads safely over HTTP?',
    points: [
      'Stream instead of buffering: write rows to the response as you read them (StreamingResponseBody, a streamed JSON array or NDJSON, a DB cursor or Stream with a fetch size).',
      'Compress large text responses (gzip or br via Content-Encoding) and paginate APIs that return collections.',
      'Uploads: limits exist at every hop (gateway, server, Spring’s multipart max-file-size); large files are better sent directly to object storage with pre-signed URLs.',
      'For downloads of large files, support Range requests so clients can resume, or hand out pre-signed storage URLs.',
    ],
    answer: `### Responses
- **Don't build the whole payload in memory.** Stream: \`StreamingResponseBody\` or a \`ResponseBodyEmitter\`, writing each row as it comes from a JDBC cursor (\`fetchSize\`) or a JPA \`Stream\` inside a read-only transaction.
- **Format**: NDJSON (one JSON object per line) or CSV streams naturally; clients can process incrementally.
- **Compression**: \`server.compression.enabled=true\` with a minimum size; JSON compresses roughly 5–10×.
- **Pagination or async export** for very large data: \`202\` plus a file in object storage.

### Uploads
- Limits: gateway or load balancer body size, Tomcat \`max-swallow-size\`, \`spring.servlet.multipart.max-file-size\` and \`max-request-size\`. A 413 comes from whichever hop is smallest.
- Large files: **pre-signed upload URLs** (S3, GCS). The client uploads directly to storage; your API only gets metadata. No large bodies through the gateway or the JVM heap.
- Stream uploads to disk or storage rather than reading into a byte array.

### Downloads
- \`Range\` requests (206 Partial Content) for resumable downloads; Spring serves \`Resource\` with range support.`,
    pitfalls: [
      'findAll() into a List for exports.',
      'Raising every size limit instead of moving big files out of the request path.',
      'Streaming from the database without a fetch size, so the driver loads everything anyway.',
    ],
    followUps: [
      ['Why can a JDBC query still load everything into memory?', 'Some drivers (MySQL, Postgres by default) fetch the entire result set unless you set a fetch size and, for Postgres, run inside a transaction with autocommit off.'],
      ['What is NDJSON good for?', 'Streaming records one per line, so producers and consumers can handle huge datasets without holding the whole array.'],
    ],
    why: 'Large payloads cause memory incidents; streaming and pre-signed URLs show practical production experience.',
  },
  {
    id: 'rest-20',
    title: 'Designing a Bulk Endpoint',
    difficulty: 'Hard',
    tags: ['REST', 'API design', 'Batching'],
    scenario:
      'A partner needs to create 5,000 products a day and currently calls POST /products 5,000 times. They ask for a bulk endpoint. Some products in a batch may be invalid.',
    question: 'How would you design a bulk create API, including partial failures?',
    points: [
      'POST /products:batch (or /product-batches) with a bounded array, for example at most 500 items, rejecting larger requests with 413 or 422.',
      'Decide all-or-nothing versus partial success. For partial success, return per-item results (status, id or error) in request order, often with 207 Multi-Status or 200 and a results array.',
      'Make it idempotent: an idempotency key for the batch, or client-supplied ids per item, so retries don’t duplicate.',
      'For very large or slow batches, go asynchronous: 202 with a job resource and results to fetch later.',
    ],
    answer: `### Request
\`\`\`http
POST /products:batch
Idempotency-Key: 6f1c...
[{ "clientRef": "a1", "name": "...", "price": 10 }, ...]
\`\`\`
- Cap the size (e.g. 500 items or 1 MB) to keep latency and memory bounded.

### Semantics
- **Atomic**: one transaction, all or nothing. Simple for clients; one bad item fails all.
- **Partial**: process each item, return per-item results:
\`\`\`json
{ "results": [
  { "clientRef": "a1", "status": 201, "id": "p_981" },
  { "clientRef": "a2", "status": 422, "error": { "field": "price", "message": "must be positive" } }
]}
\`\`\`
- Status: 200 (or 207 Multi-Status) when results are mixed; document clearly.

### Implementation
- Validate everything first, then insert in JDBC batches (\`hibernate.jdbc.batch_size\`, sequence ids rather than IDENTITY so batching works).
- Idempotency at batch level and per item (\`clientRef\` unique per partner).
- Large jobs: \`202 Accepted\` + job status + downloadable results.
- Rate limits count items, not requests.`,
    pitfalls: [
      'Unbounded batch sizes.',
      'Returning a single 400 for the whole batch without saying which items failed.',
      'Batches that can’t be retried safely.',
    ],
    followUps: [
      ['Why doesn’t Hibernate batch inserts with IDENTITY ids?', 'It must run each INSERT immediately to get the generated id, so JDBC batching is disabled; sequences with pooled allocation allow batching.'],
      ['207 or 200 for mixed results?', '207 Multi-Status signals per-item outcomes explicitly; many APIs use 200 with a results array. Either works if documented consistently.'],
    ],
    why: 'Bulk APIs mix API design, transactions and performance; partial failure handling is where depth shows.',
  },
];
