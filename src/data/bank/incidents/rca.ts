import type { Authored } from '../author';

/** Incident response and root cause analysis. */
export const RCA_INCIDENTS: Authored[] = [
  {
    id: 'inc-34',
    title: 'The First Five Minutes of an Incident',
    difficulty: 'Core',
    tags: ['RCA', 'Incident response', 'On-call'],
    scenario:
      'You’re on call. At 03:10 an alert fires: checkout error rate 12%. Slack is quiet, nobody else is awake, and you have dashboards, logs and kubectl access.',
    question: 'Walk through your first five minutes. What do you look at, and what do you do?',
    points: [
      'Acknowledge and assess impact: how many users, which endpoints, since when. Decide the severity and whether to wake others.',
      'Ask “what changed?”: recent deploys, config changes, feature flags, traffic spikes, dependency status pages.',
      'Mitigate before you diagnose: roll back, flip a flag, scale, fail over or shed load to stop customer impact.',
      'Communicate and record: open an incident channel, post a short status, note timestamps for the RCA.',
    ],
    answer: `### Minute 0–1: acknowledge and size it
- Ack the page so others know someone has it.
- Impact: error rate, latency, which endpoints, which regions or customers, started when.
- Severity decides who else to wake (incident commander, database on-call, support).

### Minute 1–3: what changed?
- Deploys and config changes in the last hours (CD history, \`kubectl rollout history\`).
- Feature flag changes, traffic patterns, scheduled jobs.
- Dependencies: database, cache, payment provider status pages, cloud status.
- Golden signals per layer: gateway (5xx, latency), service (errors, saturation), database (CPU, connections).

### Minute 3–5: mitigate
- Recent deploy → roll back. Bad flag → turn it off. One bad pod or zone → take it out of rotation. Overload → scale or shed load.
- Restoring service beats understanding it; save evidence (logs, a thread dump) if it costs seconds.

### Throughout: communicate
- Incident channel, a status update every 15–30 minutes, a timeline of what you saw and did. It all feeds the RCA.`,
    pitfalls: [
      'Diving into code before checking what changed.',
      'Trying to be a hero alone during a major incident instead of escalating.',
      'Fixing things without writing down what was done and when.',
    ],
    followUps: [
      ['What are the golden signals?', 'Latency, traffic, errors and saturation: the four things to check for any service.'],
      ['When do you escalate?', 'When impact is high, when you’re not making progress within your time box, or when the fix needs another team’s system or permissions.'],
    ],
    why: 'Senior candidates are expected to have on-call instincts: impact first, change correlation, mitigation before diagnosis, clear communication.',
  },
  {
    id: 'inc-35',
    title: 'Running a 5 Whys on a Real Outage',
    difficulty: 'Core',
    tags: ['RCA', 'Postmortem', '5 Whys'],
    scenario:
      'Orders failed for 40 minutes. The quick explanation in the incident channel was “the database ran out of disk space”. Your manager asks you to write the RCA and run a 5 Whys.',
    question: 'Walk through the 5 Whys for this outage and say what makes a good RCA document.',
    points: [
      'Keep asking why until you reach something you can fix in the system, not a person: disk full → WAL piled up → replication slot of a decommissioned replica kept WAL → nobody removed the slot → no alert on disk or slot lag.',
      'Root causes are usually several contributing factors: a technical trigger, missing detection, and a process gap.',
      'A good RCA has impact, a timeline, the root cause and contributing factors, what went well and badly, and action items with owners and dates.',
      'Keep it blameless: focus on systems and safeguards, so people share what really happened.',
    ],
    answer: `### Worked example
1. **Why did orders fail?** The database stopped accepting writes.
2. **Why?** The disk was full.
3. **Why was it full?** Write-ahead log files had piled up for weeks.
4. **Why?** A replication slot for a replica decommissioned last month was still holding WAL.
5. **Why wasn't it removed or noticed?** The decommission runbook had no step for slots, and there was no alert on disk usage or slot lag.

Root cause and contributing factors: an orphaned replication slot (trigger), missing alerts (detection), an incomplete runbook (process).

### RCA document structure
- **Summary and impact**: duration, users and orders affected, money if known.
- **Timeline**: detection, escalation, mitigation, resolution, in UTC.
- **Root cause and contributing factors.**
- **What went well, what didn't**: detection time, tools, communication.
- **Action items**: specific, owned, dated, tracked (alert on disk at 80% and on slot lag; update the runbook; audit other databases).

### Tips
- "Human error" is never a root cause; ask why the system allowed it.
- One why can branch: follow each branch that leads to a useful fix.`,
    pitfalls: [
      'Stopping at the first technical cause (“disk full”).',
      'Action items like “be more careful” with no owner or date.',
      'Blame, which makes people hide details next time.',
    ],
    followUps: [
      ['What are the limits of 5 Whys?', 'It suggests a single chain, while real incidents have several contributing causes; use it as a prompt and capture each branch.'],
      ['How do you make sure action items actually happen?', 'Track them in the normal backlog with owners and dates, and review completion in a regular operations meeting.'],
    ],
    why: 'Every senior role expects you to lead or write RCAs; this checks you dig past the trigger to detection and process gaps.',
  },
  {
    id: 'inc-36',
    title: 'Tracing One Failed Request Across Gateway, Services and DB',
    difficulty: 'Solid',
    tags: ['RCA', 'Observability', 'Distributed tracing', 'API gateway'],
    scenario:
      'A customer sends a screenshot of an error at 14:32 with a reference code. The request went through the API gateway, the order service, the inventory service and the database. Each component has its own logs.',
    question: 'How do you find exactly what happened to that one request, and what needs to be in place to make it easy?',
    points: [
      'One id must follow the request everywhere: the gateway creates a trace id (W3C traceparent) or correlation id, every service propagates it, and logs include it.',
      'With that id you search logs across all services and open the trace to see each hop’s timing and which one failed.',
      'In Spring Boot 3, Micrometer Tracing propagates context automatically through HTTP clients and puts traceId and spanId into the MDC for log lines.',
      'Return the id to the client (in an error body or response header), so support can hand it straight to engineering.',
    ],
    answer: `### What makes it easy
- **Trace context**: the gateway starts or continues a trace (\`traceparent\` header); each service creates spans and passes the header on, including to Kafka message headers.
- **Logs with ids**: Spring Boot 3 + Micrometer Tracing put \`traceId\`/\`spanId\` in the MDC; log in JSON so they're searchable fields.
- **Central storage**: logs in one place (ELK, Loki, Cloud Logging); traces in Tempo, Jaeger or Zipkin; metrics linked to traces with exemplars.
- **Id given to the user**: the error response includes the trace or reference id.

### Investigation flow
1. Look up the reference id → trace id.
2. Open the trace: gateway 30 s → order service 30 s → inventory **timeout after 29 s** → a DB span waiting 28 s on a lock.
3. Jump from the span to that service's logs for the same trace id: "lock wait timeout on stock row 4711".
4. Widen out: how many requests hit the same path? Dashboards filtered by that endpoint.

### Pitfalls to fix in the RCA
- Thread pools and async code (\`@Async\`, CompletableFuture) losing the MDC: use context propagation (Micrometer \`ContextSnapshot\`, task decorators).
- Sampling too aggressively: keep 100% of error traces (tail sampling).`,
    pitfalls: [
      'Each service generating its own request id, so nothing links up.',
      'Losing context in async code and message consumers.',
      'Free-text logs that can’t be filtered by trace id.',
    ],
    followUps: [
      ['Logs, metrics and traces: when do you use each?', 'Metrics tell you something is wrong and how much; traces show where in the call chain; logs explain why at a specific point.'],
      ['What is tail-based sampling?', 'Deciding whether to keep a trace after it finishes, so slow and failed traces are always kept while most normal ones are dropped.'],
    ],
    why: 'Debugging across microservices is daily senior work; correlation and trace propagation are the foundation of any RCA.',
  },
  {
    id: 'inc-37',
    title: 'Tell Me About a Production Incident You Handled',
    difficulty: 'Solid',
    tags: ['RCA', 'Behavioural', 'Incident response'],
    scenario:
      'The interviewer leans back: “Tell me about the worst production incident you’ve been involved in. What happened, what did you do, and what changed afterwards?”',
    question: 'How do you structure a strong answer to this question?',
    points: [
      'Use STAR, weighted towards action and result: a sentence of context, then your specific actions, then measurable outcomes.',
      'Show the technical path: symptoms, how you narrowed it down, the evidence that proved the root cause, and how you mitigated first.',
      'Own your part, credit the team, and stay blameless about others.',
      'End with lasting change: the alerts, tests, runbooks or design changes that stopped it recurring, ideally with numbers.',
    ],
    answer: `### Structure (about 2–3 minutes)
1. **Situation**: system, scale, impact. "Checkout for 2M users; 6% of payments failing during a sale."
2. **Task**: your role. "I was on call and became incident lead."
3. **Action**, in order:
   - Mitigation: "Errors started with the 14:05 deploy, so I rolled back at 14:12; errors dropped to baseline."
   - Diagnosis: "Hikari metrics showed pool exhaustion; a thread dump showed a remote fraud call inside @Transactional."
   - Fix: "Moved the call outside the transaction, added timeouts and a circuit breaker."
4. **Result**: "Impact limited to 7 minutes; RCA led to pool-wait alerts and a load-test step; no repeat in a year."

### What interviewers listen for
- **Mitigate before diagnose.**
- **Evidence over guesses**: metrics, dumps, logs, traces.
- **Communication**: status updates, coordinating with others.
- **Ownership and humility**, including what you'd do differently.
- **Systemic follow-up** rather than "we were more careful".

### Prepare
- Have two stories ready: one technical deep dive and one where coordination or communication mattered.
- Know the numbers: duration, impact, error rates, time to detect and mitigate.`,
    pitfalls: [
      'A story with no personal actions: “we” did everything.',
      'Blaming another team or a colleague.',
      'No measurable result and no follow-up changes.',
    ],
    followUps: [
      ['What would you do differently?', 'Have a real answer: detect sooner (an alert you added later), roll back earlier, or communicate with support sooner.'],
      ['What if you’ve never handled a major incident?', 'Use a smaller one (a failed batch job, a bug you traced in staging) and show the same method: evidence, mitigation, root cause, prevention.'],
    ],
    why: 'Asked in almost every senior interview; it tests technical depth and ownership in one answer.',
  },
  {
    id: 'inc-38',
    title: 'Only 1 in 20 Requests Fails',
    difficulty: 'Hard',
    tags: ['RCA', 'Kubernetes pods', 'Intermittent failures', 'API gateway'],
    scenario:
      'About 5% of requests to a service fail with 500s or time out, with no pattern by endpoint or customer. The service runs 20 pods. Overall dashboards show modest error rates and nothing obvious in averages.',
    question: 'How do you track down an intermittent failure like this?',
    points: [
      '5% with 20 pods smells like one bad instance: break errors down by pod, node and zone instead of looking at averages.',
      'Typical causes: one pod with a stale config or cache, a bad node (disk, network, noisy neighbour), a pod pinned to a broken database replica, or stale DNS pointing at a dead IP.',
      'Mitigate by taking the bad pod or node out (delete the pod, cordon and drain the node), then investigate it with logs, metrics and a dump.',
      'Prevent: per-instance dashboards and alerts, outlier detection at the load balancer or service mesh, and readiness checks that catch a broken instance.',
    ],
    answer: `### Break the average apart
- Errors by **pod**: often one pod has a 100% error rate while the rest have 0%; 1 of 20 ≈ 5%.
- Also by node, zone, version (is a canary running?), upstream replica, client type.
- Use the trace id on failed requests to see which instance served them.

### Typical root causes
- **One sick pod**: failed to load config or a cache at startup but still reports ready; a corrupted local state; a thread pool stuck.
- **Bad node**: full disk, network packet loss, kernel issue, noisy neighbour.
- **Sticky connection to a bad backend**: pod's connection pool connected to a database replica that is lagging or broken.
- **Stale DNS**: a JVM caching a DNS answer for an IP that no longer exists (\`networkaddress.cache.ttl\`).

### Mitigate, then investigate
- Delete the bad pod (Kubernetes replaces it) or cordon and drain the node, but first capture logs, a thread dump and metrics from it.

### Prevent
- Dashboards and alerts per instance and per zone, not just service-wide averages.
- Outlier detection (Envoy, Istio, service mesh): automatically eject instances with high error rates.
- Readiness probes that reflect the pod's ability to serve (config loaded, critical caches warm).`,
    pitfalls: [
      'Looking only at aggregate dashboards.',
      'Restarting all pods, which destroys the evidence and may hide the cause.',
      'Readiness probes that always return UP once the JVM is running.',
    ],
    followUps: [
      ['Why can DNS caching in Java cause this?', 'If the JVM caches a resolved address for too long (or forever with a security manager), it keeps calling an IP that was replaced, so only pods with the stale entry fail.'],
      ['What is outlier detection?', 'A load balancer or mesh feature that temporarily removes instances returning too many errors from the pool.'],
    ],
    why: 'Intermittent failures test structured debugging: segmenting the data instead of trusting averages.',
  },
];
