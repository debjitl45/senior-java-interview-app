import type { Authored } from '../author';

/** Production incidents: the deployment layer. */
export const DEPLOY_INCIDENTS: Authored[] = [
  {
    id: 'inc-8',
    title: 'The First 15 Minutes After a Bad Deploy',
    difficulty: 'Core',
    tags: ['Deployment', 'Rollback', 'Incident response'],
    scenario:
      'You deployed version 2.14 ten minutes ago. The error rate has climbed from 0.2% to 6% and the on-call channel is filling up. Your lead asks: “Do we roll back or fix forward?”',
    question: 'What do you do, in what order, and how do you decide between rolling back and fixing forward?',
    points: [
      'Correlate first: did the errors start with the deploy? If errors come only from pods on the new version, the deploy is the prime suspect.',
      'Default to rollback: it’s the fastest, best-rehearsed way to restore service. Investigate afterwards with the logs you kept.',
      'Fix forward only when rollback is impossible or riskier (a migration already changed data) and the fix is tiny and certain.',
      'Communicate: declare an incident, give regular updates, and keep a timeline for the RCA.',
    ],
    answer: `### Order of operations
1. **Confirm impact**: error rate, latency, which endpoints, which customers.
2. **Correlate with change**: deploy time against the graphs; errors only from new-version pods is a strong signal.
3. **Mitigate**: roll back, or switch the feature flag off. Aim for minutes.
4. **Verify recovery** on the same graphs.
5. **Then investigate**: logs, traces, the diff.

### Roll back or fix forward?
| Roll back when | Fix forward when |
|---|---|
| Errors began with the deploy | Rollback would break something (incompatible migration, data already in a new format) |
| Cause is unknown | The fix is one line, understood, and the pipeline is fast |
| Customers are still affected | Impact is low and contained |

### Make rollback cheap
- Backward-compatible migrations (expand–contract), so the old version still runs.
- Immutable, versioned images and one-click rollback.
- Feature flags to switch new behaviour off without a deploy.

### Communicate
- One incident lead, one channel, regular updates, a timeline. Grab cheap evidence (logs, a thread dump) before rolling back.`,
    pitfalls: [
      'Debugging in production while customers keep failing.',
      'Rolling back without checking that the database is still compatible with the old version.',
      'A silent incident: nobody tells support or stakeholders what’s going on.',
    ],
    followUps: [
      ['What if the old version can’t read data the new one wrote?', 'Then rollback isn’t safe. That’s why data formats and migrations must stay backward compatible for a release. Fix forward or switch the writer off.'],
      ['How do you know the deploy caused it if two things changed?', 'Compare error rates by version label, roll back the most likely change first, and ship one change at a time behind canaries.'],
    ],
    why: 'Interviewers want to hear “mitigate first, investigate second” and a clear judgement on rollback versus fix-forward.',
  },
  {
    id: 'inc-9',
    title: 'Works in Staging, Fails in Production',
    difficulty: 'Solid',
    tags: ['Deployment', 'Configuration', 'Spring', 'Kubernetes pods'],
    scenario:
      'A new version passes every test in staging. In production all pods start, but every call to the payment provider fails with “401 Unauthorized”. Nobody touched the payment code; the team did move configuration from a properties file to Kubernetes ConfigMaps and Secrets.',
    question: 'How do you find the difference between environments, and how do you stop config drift from causing incidents?',
    points: [
      'Diff the effective config, not the files: /actuator/env (sanitised) or startup logs show which property source won for each key.',
      'Usual culprits: a missing or misnamed secret key, an old environment variable overriding the new value, the wrong profile, or a secret with a trailing newline.',
      'Mitigate by rolling back the config change; then fix the secret and redeploy.',
      'Prevent: config in Git (GitOps), @ConfigurationProperties with @Validated so bad config fails startup, and the same manifests in every environment.',
    ],
    answer: `### Narrow it down
- A 401 from the provider means our credentials are wrong or missing, so start with config, not code.
- Compare **effective** configuration: \`/actuator/env\` and \`/actuator/configprops\` show each value and where it came from.
- Decode the secret (\`kubectl get secret ... -o yaml\`): is the key name what the app expects? Does the value end in a newline? (Created with \`echo\` instead of \`echo -n\` is a classic.)

### Typical root causes
- Env var names: \`PAYMENT_API_KEY\` binds to \`payment.api-key\` through relaxed binding; \`PAYMENT_APIKEY\` doesn't.
- Precedence: an old env var in the Deployment beats the new ConfigMap value.
- The wrong Spring profile is active.
- The Secret changed but pods weren't restarted; environment variables are read once at startup.

### Prevention
- \`@ConfigurationProperties\` + \`@Validated\` with \`@NotBlank\`: missing values **fail startup** instead of failing requests.
- GitOps: manifests and config reviewed in Git, same structure everywhere (Helm or Kustomize overlays).
- A post-deploy smoke test that calls each external dependency once.`,
    pitfalls: [
      'Comparing properties files instead of the configuration the app actually loaded.',
      'Logging secrets in plain text while debugging.',
      'Apps that start “healthy” with missing config and fail on the first real request.',
    ],
    followUps: [
      ['Do pods pick up a changed Secret automatically?', 'Environment variables never change after start. Mounted files update eventually, but the app must re-read them. Most teams restart pods, often via a checksum annotation that triggers a rollout.'],
      ['Should the readiness probe call the payment provider?', 'No: that ties your pods’ health to a third party. Validate config at startup and smoke-test dependencies after the deploy.'],
    ],
    why: 'Config drift causes a large share of real outages. This checks you know how Spring resolves properties and why fail-fast validation matters.',
  },
  {
    id: 'inc-10',
    title: 'The Canary Was Green, the Full Rollout Failed',
    difficulty: 'Hard',
    tags: ['Deployment', 'Canary', 'Memory', 'RCA'],
    scenario:
      'A canary ran at 5% of traffic for 30 minutes with clean metrics. After promotion to 100%, memory climbed until pods were OOMKilled within five minutes. The change added an in-memory cache of product prices.',
    question: 'Why didn’t the canary catch this, and how would you design canary analysis that would?',
    points: [
      'The canary saw too little load for too little time: a cache that grows with distinct keys only explodes at full traffic.',
      'Check what the canary actually received too: sticky sessions, one region or a feature flag can keep the risky path away from it.',
      'Better canaries compare canary against a same-sized baseline on errors, latency and resources (memory slope, GC), step up gradually with soak time, and roll back automatically.',
      'Fix the bug itself: bound the cache (Caffeine maximumSize plus expiry) and load-test with realistic key variety.',
    ],
    answer: `### Why the canary missed it
- **Load-dependent failure**: the cache was unbounded. At 5% it held 50k entries; at 100% it needed millions. Memory grows with *distinct keys*, not request rate.
- **Too short**: 30 minutes isn't enough for slow growth.
- **Wrong signals**: only error rate and latency were checked, not memory growth or GC time.
- **Unrepresentative traffic**: canary pods may get a subset (one region, internal users, sticky sessions).

### Better canary analysis
- Compare the canary against a **baseline running the old version at the same weight**, not against the whole fleet.
- Signals: error rate, p99 latency, CPU, **memory slope**, GC pause time, restarts, downstream errors.
- Progressive steps with soak time: 1% → 10% → 25% → 50% → 100%.
- Automated analysis and rollback (Argo Rollouts, Flagger, Kayenta).

### Fix
- Bound the cache: Caffeine with \`maximumSize\` and \`expireAfterWrite\`; export size and hit-rate metrics.
- Load-test with realistic key cardinality, not the same product id repeated.`,
    pitfalls: [
      'Treating a short canary watched on error rate alone as proof of safety.',
      'Comparing the canary against the whole fleet instead of a same-sized baseline.',
      'Using an unbounded map as a cache.',
    ],
    followUps: [
      ['How is a canary different from blue-green?', 'Blue-green switches all traffic at once between two full environments, with fast rollback. A canary shifts traffic gradually to limit the blast radius.'],
      ['What if the bug only shows with real customer data?', 'Use mirrored (shadow) traffic or a dark launch: run the new path on real requests, discard its output, and compare results and resource use.'],
    ],
    why: 'Shows whether you understand what a canary can and cannot prove, and how to choose signals for progressive delivery.',
  },
  {
    id: 'inc-11',
    title: 'Blue-Green Switch Broke the Old Version',
    difficulty: 'Hard',
    tags: ['Deployment', 'DB layer', 'Expand–contract', 'Migrations'],
    scenario:
      'The team uses blue-green deploys. Green ran a migration renaming the column customer_name to full_name and went live. Minutes later green showed errors, so they switched back to blue, and blue now failed every query with “column customer_name does not exist”.',
    question: 'What went wrong, and how do you change a schema so both versions can run at once?',
    points: [
      'Blue and green share one database, so the schema must work for both versions at the same time. A rename breaks the old version immediately.',
      'Expand–contract: add full_name, write to both, backfill, switch reads, and drop customer_name only a release or two later.',
      'Rollback is real only if the previous version works on the current schema. Test that in the pipeline.',
      'Mitigate now: add customer_name back (or a view) so blue works, then redo the change properly.',
    ],
    answer: `### Root cause
- Blue-green doubles the app, not the database. During the switch, and after any rollback, both versions run against **one schema**.
- A column rename is a breaking change: the old code's queries fail instantly.

### Expand–contract
1. **Expand**: add \`full_name\` (nullable). Old code ignores it.
2. **Dual write**: the new release writes both columns; reads still use \`customer_name\`.
3. **Backfill** \`full_name\` for old rows in batches.
4. **Switch reads** to \`full_name\` in the next release.
5. **Contract**: stop writing \`customer_name\`, then drop it once no running version needs it.

Each step can be deployed and rolled back on its own.

### Trustworthy rollback
- Pipeline check: run the previous version's smoke tests against the new schema.
- Never ship a destructive migration in the same release as the code that needs it.
- Same rule for events and caches: new code reads old formats; old code tolerates new fields.`,
    pitfalls: [
      'Assuming blue-green gives a free rollback while sharing one database.',
      'Renaming or dropping columns in the same release that stops using them.',
      'Only testing forward migrations, never old code on the new schema.',
    ],
    followUps: [
      ['How would you handle this with JPA entities?', 'Map both columns during the transition (write both, read the old one), switch the mapping once reads move, and remove the old field at the contract step.'],
      ['How long before the contract step?', 'Until no running or rollback-able version uses the old column: at least one release, longer if other services or reports read it.'],
    ],
    why: 'Combines deployment strategy with database design; expand–contract is the key idea behind zero-downtime releases.',
  },
  {
    id: 'inc-12',
    title: 'Two Pods, Two Versions: The :latest Tag Incident',
    difficulty: 'Solid',
    tags: ['Deployment', 'Kubernetes pods', 'Container images'],
    scenario:
      'Users report that the same request sometimes returns a new field and sometimes doesn’t. All pods belong to one Deployment with image orders:latest, but they started at different times. A developer pushed a test build to latest yesterday.',
    question: 'What’s going on, and how should images be tagged and deployed?',
    points: [
      'latest is a moving tag: pods pulled it at different times, so they run different builds. Restarts and new nodes pull whatever latest is now.',
      'Confirm with image digests (the imageID of each pod), not tags.',
      'Fix: deploy immutable tags (git SHA or release version) or pin by digest. Never deploy latest to production.',
      'Prevent: tag immutability in the registry, CI as the only publisher, and an admission policy that rejects mutable tags.',
    ],
    answer: `### Root cause
- \`:latest\` is a label that moves. With \`imagePullPolicy: Always\` (the default for latest) each new pod pulls the current latest; with \`IfNotPresent\` each node keeps what it cached. Either way pods drift apart.
- The developer's test push replaced latest; every pod started since then runs the test build.

### Confirming
- \`kubectl get pods -o jsonpath='{..imageID}'\` shows the **digest** each pod really runs. Same tag, different digests means drift.
- Exposing the git commit in \`/actuator/info\` makes this a ten-second check.

### Fix
- Tag images with the **git SHA** or release version and reference that (or the digest) in the Deployment. A rollout is then an explicit tag change.
- Turn on **tag immutability** in the registry.
- Only CI pushes release images; developers use a separate repository.
- An admission policy (Kyverno, OPA Gatekeeper) that rejects \`:latest\` in production namespaces.`,
    pitfalls: [
      'Checking tags instead of digests to see what runs.',
      'Using “kubectl rollout restart” to pick up a new latest, which makes versions unpredictable.',
      'No build info exposed by the app, so nobody can tell which version a pod runs.',
    ],
    followUps: [
      ['How do you roll back with immutable tags?', 'Point the Deployment at the previous tag, or kubectl rollout undo. Tags never move, so you get exactly the old build.'],
      ['Why does imagePullPolicy matter here?', 'Always pulls on every pod start, so a moving tag drifts; IfNotPresent uses each node’s cache, so different nodes run different builds. With immutable tags both are safe.'],
    ],
    why: 'A deceptively simple incident that tests release hygiene and how Kubernetes actually pulls images.',
  },
];
