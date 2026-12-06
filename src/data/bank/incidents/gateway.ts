import type { Authored } from '../author';

/** Production incidents: the API gateway and edge. */
export const GATEWAY_INCIDENTS: Authored[] = [
  {
    id: 'inc-28',
    title: '504 Gateway Timeout on One Endpoint',
    difficulty: 'Solid',
    tags: ['API gateway', 'Timeouts', 'Async APIs'],
    scenario:
      'Customers exporting large reports get “504 Gateway Timeout” after exactly 30 seconds. The export service logs show the requests completing successfully after 45–60 seconds. Other endpoints are fine.',
    question: 'What is happening, and what are the right fixes, short term and long term?',
    points: [
      'The gateway’s 30 s upstream timeout is shorter than the export time, so it gives up and returns 504 while the service keeps working (and wastes the result).',
      'Exactly 30 s every time points at a configured timeout, not a random failure. Check timeouts at each hop: CDN, load balancer, gateway, service.',
      'Long term: make long work asynchronous (202 Accepted with a job id to poll, or a webhook or email when ready) instead of stretching timeouts.',
      'Short term: speed up the query or raise that one route’s timeout, keeping the chain consistent (client > gateway > service).',
    ],
    answer: `### Reading the signal
- A 504 is the gateway saying "the upstream didn't answer in time". The service didn't fail; it was just slower than the gateway's patience.
- A fixed 30 s cutoff points at configuration. Every hop has its own timeout: CDN, cloud load balancer (often 60 s idle), gateway route, service and database statement timeouts.

### Short term
- Raise the timeout for **that route only** and document why.
- Keep the order consistent: client timeout > gateway timeout > service deadline, so the innermost layer gives up first and returns a clear error.
- Make the service stop work when the caller has gone (cancel the query), so retries don't stack up.

### Long term: asynchronous pattern
1. \`POST /exports\` → **202 Accepted** with \`Location: /exports/123\`.
2. A worker (or a queue consumer) builds the file.
3. The client polls \`GET /exports/123\` (status: pending → ready, with a download link), or gets notified.

Long synchronous requests also tie up threads and connections and break whenever any hop restarts.`,
    pitfalls: [
      'Raising every timeout to 5 minutes globally.',
      'Not cancelling work after the caller times out, so retries pile more load on.',
      'Confusing 502 (bad or no response) with 504 (no response in time).',
    ],
    followUps: [
      ['What is the difference between 502, 503 and 504?', '502: the upstream returned something invalid or closed the connection. 503: the service is unavailable or overloaded, often by choice. 504: the upstream didn’t answer within the timeout.'],
      ['How would you tell the client when the export is ready?', 'Polling with a status endpoint is simplest; webhooks, server-sent events or an email with a link avoid polling.'],
    ],
    why: 'Timeouts across layers cause many real incidents; this tests status-code literacy and the async 202 pattern.',
  },
  {
    id: 'inc-29',
    title: 'Random 502s From Idle Keep-Alive Connections',
    difficulty: 'Hard',
    tags: ['API gateway', 'Keep-alive', 'Load balancer', 'RCA'],
    scenario:
      'A small but steady stream of 502 errors appears at the gateway: about 0.1% of requests, mostly right after quiet periods. The upstream service logs show no errors for these requests at all; they never reached the application.',
    question: 'What could cause errors that never reach the app, and how do you confirm and fix it?',
    points: [
      'Classic cause: an idle-timeout mismatch. The backend (Tomcat keepAliveTimeout, default about 60 s or less) closes idle connections before the gateway does, and the gateway reuses a connection the backend just closed.',
      'Evidence: gateway logs show “upstream prematurely closed connection” or connection reset on reused connections, clustered after idle periods.',
      'Fix: the upstream idle timeout must be longer than the gateway or load balancer’s idle timeout, or the gateway must expire pooled connections sooner.',
      'Allow the gateway to retry idempotent requests once on connection errors, and check the same rule at every hop (LB → gateway → service).',
    ],
    answer: `### The race
- Gateways keep a pool of keep-alive connections to each upstream to avoid new TCP and TLS handshakes.
- If the **backend closes idle connections sooner** than the gateway expires them, there's a window where the gateway sends a request on a connection the backend just closed → reset → 502.
- It's rare (only reused, idle connections) and the app never logs anything, so it's easy to miss.

### Confirming
- Gateway error logs: "upstream prematurely closed", "connection reset by peer", "no live upstreams".
- Errors cluster after low-traffic periods and on long-lived connections.
- Compare the settings: e.g. AWS ALB idle timeout 60 s vs Tomcat \`server.tomcat.keep-alive-timeout\` (defaults to the connection timeout) vs Node's 5 s default.

### Fix
- Rule: **the server's idle timeout must be longer than the client's** at every hop. Raise the backend keep-alive timeout above the gateway's (e.g. 75 s against 60 s), or lower the gateway's upstream idle timeout.
- Retry idempotent requests once on connection-level failures.
- Watch for the same issue in your own HTTP clients' pools (Apache HttpClient: evict idle connections, validate after inactivity).`,
    pitfalls: [
      'Looking only in application logs for errors that happen before the app.',
      'Retrying POSTs automatically to hide the errors.',
      'Fixing one hop and not the others.',
    ],
    followUps: [
      ['Why keep connections alive at all?', 'New connections cost a TCP handshake plus a TLS handshake, adding latency and CPU on both sides; pools reuse them.'],
      ['How does this show up in Java HTTP clients?', 'As NoHttpResponseException or connection reset when reusing a stale pooled connection; fix with idle eviction and validate-after-inactivity settings.'],
    ],
    why: 'A notoriously sneaky production issue; knowing it signals hands-on experience with load balancers and connection pools.',
  },
  {
    id: 'inc-30',
    title: '429s for Real Customers After a Campaign',
    difficulty: 'Solid',
    tags: ['API gateway', 'Rate limiting', 'RCA'],
    scenario:
      'A marketing campaign drives traffic from a large corporate customer. Their employees start getting “429 Too Many Requests”, while overall traffic is well within capacity. The gateway rate limit is 100 requests per minute per client IP.',
    question: 'Why are legitimate users being throttled, and how should rate limits be designed?',
    points: [
      'Thousands of employees share one public IP behind a corporate NAT or proxy, so the per-IP limit treats them as one heavy client.',
      'Rate-limit by the right identity: API key, user or tenant when authenticated; per IP only as a coarse abuse guard for anonymous traffic.',
      'Use token buckets that allow bursts, return Retry-After with 429, and expose limits in headers so clients can back off.',
      'Mitigate now: raise or exempt the limit for that customer’s key or IP range, and alert on 429 rate by client so the next one is spotted early.',
    ],
    answer: `### Root cause
- Per-IP limits assume one IP is one client. Corporate NAT, mobile carrier NAT (CGNAT) and proxies put thousands of users behind one address.
- The limit protected capacity that wasn't under pressure, and blocked paying customers.

### Designing limits
- **Key**: authenticated → per API key, user or tenant; anonymous → per IP as a coarse guard, plus bot detection.
- **Algorithm**: token bucket (steady rate plus burst capacity) instead of fixed windows that reset abruptly.
- **Tiers**: different limits for plans or partners; generous limits for known enterprise customers.
- **Purpose**: separate abuse protection (per identity) from overload protection (global concurrency or load shedding).

### Client experience
- 429 with \`Retry-After\`; rate-limit headers (\`RateLimit-Limit\`, \`RateLimit-Remaining\`, \`RateLimit-Reset\`).
- Document limits; clients retry with exponential backoff and jitter.

### Operations
- Dashboards and alerts on 429s by client and route; a quick override path for incidents.
- Distributed counters (Redis) if the gateway runs as many instances, or limits per instance × instance count.`,
    pitfalls: [
      'Per-IP limits as the only strategy for authenticated APIs.',
      'Returning 429 without Retry-After, so clients retry immediately.',
      'Per-instance limits that silently multiply as the gateway scales.',
    ],
    followUps: [
      ['Token bucket vs fixed window?', 'A fixed window allows double the limit at window boundaries and resets abruptly; a token bucket refills smoothly and allows controlled bursts.'],
      ['Where should rate limiting live?', 'Coarse limits at the edge (gateway, WAF); business limits per tenant or plan can live in the gateway with identity, or in the service.'],
    ],
    why: 'Rate limiting is a standard gateway responsibility; this checks you choose the right key and think about client behaviour.',
  },
  {
    id: 'inc-31',
    title: 'A Two-Minute Blip Became a 40-Minute Outage',
    difficulty: 'Hard',
    tags: ['API gateway', 'Retries', 'Cascading failure', 'RCA'],
    scenario:
      'The database failed over, causing two minutes of errors. But the outage lasted 40 minutes. The mobile app retries 3 times, the gateway retries twice, and each service retries 3 times on calls to the next service, all immediately and without backoff.',
    question: 'Why did the system not recover when the database came back, and how do you stop retry storms?',
    points: [
      'Retries multiply at each layer: 3 × 2 × 3 × 3 means one user request can become dozens of backend calls during failures.',
      'When the database returned, it faced many times normal load from queued retries and new traffic, failed again, and the loop continued.',
      'Fix: retry at one layer only (usually closest to the failure), with exponential backoff and jitter, and a retry budget (retries ≤ about 10% of requests).',
      'Add circuit breakers, fail fast when overloaded, and respect Retry-After; test failure recovery, not only failure.',
    ],
    answer: `### The amplification
- Mobile (3) × gateway (2) × service A → B (3) × B → DB (3): one click can become tens of calls when everything fails.
- Immediate retries arrive in synchronized waves; the recovering database sees a multiple of normal traffic and falls over again (a metastable failure).

### What good looks like
- **One retrying layer** per call path, close to where the failure happens; others pass errors up.
- **Exponential backoff with jitter**: wait 100 ms, 200 ms, 400 ms… randomized so clients spread out.
- **Retry budgets**: allow retries only while they're a small fraction of traffic (gRPC and Envoy support this; Resilience4j can be configured similarly).
- **Circuit breakers**: stop calling a failing dependency and fail fast; probe gently when half-open.
- **Load shedding**: reject excess work early with 503 + Retry-After instead of queueing it.
- **Idempotency**, so the retries you keep are safe.

### Follow-up actions in the RCA
- Inventory retry policies across all layers.
- Chaos test: fail the database over in staging under load and measure recovery time.`,
    pitfalls: [
      'Every layer retrying “to be safe”.',
      'Retries without backoff or jitter.',
      'Only testing the failure itself, never the recovery under load.',
    ],
    followUps: [
      ['What is a metastable failure?', 'A state where the system stays broken after the trigger is gone because of a feedback loop, such as retries or cache misses, until load is shed.'],
      ['Why add jitter to backoff?', 'Without it, all clients retry at the same moments and hit the service in synchronized waves.'],
    ],
    why: 'Retry storms turn small failures into long outages; this tests systems thinking about resilience patterns.',
  },
  {
    id: 'inc-32',
    title: '“Request Header Fields Too Large” After an SSO Change',
    difficulty: 'Solid',
    tags: ['API gateway', 'HTTP headers', 'Spring Boot', 'Authentication'],
    scenario:
      'After switching to a new single sign-on provider, some users get “400 Bad Request” or “431 Request Header Fields Too Large”, mostly employees who belong to many groups. Clearing cookies helps for a while.',
    question: 'What is happening, and how do you fix it properly?',
    points: [
      'Headers have size limits at every hop: the gateway, the load balancer and the app server (Tomcat’s max-http-request-header-size defaults to 8 KB).',
      'The new SSO puts large tokens in cookies or the Authorization header (group claims in a JWT), so users with many groups exceed the limit.',
      'Fix the cause: keep tokens small (fewer claims, opaque tokens or a session id, look groups up server-side) rather than only raising limits.',
      'If you raise limits, raise them consistently at every hop and set an upper bound; also clean up stale cookies on the domain.',
    ],
    answer: `### Root cause
- Every hop limits header size: Nginx \`large_client_header_buffers\`, cloud load balancers, gateways, and Tomcat (\`server.max-http-request-header-size\`, 8 KB by default).
- The new IdP issues JWTs with every group as a claim; some users' tokens are 10 KB, sent in a cookie (sometimes split across several cookies) on every request.
- Clearing cookies helps until the user logs in again.

### Fix
- **Shrink tokens**: only the claims you need; map groups to roles server-side; use opaque tokens or a session id at the edge and keep the large token server-side (the BFF pattern).
- **Cookie hygiene**: remove stale cookies on the parent domain; scope cookies narrowly.
- **Raise limits consistently** if needed (say 16 KB) at the load balancer, gateway and app, so the first hop doesn't reject what the last would accept.

### Finding it fast
- The status (400 or 431) comes from whichever hop rejected it; gateway logs usually say "header too large". Reproduce with a large Cookie header in curl.`,
    pitfalls: [
      'Raising the limit in Tomcat only, while the load balancer still rejects the request.',
      'Putting every group or permission into the JWT.',
      'Huge cookies on the parent domain sent to every subdomain.',
    ],
    followUps: [
      ['Why is a giant JWT a problem beyond headers?', 'It’s sent with every request, so it costs bandwidth and latency, and the claims go stale until the token expires.'],
      ['What does a BFF do here?', 'A backend-for-frontend keeps tokens server-side and gives the browser a small session cookie, attaching the access token when it calls APIs.'],
    ],
    why: 'A real-world edge issue mixing HTTP limits, auth tokens and multi-hop configuration.',
  },
  {
    id: 'inc-33',
    title: 'TLS Certificate Expired at 2 AM',
    difficulty: 'Core',
    tags: ['API gateway', 'TLS', 'Monitoring'],
    scenario:
      'At 02:00 every client starts failing with certificate errors: browsers show “Your connection is not private” and mobile apps can’t connect. The gateway’s TLS certificate expired. Renewal had always been done by hand, once a year.',
    question: 'How do you restore service, and how do you make sure it never happens again?',
    points: [
      'Restore: issue or upload a valid certificate to the gateway or load balancer and reload it; verify with openssl s_client or curl -v.',
      'Check the whole chain: the intermediate certificate must be served too, or some clients still fail.',
      'Prevent: automate renewal (ACME/Let’s Encrypt, cert-manager, cloud-managed certificates) so nobody has to remember.',
      'Monitor expiry for every endpoint (alert at 30, 14 and 7 days), including internal certs and mTLS between services.',
    ],
    answer: `### Restore
- Get a valid certificate (managed provider, internal CA, or an emergency ACME certificate) and install it where TLS terminates: CDN, load balancer or gateway.
- Reload and verify: \`openssl s_client -connect api.example.com:443 -servername api.example.com\` shows dates and chain; \`curl -v\` shows the handshake.
- Serve the **full chain** (leaf + intermediate), or older Android and Java clients may fail even with a valid leaf.

### Why it happened
- A manual yearly task with the knowledge in one person's head.
- No monitoring of expiry dates.

### Prevention
- **Automation**: cert-manager in Kubernetes, AWS ACM or Google-managed certificates, Let's Encrypt with automatic renewal (certificates last 90 days or less, which forces automation).
- **Monitoring**: synthetic checks that alert well before expiry; inventory of all certificates, internal ones included.
- **Clients that pin certificates**: plan rotations carefully, or pin to the CA or public key rather than the leaf.
- RCA action items with owners and dates.`,
    pitfalls: [
      'Installing only the leaf certificate without the intermediate.',
      'Monitoring public certificates but forgetting internal and mTLS ones.',
      'Hard-coded certificate pinning in mobile apps without a rotation plan.',
    ],
    followUps: [
      ['Where is TLS usually terminated?', 'At the CDN or load balancer or gateway; traffic inside may be plain or re-encrypted (mTLS through a service mesh).'],
      ['Why do Java clients sometimes fail when browsers work?', 'Browsers can fetch missing intermediates, while Java needs the full chain from the server and the root in its truststore.'],
    ],
    why: 'A surprisingly common outage at well-known companies; it tests operational maturity: automation, monitoring and RCA follow-through.',
  },
];
