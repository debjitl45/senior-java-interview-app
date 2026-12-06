import type { Authored } from '../author';

/** Production incidents: Kubernetes pods. */
export const POD_INCIDENTS: Authored[] = [
  {
    id: 'inc-13',
    title: 'Reading Pod States: Pending, ImagePullBackOff, CrashLoopBackOff, OOMKilled',
    difficulty: 'Core',
    tags: ['Kubernetes pods', 'kubectl', 'Triage'],
    scenario:
      'After a deploy, kubectl get pods shows a mix: two pods Pending, one ImagePullBackOff, one CrashLoopBackOff with 7 restarts, and one that restarted with reason OOMKilled.',
    question: 'What does each state mean, and what is the first thing you check for each?',
    points: [
      'Pending: the scheduler can’t place the pod (not enough free CPU or memory requests, node selectors, taints, an unbound volume). kubectl describe pod shows why in Events.',
      'ImagePullBackOff: the node can’t pull the image (wrong tag, missing registry credentials, rate limits). Also visible in describe Events.',
      'CrashLoopBackOff: the container keeps starting and exiting. Read kubectl logs --previous and the exit code.',
      'OOMKilled (exit 137): the container went over its memory limit and the kernel killed it. Compare the limit with heap plus non-heap memory.',
    ],
    answer: `### The states
| State | Meaning | First look |
|---|---|---|
| **Pending** | Not scheduled yet | \`kubectl describe pod\` → Events: "Insufficient memory", node selector mismatch, unbound PVC |
| **ContainerCreating** | Scheduled, being set up | Events: volume mounts, missing Secret or ConfigMap |
| **ImagePullBackOff** | Can't pull the image | Events: tag doesn't exist, imagePullSecrets, registry rate limit |
| **CrashLoopBackOff** | Starts, exits, restarts with back-off | \`kubectl logs <pod> --previous\`, exit code |
| **OOMKilled** | Exceeded memory limit | describe → Last State: OOMKilled, exit 137 |
| **Running, not Ready** | Readiness probe failing | describe → probe failures; app logs |

### Exit codes worth knowing
- **0**: exited normally (wrong command, or a job that finished).
- **1**: application error, often an exception at startup.
- **137**: SIGKILL, usually OOM or a liveness kill.
- **143**: SIGTERM, a normal stop.

### Habit
\`kubectl get events --sort-by=.lastTimestamp\` tells the namespace's story in order.`,
    pitfalls: [
      'Reading logs of the fresh container instead of --previous and finding nothing.',
      'Treating OOMKilled like a Java OutOfMemoryError: the JVM never got the chance to throw one.',
      'Deleting pods over and over, hoping the problem goes away.',
    ],
    followUps: [
      ['Why “BackOff” in CrashLoopBackOff?', 'Kubernetes waits longer between restarts each time (10 s, 20 s, 40 s… up to 5 minutes) so a broken container isn’t hammered.'],
      ['A pod is Running but gets no traffic. Why?', 'It isn’t Ready: its readiness probe fails, so the Service has taken it out of its endpoints.'],
    ],
    why: 'Basic Kubernetes literacy is now expected of every Java backend developer who ships to production.',
  },
  {
    id: 'inc-14',
    title: 'CrashLoopBackOff Right After a Release',
    difficulty: 'Solid',
    tags: ['Kubernetes pods', 'Deployment', 'Spring Boot', 'Probes'],
    scenario:
      'The new release never becomes ready: its pods restart every 40 seconds. kubectl logs --previous ends with Spring Boot’s “APPLICATION FAILED TO START”. The old version still serves because the rollout is stuck at 1 of 6 pods.',
    question: 'How do you work out why the app won’t start, and what usually causes it?',
    points: [
      'The rolling update protected you: old pods keep serving. Pause or undo the rollout; customers aren’t affected yet.',
      'Read the failure: logs --previous show the root exception (missing property, failed Flyway migration, bean wiring error, unreachable database).',
      'Check the probes too: if startup is slow, liveness can kill the app before it finishes. Use a startupProbe.',
      'Prevent: validate config at startup, test the same image with production-like config, keep rollout settings that limit damage.',
    ],
    answer: `### Triage
- \`kubectl rollout undo deployment/orders\` if needed. With \`maxUnavailable: 0\` and readiness probes, a broken pod never gets traffic.
- \`kubectl logs <pod> --previous\`: find the **first** "Caused by". Spring's failure analyzer prints a Description and Action.
- \`kubectl describe pod\`: exit code, and whether liveness killed it ("Liveness probe failed ... will be restarted").

### Usual causes
- **Config**: a missing env var or secret → "Could not resolve placeholder", or a validation failure.
- **Migration**: a Flyway checksum mismatch or failed script stops the app on purpose.
- **Unreachable dependency**: wrong DB/Redis/Kafka host, or a network policy blocking it.
- **Slow start + liveness**: the app needs 70 s and liveness kills at 60 s, forever. Add a \`startupProbe\` whose failureThreshold × period covers the slowest start.
- **Memory**: OOMKilled during startup because the limit is too small.

### Prevention
- Fail fast on bad config with clear messages.
- startupProbe for JVM apps; liveness never checks downstream systems.
- Smoke-test in staging with production-like config.`,
    pitfalls: [
      'Raising liveness timeouts everywhere instead of adding a startupProbe.',
      'Reading the last log lines instead of the first Caused by.',
      'Rollout settings that take old pods down before new ones are ready.',
    ],
    followUps: [
      ['What do maxSurge and maxUnavailable do?', 'maxSurge is how many extra pods may be created during a rollout; maxUnavailable is how many existing ones may be down. maxUnavailable 0 keeps full capacity while new pods prove themselves.'],
      ['Should the app crash if the database is down at startup?', 'Usually it should retry for a while rather than crash-loop, but it must not report Ready until it can serve.'],
    ],
    why: 'Tests calm, methodical debugging of startup failures and an understanding of rolling-update safety settings.',
  },
  {
    id: 'inc-15',
    title: 'OOMKilled While the Heap Looks Fine',
    difficulty: 'Solid',
    tags: ['Kubernetes pods', 'App layer', 'JVM memory'],
    scenario:
      'A Spring Boot service with a 1 GiB memory limit and -Xmx900m is OOMKilled (exit 137) a few times a day. Heap dashboards never pass 70%, and there’s no OutOfMemoryError in the logs.',
    question: 'Where is the memory going, and how should a JVM be sized inside a container?',
    points: [
      'The limit covers the whole process: heap plus metaspace, thread stacks, code cache, GC structures and direct buffers. A 900 MB heap leaves almost nothing for the rest.',
      'There’s no OutOfMemoryError because the kernel killed the process from outside; the JVM never saw it coming.',
      'Measure non-heap memory with Native Memory Tracking (jcmd VM.native_memory) and the container’s working-set metric.',
      'Fix: size the heap as a percentage (MaxRAMPercentage around 60–75), cap direct memory and thread counts, and set memory request = limit.',
    ],
    answer: `### Where the memory goes
Process memory ≈ heap + **metaspace** (often 100–200 MB for Spring) + **thread stacks** (about 1 MB each × 200 Tomcat threads) + **code cache** + **GC structures** + **direct buffers** (Netty, NIO) + native allocations.
With \`-Xmx900m\` in a 1 GiB limit, the non-heap part pushes the process over and the kernel's OOM killer sends SIGKILL.

### Confirming
- \`kubectl describe pod\` → Last State: OOMKilled, exit code 137.
- The container working set climbs to the limit while heap use stays flat.
- \`-XX:NativeMemoryTracking=summary\`, then \`jcmd <pid> VM.native_memory summary\`, breaks down non-heap use.

### Sizing
- \`-XX:MaxRAMPercentage=70\` instead of a fixed \`-Xmx\`, so the heap follows the limit.
- Cap the extras: \`-XX:MaxDirectMemorySize\`, \`-XX:MaxMetaspaceSize\`, sensible thread pool sizes.
- Memory **request = limit**, so scheduling matches reality.
- Native growth from glibc arenas can sometimes be tamed with \`MALLOC_ARENA_MAX=2\`.`,
    pitfalls: [
      'Setting -Xmx equal to the container limit.',
      'Watching only heap graphs when the pod is OOMKilled.',
      'Raising the limit again and again without measuring what grows.',
    ],
    followUps: [
      ['How do you tell a native leak from a limit that is just too tight?', 'A leak keeps growing for hours (take an NMT baseline and diff it later to see which area grows). A tight limit is a stable footprint sitting just above the limit.'],
      ['Does the JVM know about the container limit?', 'Yes. Modern JVMs (10+, and 8u191+) read cgroup limits for CPU and memory, which is why percentage-based sizing works.'],
    ],
    why: 'Probably the most common Java-on-Kubernetes incident; it separates people who understand JVM memory beyond the heap.',
  },
  {
    id: 'inc-16',
    title: 'Liveness Probes Restarting Pods Under Load',
    difficulty: 'Hard',
    tags: ['Kubernetes pods', 'Probes', 'Spring Boot Actuator', 'Cascading failure'],
    scenario:
      'During a traffic spike, pods start restarting one after another. Each restart pushes more load onto the remaining pods, which then restart too. The liveness probe calls /actuator/health, which checks the database and Redis, with a 1-second timeout.',
    question: 'Explain the cascade and how liveness and readiness probes should be designed.',
    points: [
      'Under load the health endpoint got slow (busy threads, slow DB check) and missed the 1 s timeout, so liveness treated “slow” as “dead” and restarted healthy pods.',
      'Each restart removed capacity; the remaining pods got more load and failed their probes too. A self-inflicted cascade.',
      'Liveness should only answer “is this process stuck?” and never check downstream systems. Readiness decides whether to send traffic.',
      'Use Spring Boot’s separate liveness and readiness groups, generous timeouts, a startupProbe, and a separate management port.',
    ],
    answer: `### The cascade
1. Spike → request threads busy, database slower.
2. \`/actuator/health\` (with \`db\` and \`redis\` checks) takes over 1 s → liveness fails 3 times → the kubelet restarts the container.
3. Fewer pods → more load each → more probe failures → more restarts. JVM warm-up after each restart makes it worse.

### Probe design
- **Liveness**: is the process alive and not deadlocked? Cheap and in-process, no downstream checks. Spring: \`/actuator/health/liveness\`.
- **Readiness**: should this pod get traffic right now? Failing it removes the pod from the Service without restarting it. Spring: \`/actuator/health/readiness\`.
- **Startup**: protects slow JVM starts from liveness.
- Database checks belong in readiness at most, and carefully: if the DB is down, all pods go unready and clients get connection errors instead of a clear error response.

### Settings
- \`timeoutSeconds\` 3–5, \`failureThreshold\` 3 or more, \`periodSeconds\` 10.
- \`management.server.port\` separate from the app port, so probes don't wait behind busy request threads.`,
    pitfalls: [
      'Pointing liveness at /actuator/health with every dependency included.',
      '1-second timeouts on a JVM under GC pressure.',
      'Fixing it by deleting the probes altogether.',
    ],
    followUps: [
      ['Should readiness fail when the database is down?', 'It depends. If every pod goes unready, the Service has no endpoints and clients get connection errors instead of a quick 503. Many teams keep readiness local and handle DB failures in the app.'],
      ['When should liveness actually fail?', 'When the app can’t recover on its own: deadlocked threads, or a broken state the app reports through Spring’s AvailabilityChangeEvent.'],
    ],
    why: 'A real cascade that tests deep understanding of probes; plenty of teams have taken themselves down this way.',
  },
  {
    id: 'inc-17',
    title: 'High Latency With Only 40% CPU: CPU Throttling',
    difficulty: 'Hard',
    tags: ['Kubernetes pods', 'CPU limits', 'JVM', 'Latency'],
    scenario:
      'At peak, p99 latency jumps from 80 ms to 900 ms, yet the pods’ CPU graph shows about 40% of the limit. Each pod has a CPU limit of 1 core. GC logs show occasional pauses of 300–600 ms.',
    question: 'How can a pod be slow while CPU looks idle, and how do you fix it?',
    points: [
      'CPU limits are enforced per 100 ms period: busy threads can use the whole quota in 30 ms, then the container is frozen for the other 70 ms. Averaged graphs hide this.',
      'Evidence: the throttled-periods metric (container_cpu_cfs_throttled_periods_total) climbs at peak; GC and JIT threads fight for the same tiny quota.',
      'Fix: raise or remove CPU limits while keeping requests, and size thread pools and GC for the CPU you really have.',
      'With a limit of 1 the JVM assumes one core and picks Serial GC; give JVM services at least 2 CPUs or set -XX:ActiveProcessorCount.',
    ],
    answer: `### How throttling works
- A limit of 1 CPU means 100 ms of CPU time per 100 ms period, **summed over all threads**. Eight busy threads burn it in about 12 ms; then every thread waits for the next period.
- Usage graphs average over 15–60 s, so they show 40% while requests stall in 70 ms freezes.

### Evidence
- \`container_cpu_cfs_throttled_periods_total / container_cpu_cfs_periods_total\` is high at peak.
- GC pauses where real time is far above user + sys time: the GC was waiting for CPU.
- Latency spikes line up with throttling, not with request count.

### Fixes
- Give JVM services room to burst: higher limits, or no CPU limit with sensible **requests**, if your cluster policy allows.
- With 1 CPU the JVM thinks it's single-core: Serial GC, one compiler thread. Use 2+ CPUs, or set \`-XX:ActiveProcessorCount\` and choose G1 explicitly.
- Right-size thread pools: 200 Tomcat threads doing CPU work on one core just queue.`,
    pitfalls: [
      'Trusting average CPU graphs when diagnosing latency.',
      'Tiny CPU limits on JVM services, then tuning the app to compensate.',
      'Lots of GC and pool threads competing for a 1-CPU quota.',
    ],
    followUps: [
      ['What is the difference between CPU requests and limits?', 'Requests reserve capacity for scheduling and set your share under contention. Limits are a hard ceiling, enforced by throttling.'],
      ['What does the JVM do with a CPU limit of 1?', 'availableProcessors() returns 1, so it picks Serial GC and sizes the common ForkJoin pool and compiler threads for one core.'],
    ],
    why: 'A subtle Kubernetes performance incident that shows you understand cgroups and how the JVM reacts to container limits.',
  },
  {
    id: 'inc-18',
    title: '502s During Every Rolling Update',
    difficulty: 'Solid',
    tags: ['Kubernetes pods', 'Deployment', 'API gateway', 'Graceful shutdown'],
    scenario:
      'Every deploy causes a burst of 502 and connection-reset errors at the API gateway for 20–30 seconds, even though the new pods are healthy. The Spring Boot app has no shutdown configuration and the pods have no preStop hook.',
    question: 'Why do requests fail while pods are replaced, and how do you make deploys invisible to users?',
    points: [
      'On termination Kubernetes sends SIGTERM and removes the pod from the Service at the same time; gateways and kube-proxy take seconds to notice, so traffic keeps arriving at a pod that is stopping.',
      'Without graceful shutdown the JVM exits at once and drops in-flight requests.',
      'Fix: a preStop sleep of 5–15 s so routing updates first, server.shutdown=graceful with a shutdown timeout, and a termination grace period longer than both.',
      'Plus readiness probes and maxUnavailable 0 on the way in, so new pods get traffic only when ready.',
    ],
    answer: `### What happens on termination
1. The pod is marked Terminating. **In parallel**, it's removed from Service endpoints, and the kubelet runs preStop and then sends SIGTERM.
2. Gateway, ingress and kube-proxy rules update asynchronously, often seconds later.
3. Meanwhile the JVM got SIGTERM and exited: new connections are refused (502) and in-flight ones are cut.

### Fix
\`\`\`yaml
lifecycle:
  preStop:
    exec: { command: ["sh", "-c", "sleep 10"] }
terminationGracePeriodSeconds: 45
\`\`\`
\`\`\`properties
server.shutdown=graceful
spring.lifecycle.timeout-per-shutdown-phase=25s
\`\`\`
- preStop sleep: keep serving while routing catches up.
- Graceful shutdown: stop taking new requests, finish in-flight ones, then exit.
- The grace period must exceed preStop plus the shutdown timeout, or Kubernetes sends SIGKILL anyway.

### On the way in
- Readiness probe + \`maxUnavailable: 0\` + \`maxSurge: 1\`: new pods take traffic only when ready.
- Close Kafka consumers and finish scheduled jobs cleanly on shutdown as well.`,
    pitfalls: [
      'Assuming Kubernetes stops sending traffic before it sends SIGTERM.',
      'A grace period shorter than preStop plus shutdown time.',
      'Hiding the errors by retrying non-idempotent POSTs at the gateway.',
    ],
    followUps: [
      ['Why sleep in preStop if the app already shuts down gracefully?', 'Graceful shutdown stops accepting new connections immediately, so traffic routed to the pod during the propagation delay would be refused. The sleep keeps the door open until routing catches up.'],
      ['What about long-running requests and WebSockets?', 'They need a longer grace period or a drain step: close connections with a reconnect hint so clients move to new pods.'],
    ],
    why: 'Zero-downtime deploys on Kubernetes depend on this, so it’s a very common question for anyone running Spring Boot in pods.',
  },
  {
    id: 'inc-19',
    title: 'The Autoscaler Didn’t Save Us',
    difficulty: 'Hard',
    tags: ['Kubernetes pods', 'HPA', 'Capacity', 'RCA'],
    scenario:
      'A flash sale triples traffic in two minutes. The HPA scales on 70% CPU, from 4 to 20 pods. Latency explodes for 15 minutes: new pods arrived only after 8 minutes and took 90 seconds to become ready. CPU never passed 65% because threads were blocked waiting on the database.',
    question: 'Why didn’t autoscaling help, and how would you prepare a service for sudden spikes?',
    points: [
      'Wrong signal: the service was IO-bound, so CPU stayed under target while request queues grew. Scale on saturation (in-flight requests, latency, queue depth) via custom metrics or KEDA.',
      'Too slow: metrics scrape, HPA sync, new nodes, JVM startup and warm-up add up to minutes. Spikes are faster than that.',
      'Prepare: pre-scale before known events, keep headroom with higher minReplicas, speed up startup, and tune HPA behaviour for fast scale-up.',
      'Protect the real bottleneck: more pods don’t help if the database is the limit. Shed load and rate-limit so overload fails fast.',
    ],
    answer: `### Why it failed
- **Signal**: threads blocked on database I/O, so CPU stayed flat and the HPA saw no reason to scale while queues grew.
- **Delay chain**: metrics every 15–30 s, HPA sync, stabilization windows, Pending pods waiting for the **cluster autoscaler** to add nodes, then JVM start and readiness (90 s), then a cold JIT.
- **Bottleneck elsewhere**: extra pods would have sent more queries to a database that was already saturated.

### Better scaling
- Scale on **saturation**: in-flight requests per pod, p95 latency, consumer lag. Use a Prometheus adapter or KEDA.
- HPA \`behavior\`: aggressive scale-up, slow scale-down.
- **Headroom**: minReplicas sized for expected peaks; spare capacity so nodes are already there.
- **Faster startup**: CDS, Spring AOT, smaller images.

### For known events
- Pre-scale the pods **and** the database before the sale.
- Load-test the sale scenario.
- Load shedding and rate limits at the gateway, so overload gives fast 429/503s instead of timeouts everywhere.`,
    pitfalls: [
      'CPU as the only scaling metric for an IO-bound service.',
      'Forgetting node provisioning time in the scaling budget.',
      'Scaling the app into a database that is already the bottleneck.',
    ],
    followUps: [
      ['What is KEDA?', 'Kubernetes Event-Driven Autoscaling: it scales Deployments on external metrics such as Kafka lag, queue length or Prometheus queries, including down to zero.'],
      ['Why scale down slowly?', 'To avoid flapping. Traffic often dips briefly, and removing pods too fast means paying startup and warm-up again moments later.'],
    ],
    why: 'Tests whether you understand autoscaling end to end, and that planned capacity beats reactive scaling for sudden spikes.',
  },
  {
    id: 'inc-20',
    title: 'Pods Evicted During a Busy Hour',
    difficulty: 'Solid',
    tags: ['Kubernetes pods', 'Resource requests', 'QoS'],
    scenario:
      'Several pods of a critical service were evicted with “The node was low on resource: memory”. A batch job on the same nodes had no resource requests. The critical service had memory requests well below its limits.',
    question: 'Why did Kubernetes evict the critical service, and how do you protect it?',
    points: [
      'Under node memory pressure the kubelet evicts pods using more than they requested, worst offenders and lowest priority first. Pods with requests = limits (Guaranteed) go last.',
      'The batch job without requests let the node get overcommitted, and the critical service was using far more than its request, so it became a candidate.',
      'Fix: memory request = limit for critical services, require requests everywhere (LimitRange, ResourceQuota), and give critical workloads a PriorityClass.',
      'Run batch jobs on separate node pools (taints and tolerations) and spread replicas across nodes and zones.',
    ],
    answer: `### How eviction works
- When a node runs low on memory, the kubelet evicts pods to protect the node.
- Pods using more than their **requests** go first, ranked by priority and by how far over they are. **BestEffort** pods (no requests) are first in line; **Guaranteed** pods (requests = limits) are last.
- The scheduler places pods by **requests**, not real usage, so pods without requests let a node be overcommitted.

### Root cause
- Batch job: no requests, scheduled anywhere, used lots of memory.
- Critical service: request 512Mi, limit 2Gi, actually using 1.5Gi, so it was well above its request.

### Protection
- Critical services: memory request = limit, sized from real usage.
- \`LimitRange\` defaults and \`ResourceQuota\`, so nothing runs without requests.
- \`PriorityClass\` for critical workloads.
- Separate node pools for batch work (taints, tolerations, node affinity).
- \`topologySpreadConstraints\` so one bad node can't take every replica.`,
    pitfalls: [
      'Workloads with no resource requests.',
      'Low requests to “fit more pods” and high limits “just in case”.',
      'Thinking a PodDisruptionBudget prevents node-pressure evictions (it only covers voluntary disruptions like drains).',
    ],
    followUps: [
      ['Eviction vs OOMKilled: what’s the difference?', 'Eviction is the kubelet removing a pod under node pressure, so it’s rescheduled elsewhere. OOMKilled is the kernel killing a container that exceeded its own limit, so it restarts in place.'],
      ['What are the three QoS classes?', 'Guaranteed (requests = limits for every container), Burstable (some requests set) and BestEffort (nothing set).'],
    ],
    why: 'Shows you understand how Kubernetes decides what to sacrifice, which matters when critical Java services share a cluster.',
  },
];
