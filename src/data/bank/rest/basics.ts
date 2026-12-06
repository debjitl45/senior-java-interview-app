import type { Authored } from '../author';

/** HTTP and REST fundamentals. */
export const REST_BASICS: Authored[] = [
  {
    id: 'rest-1',
    title: 'Anatomy of an HTTP Request and Response',
    difficulty: 'Core',
    tags: ['HTTP', 'Basics'],
    scenario:
      'A junior teammate asks what actually travels over the wire when the mobile app calls POST /orders on your Spring Boot service.',
    question: 'Describe the parts of an HTTP request and response, and what each is for.',
    points: [
      'Request: a method and target (POST /orders), headers (Host, Content-Type, Authorization, Accept…) and an optional body.',
      'Response: a status line (201 Created), headers (Content-Type, Location, Cache-Control…) and an optional body.',
      'HTTP is stateless: every request carries everything needed (auth token, ids). State lives in the server’s data, or in cookies or tokens.',
      'It runs over TCP (HTTP/1.1, HTTP/2) or QUIC (HTTP/3), usually inside TLS for HTTPS.',
    ],
    answer: `### Request
\`\`\`http
POST /orders HTTP/1.1
Host: api.shop.com
Content-Type: application/json
Accept: application/json
Authorization: Bearer eyJ...

{"productId": 42, "quantity": 2}
\`\`\`
- **Method**: what to do (GET, POST, PUT, PATCH, DELETE…).
- **Target**: path plus query string (\`/orders?status=open\`).
- **Headers**: metadata about the request and the body.
- **Body**: the payload, for methods that carry one.

### Response
\`\`\`http
HTTP/1.1 201 Created
Content-Type: application/json
Location: /orders/981

{"id": 981, "status": "PENDING"}
\`\`\`
- **Status code**: the outcome class (2xx success, 3xx redirect, 4xx client error, 5xx server error).
- **Headers**: content type, caching, location of a new resource, rate-limit info.

### In Spring
- \`@RequestBody\` maps the body, \`@RequestHeader\` a header, \`@PathVariable\` and \`@RequestParam\` the target.
- \`ResponseEntity\` controls status, headers and body.`,
    pitfalls: [
      'Forgetting Content-Type on requests with a body.',
      'Returning 200 with an error message in the body.',
      'Putting sensitive data in the URL, where it ends up in logs.',
    ],
    followUps: [
      ['What does “stateless” mean for scaling?', 'Any instance can handle any request because nothing about the client is kept in server memory, so you can add instances behind a load balancer freely.'],
      ['What is the Host header for?', 'One IP can serve many domains; Host (and SNI in TLS) tells the server which site the request is for.'],
    ],
    why: 'A warm-up question that reveals whether you understand the protocol your APIs are built on.',
  },
  {
    id: 'rest-2',
    title: 'GET vs POST',
    difficulty: 'Core',
    tags: ['HTTP', 'REST', 'Idempotency'],
    scenario:
      'A search endpoint takes 15 filter parameters. Someone proposes switching it from GET to POST “because the URL is getting long”.',
    question: 'What are the real differences between GET and POST, and is switching here a good idea?',
    points: [
      'GET reads: it must be safe (no side effects) and idempotent, can be cached, bookmarked and retried freely.',
      'POST creates or triggers actions: not safe, not idempotent, not cached by default, so it can’t be retried blindly.',
      'GET parameters go in the URL (logged, length limits of a few KB in practice); POST data goes in the body.',
      'For complex searches, POST to a search endpoint is a pragmatic, common choice; you lose caching and bookmarking, so keep GET when the query fits.',
    ],
    answer: `### Semantics
| | GET | POST |
|---|---|---|
| Purpose | Retrieve a resource | Create, or process data |
| Safe | Yes | No |
| Idempotent | Yes | No |
| Cacheable | Yes | Only with explicit headers |
| Body | Not meaningful | Yes |
| Retry by proxies and clients | Yes | No |

### The long-URL case
- Browsers and servers handle URLs of several kilobytes, but some proxies and gateways limit them (often around 8 KB).
- Options: keep GET with compact parameters; or \`POST /orders/search\` with a JSON body, clearly documented as a safe operation.
- POST search loses HTTP caching and shareable links, but it's widely used (Elasticsearch, many APIs).

### Myths
- "POST is more secure": no. Both are plain text without TLS, and both are protected with TLS. GET parameters do end up in logs and browser history, so never put secrets there.`,
    pitfalls: [
      'Side effects in GET handlers (crawlers and prefetchers will trigger them).',
      'Believing POST is more secure than GET.',
      'Sending a body with GET: many servers and proxies drop it.',
    ],
    followUps: [
      ['Why must GET not change state?', 'Browsers, crawlers, caches and prefetchers call GET freely and may repeat it; side effects would be triggered by accident.'],
      ['Can a GET request have a body?', 'The spec gives it no meaning, many proxies drop it, and Spring doesn’t expect it. Use query parameters or POST.'],
    ],
    why: 'The most basic HTTP question; precise answers about safety, idempotency and caching show real understanding.',
  },
  {
    id: 'rest-3',
    title: 'PUT vs PATCH vs POST',
    difficulty: 'Core',
    tags: ['HTTP', 'REST', 'API design'],
    scenario:
      'A profile API has a single endpoint, PUT /users/7, and the mobile team complains they must send the whole user just to change the phone number. Fields they leave out get wiped.',
    question: 'When do you use PUT, PATCH and POST, and how would you fix this API?',
    points: [
      'POST creates a resource in a collection (server picks the id) or triggers an action; not idempotent.',
      'PUT replaces the whole resource at a known URL: missing fields mean “set to empty”. Idempotent.',
      'PATCH updates part of a resource: only the fields sent change. Not guaranteed idempotent.',
      'Fix: add PATCH /users/7 with JSON Merge Patch (send only changed fields) or JSON Patch (a list of operations).',
    ],
    answer: `### Semantics
- **POST /users** → 201 Created with \`Location: /users/7\`. Repeating creates another user.
- **PUT /users/7** → full replacement. Sending the same body twice leaves the same state, so it's idempotent. Can create if the client chooses the id.
- **PATCH /users/7** → partial update.

### Patch formats
- **JSON Merge Patch** (\`application/merge-patch+json\`): send \`{"phone": "+44..."}\`; \`null\` means remove the field. Simple, but can't express "set to null" separately from "delete", or array edits.
- **JSON Patch** (\`application/json-patch+json\`): \`[{"op":"replace","path":"/phone","value":"+44..."}]\`. Precise, more verbose.

### Spring sketch
Use a DTO where every field is optional and apply only the ones present, or apply a merge patch to the current state and validate the result.`,
    code: `@PatchMapping(path = "/users/{id}", consumes = "application/merge-patch+json")
public UserDto patch(@PathVariable long id, @RequestBody Map<String, Object> changes) {
    User user = users.findById(id).orElseThrow(NotFound::new);
    if (changes.containsKey("phone")) user.setPhone((String) changes.get("phone"));
    if (changes.containsKey("displayName")) user.setDisplayName((String) changes.get("displayName"));
    validator.validate(user);          // validate the result, not the patch
    return UserDto.from(users.save(user));
}`,
    pitfalls: [
      'Using PUT for partial updates and silently wiping fields.',
      'Treating missing and null as the same thing in a patch.',
      'Validating the patch document instead of the resulting resource.',
    ],
    followUps: [
      ['Why isn’t PATCH idempotent?', 'Some patches are relative, like “add an item to the list” or “increment by 1”; applying them twice changes the result.'],
      ['How do you stop two PATCHes from overwriting each other?', 'Optimistic concurrency: send an ETag or version with If-Match and reject stale updates with 412 Precondition Failed.'],
    ],
    why: 'A favourite REST question; it checks idempotency and partial-update semantics, not just definitions.',
  },
  {
    id: 'rest-4',
    title: 'Picking the Right 4xx: 400, 401, 403, 404, 409, 422',
    difficulty: 'Core',
    tags: ['HTTP', 'Status codes', 'REST'],
    scenario:
      'An API returns 400 for everything that goes wrong on the client side: a bad token, a missing order, a duplicate email and an invalid date format. Client developers can’t tell what to do.',
    question: 'Which client error status should each case return, and why does it matter?',
    points: [
      '400 Bad Request: the request is malformed (unparseable JSON, wrong types). 422 is often used when it parses but fails validation.',
      '401 Unauthorized means not authenticated (no or invalid credentials); 403 Forbidden means authenticated but not allowed.',
      '404 Not Found: the resource doesn’t exist, also used to avoid revealing resources a caller can’t see. 409 Conflict: the request clashes with current state (duplicate, version conflict).',
      'Distinct codes let clients react correctly: refresh the token on 401, show a form error on 422, don’t retry 4xx except 408 and 429.',
    ],
    answer: `### The common ones
| Code | Meaning | Example |
|---|---|---|
| **400** | Malformed request | Broken JSON, wrong types |
| **401** | Not authenticated | Missing or expired token (send \`WWW-Authenticate\`) |
| **403** | Authenticated but forbidden | User lacks the role |
| **404** | Not found (or hidden) | Order 981 doesn't exist, or isn't yours |
| **405** | Method not allowed | DELETE on a read-only resource |
| **409** | Conflict with current state | Email already registered, version conflict |
| **412** | Precondition failed | If-Match ETag no longer matches |
| **415** | Unsupported media type | Sent XML to a JSON-only endpoint |
| **422** | Valid syntax, invalid content | Date in the past, quantity 0 |
| **429** | Too many requests | Rate limit hit (send \`Retry-After\`) |

### Why it matters
- Clients and gateways make decisions from the code: retry, re-authenticate, show validation errors, back off.
- Monitoring separates client mistakes (4xx) from your failures (5xx).
- Pair the code with a consistent error body (problem details) that names the field and reason.`,
    pitfalls: [
      'Returning 200 with {"error": …} in the body.',
      'Mixing up 401 and 403.',
      'Returning 500 for validation errors because an exception escaped.',
    ],
    followUps: [
      ['403 or 404 when a user asks for someone else’s order?', 'Often 404, so you don’t reveal that the order exists; 403 is fine when existence isn’t sensitive.'],
      ['Should clients retry 4xx errors?', 'Generally no, the same request will fail again. Exceptions are 408 (timeout) and 429 (after waiting), and 409 may succeed after refetching state.'],
    ],
    why: 'Status codes are the contract between services; precise choices signal API design maturity.',
  },
  {
    id: 'rest-5',
    title: '500 vs 502 vs 503 vs 504',
    difficulty: 'Core',
    tags: ['HTTP', 'Status codes', 'API gateway'],
    scenario:
      'During an incident, the dashboard shows a mix of 500, 502, 503 and 504 responses at the gateway. Your lead asks which service is failing and how.',
    question: 'What does each 5xx code tell you, and which component usually generates it?',
    points: [
      '500 Internal Server Error: the application itself failed (unhandled exception, bug). Generated by your service.',
      '502 Bad Gateway: a proxy got an invalid response or the connection was closed or refused by the upstream (crashed pod, keep-alive race).',
      '503 Service Unavailable: the server can’t handle it right now (overloaded, maintenance, no healthy instances), ideally with Retry-After.',
      '504 Gateway Timeout: the proxy didn’t get an answer from the upstream in time; the upstream may still be working.',
    ],
    answer: `### Who says what
| Code | Typical source | Usual causes |
|---|---|---|
| **500** | Your application | Unhandled exception, NPE, bug |
| **502** | Gateway / load balancer | Upstream crashed, refused or reset the connection; invalid response; idle keep-alive race |
| **503** | App or gateway | Overload or load shedding, maintenance, no ready endpoints, circuit open |
| **504** | Gateway / load balancer | Upstream slower than the proxy's timeout |

### Using this in triage
- Lots of **500** → read the service's logs and exceptions.
- **502** spikes during deploys → graceful shutdown or readiness problems; random 502s → keep-alive timeout mismatch.
- **503** → capacity, circuit breakers, or all pods unready.
- **504** → slow upstream; check its latency and the timeouts at each hop.

### For your own APIs
- Return 503 with \`Retry-After\` when deliberately shedding load.
- Don't return 500 for client mistakes: map validation and not-found exceptions to 4xx.`,
    pitfalls: [
      'Treating all 5xx as “the app is broken”.',
      'Retrying 500s from non-idempotent requests.',
      'Letting validation exceptions turn into 500s.',
    ],
    followUps: [
      ['Which 5xx are safe to retry?', '502, 503 and 504 for idempotent requests, with backoff; 500 only if the operation is idempotent and the error might be transient.'],
      ['Why might a 504 still have changed data?', 'The gateway gave up waiting, but the upstream kept running and may have finished the work, so retries need idempotency.'],
    ],
    why: 'Knowing which hop produced an error is the first step of every incident triage.',
  },
  {
    id: 'rest-6',
    title: 'Headers Every Backend Developer Should Know',
    difficulty: 'Core',
    tags: ['HTTP', 'Headers', 'Caching'],
    scenario:
      'In a code review you see a controller that sets no headers at all and returns JSON with text/plain, and a client that sends no Accept header. The reviewer asks which headers matter.',
    question: 'Which HTTP headers should a backend developer know, and what does each do?',
    points: [
      'Content: Content-Type (what the body is), Accept (what the client wants back), Content-Length or Transfer-Encoding, Content-Encoding (gzip).',
      'Auth and identity: Authorization (Bearer tokens), Cookie and Set-Cookie, plus a correlation or trace header (traceparent).',
      'Caching and concurrency: Cache-Control, ETag with If-None-Match (cache validation) and If-Match (safe updates), Last-Modified.',
      'Others: Location (new resource or redirect), Retry-After (429/503), CORS headers (Access-Control-Allow-Origin), and X-Forwarded-For or Forwarded behind proxies.',
    ],
    answer: `### Content
- \`Content-Type: application/json\` describes the body you send; \`Accept\` says what you want back.
- \`Content-Encoding: gzip\` (with \`Accept-Encoding\` from the client) compresses the body.

### Auth and tracing
- \`Authorization: Bearer <token>\`; \`Set-Cookie\` with \`HttpOnly; Secure; SameSite\`.
- \`traceparent\` (W3C) or \`X-Correlation-Id\` ties logs together across services.

### Caching and concurrency
- \`Cache-Control: no-store\` for private data; \`max-age=60\` for cacheable responses.
- \`ETag\` + \`If-None-Match\` → 304 Not Modified saves bandwidth; \`If-Match\` prevents lost updates.

### Navigation and limits
- \`Location\` with 201 Created or redirects.
- \`Retry-After\` with 429 or 503.

### Behind proxies
- \`X-Forwarded-For\`, \`X-Forwarded-Proto\` (or \`Forwarded\`) carry the original client IP and scheme; Spring needs \`server.forward-headers-strategy\` to trust them, otherwise redirects and generated links use the wrong scheme.`,
    pitfalls: [
      'Trusting X-Forwarded-For from anyone (it can be spoofed unless set by your own proxy).',
      'Caching personalised responses because Cache-Control was missing.',
      'Wrong Content-Type, so clients mis-parse responses.',
    ],
    followUps: [
      ['Why do redirects go to http instead of https behind a load balancer?', 'TLS ends at the load balancer, so the app sees plain HTTP unless it trusts X-Forwarded-Proto (Spring: server.forward-headers-strategy=framework or native).'],
      ['What does SameSite on a cookie do?', 'Controls whether the browser sends the cookie on cross-site requests; Lax or Strict blocks most CSRF.'],
    ],
    why: 'Headers drive caching, auth, tracing and proxies; fluency with them prevents many subtle production bugs.',
  },
  {
    id: 'rest-7',
    title: 'Designing Resource URLs: Nouns, Nesting and Query Parameters',
    difficulty: 'Core',
    tags: ['REST', 'API design', 'URLs'],
    scenario:
      'You are designing the API for orders and their line items. Proposals include /getOrdersForCustomer?id=5, /customers/5/orders, /orders?customerId=5 and /orders/981/items/3.',
    question: 'How do you design clean resource URLs, and when do you nest versus use query parameters?',
    points: [
      'URLs name resources with plural nouns (/orders, /orders/981); the HTTP method is the verb. No /getOrders or /createOrder.',
      'Nest only for real containment and keep it shallow: /orders/981/items is fine, deeper chains are not.',
      'Use query parameters for filtering, sorting, searching and paging: /orders?customerId=5&status=OPEN&sort=-createdAt&page=2.',
      'Be consistent: lowercase with hyphens, stable ids, and actions that don’t fit as sub-resources (POST /orders/981/cancellation).',
    ],
    answer: `### Principles
- **Collections and items**: \`/orders\`, \`/orders/{id}\`.
- **Sub-resources** for things that only exist inside a parent: \`/orders/{id}/items\`.
- **Filtering via query**: \`/orders?customerId=5\` works across customers and combines with other filters; \`/customers/5/orders\` is a nice shortcut when the relationship is primary.
- **Shallow nesting**: at most one or two levels. \`/customers/5/orders/981/items/3/discounts\` couples clients to the hierarchy.

### Actions
- Prefer state changes: \`PATCH /orders/981 {"status":"CANCELLED"}\`.
- Or a sub-resource noun for an action with its own data: \`POST /orders/981/cancellation\`, \`POST /payments/77/refunds\`.

### Conventions
- Plural nouns, lowercase, hyphens (\`/shipping-addresses\`).
- No file extensions; use \`Accept\` for formats.
- Ids that won't change (avoid exposing database auto-increment ids if enumeration is a concern).
- Version at the path or header, consistently (\`/v1/orders\`).`,
    pitfalls: [
      'Verbs in URLs (/createOrder).',
      'Deep nesting that mirrors the database schema.',
      'Mixing singular and plural, or camelCase and kebab-case, across endpoints.',
    ],
    followUps: [
      ['How do you represent search with many optional filters?', 'Query parameters on the collection; for very complex queries, POST /orders/search with a JSON body.'],
      ['Should you expose database ids?', 'Sequential ids leak volume and invite enumeration; many APIs use UUIDs or opaque public ids, but always enforce authorization regardless.'],
    ],
    why: 'API design basics come up in almost every backend interview, often as a quick design exercise.',
  },
];
