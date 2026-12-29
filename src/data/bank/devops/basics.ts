import type { Authored } from '../author';

/** Containers, Kubernetes, pipelines and Git, as a Java developer meets them. */
export const DEVOPS_BASICS: Authored[] = [
  {
    id: 'ops-1',
    title: 'Image, Container and Virtual Machine',
    difficulty: 'Core',
    tags: ['Docker', 'Basics'],
    scenario:
      '“It works on my machine.” “Then we’ll ship your machine.” The interviewer laughs and asks what Docker really does.',
    question: 'What is the difference between an image, a container and a virtual machine?',
    points: [
      'An image is a read-only package: your jar, the JRE, system libraries and the start command. It is built in layers.',
      'A container is a running process started from an image, isolated by the Linux kernel (namespaces) and limited by it (cgroups).',
      'A VM has its own operating system and kernel. Containers share the host’s kernel, so they start in moments and are much smaller.',
      'Containers are disposable: anything written inside is lost when they are removed. Use a volume or an external store.',
    ],
    answer: `### Compare
| | Container | Virtual machine |
|---|---|---|
| Kernel | shared with the host | its own |
| Start | under a second, plus your app | tens of seconds |
| Size | MBs | GBs |
| Isolation | good | stronger |

### The commands behind the words
\`\`\`bash
docker build -t shop/orders:1.4 .          # files -> image
docker run -d -p 8080:8080 -m 512m shop/orders:1.4
docker logs -f <id>    docker exec -it <id> sh
docker ps -a           docker image ls
\`\`\`
### Layers
- Each Dockerfile step adds a layer. Unchanged layers come from the cache and are shared between images.
- A file deleted in a later layer still exists in the earlier one. **A secret copied in is still in there.**

### What it means for Java
- The JVM reads the container’s memory limit and sizes the heap from it (25% by default). Set \`-XX:MaxRAMPercentage=75\` or similar.
- Process 1 must receive SIGTERM for a clean shutdown: use \`ENTRYPOINT ["java", ...]\`, not a shell line.`,
    pitfalls: [
      'Calling a container “a small VM”.',
      'Storing uploads or a database inside the container’s own file system.',
    ],
    followUps: [
      ['Can a Linux container run on Windows?', 'Yes, because Docker Desktop runs a small Linux VM underneath. The container still needs a Linux kernel.'],
      ['What is a registry?', 'The store you push images to and pull from, such as Docker Hub, ECR or GitHub’s. Production should pull a fixed version or digest.'],
    ],
    why: 'Every Java job description says Docker now. They want to hear process and kernel, not marketing.',
  },
  {
    id: 'ops-2',
    title: 'A Good Dockerfile for Spring Boot',
    difficulty: 'Solid',
    tags: ['Docker', 'Spring'],
    scenario:
      'Your image is 900 MB, runs as root, takes six minutes to build and downloads all Maven dependencies again after a one-line change.',
    question: 'How do you write a small, safe and quickly built image for a Spring Boot service?',
    points: [
      'Multi-stage: build with a JDK image, run on a small JRE image. Maven and the sources don’t ship.',
      'Copy `pom.xml` and fetch dependencies before copying the source, so a code change doesn’t repeat the download.',
      'Split the jar into layers: libraries rarely change, your classes always do.',
      'Run as a non-root user, pin the base image version, and don’t put secrets in it.',
    ],
    answer: `\`\`\`dockerfile
FROM eclipse-temurin:21-jdk AS build
WORKDIR /src
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN ./mvnw -q dependency:go-offline
COPY src src
RUN ./mvnw -q package -DskipTests && java -Djarmode=tools -jar target/app.jar extract --layers --destination out

FROM eclipse-temurin:21-jre
RUN useradd -r app
USER app
WORKDIR /app
COPY --from=build /src/out/dependencies/ ./
COPY --from=build /src/out/spring-boot-loader/ ./
COPY --from=build /src/out/snapshot-dependencies/ ./
COPY --from=build /src/out/application/ ./
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
\`\`\`
### Why the order matters
- Docker rebuilds from the first changed line. Put what changes rarely at the top.
- With layers, a normal release pushes a few hundred KB, not 80 MB.

### Without a Dockerfile
- \`./mvnw spring-boot:build-image\` uses buildpacks: layered, non-root and patched base images. **Jib** builds without Docker at all.

### Also
- A \`.dockerignore\` with \`target\`, \`.git\` and \`.env\`.
- Tests run in the pipeline **before** the image build, so skipping them here is fine.
- Scan the image for known vulnerabilities and rebuild regularly for base-image patches.`,
    pitfalls: [
      '`COPY . .` as the first step: every change invalidates everything.',
      '`ENV DB_PASSWORD=...`: anyone who can pull the image can read it.',
    ],
    followUps: [
      ['Alpine or not?', 'Alpine is small but uses musl instead of glibc, and some native libraries break. A slim Debian or distroless JRE is the safer default.'],
      ['How do you debug a distroless container with no shell?', '`kubectl debug` attaches a temporary container with tools to the same pod.'],
    ],
    why: 'They look at your Dockerfile to see if you have run Java in production or only on a laptop.',
  },
  {
    id: 'ops-3',
    title: 'Kubernetes in One Picture',
    difficulty: 'Core',
    tags: ['Kubernetes', 'Basics'],
    scenario:
      '“A request comes from a phone and reaches your Spring Boot code on Kubernetes. Name everything it passes, and what each part is for.”',
    question: 'Explain Pod, Deployment, Service and Ingress with one request.',
    points: [
      'Pod: the smallest unit, one or more containers with one IP. Pods come and go.',
      'Deployment: keeps N copies of the pod running and rolls out new versions (through a ReplicaSet).',
      'Service: a stable name and IP in front of the changing pods; it sends traffic only to ready ones.',
      'Ingress (or Gateway): the entrance from outside, with host and path rules and TLS.',
    ],
    answer: `### The path
\`\`\`text
phone -> DNS -> cloud load balancer -> Ingress controller (TLS, /orders)
      -> Service "orders" -> one ready Pod -> your controller
\`\`\`
### The minimum YAML
\`\`\`yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: orders }
spec:
  replicas: 3
  selector: { matchLabels: { app: orders } }
  template:
    metadata: { labels: { app: orders } }
    spec:
      containers:
        - name: app
          image: shop/orders:1.4
          resources: { requests: { cpu: 500m, memory: 1Gi }, limits: { memory: 1Gi } }
          readinessProbe: { httpGet: { path: /actuator/health/readiness, port: 8080 } }
\`\`\`
### It is a loop, not a script
- You say **what** you want (3 replicas). Controllers compare it with reality and fix the difference, again and again. Kill a pod and a new one appears.

### Who does what
| Part | Job |
|---|---|
| API server + etcd | the desired state |
| Scheduler | picks a node for a new pod |
| Kubelet | runs containers on the node, checks probes |
| Labels | how a Service finds its pods |

### First commands
- \`kubectl get pods\`, \`describe pod\`, \`logs --previous\`, \`get events\`.`,
    pitfalls: [
      'Saying that a Service “contains” the pods. It only selects them by label.',
      'Keeping state in a pod’s memory or disk.',
    ],
    followUps: [
      ['ClusterIP, NodePort and LoadBalancer?', 'ClusterIP is reachable only inside the cluster (the default), NodePort opens a port on every node, LoadBalancer asks the cloud for an external one.'],
      ['A pod runs but gets no traffic. Why?', 'Usually the readiness probe fails or the labels don’t match the Service selector. `kubectl get endpoints` is empty in both cases.'],
    ],
    why: 'Following one request is the fastest way to show you understand it, and it leaves no room for buzzwords.',
  },
  {
    id: 'ops-4',
    title: 'We Changed the ConfigMap and Nothing Happened',
    difficulty: 'Solid',
    tags: ['Kubernetes', 'Configuration'],
    scenario:
      'Someone doubled the timeout in the ConfigMap at 3 PM. At 5 PM the service still uses the old one, except on two pods that restarted.',
    question: 'How do configuration and secrets reach a pod, and why did only some pods change?',
    points: [
      'Values used as environment variables are read once, when the container starts. Old pods keep the old value.',
      'Mounted files are updated after about a minute, but the app must read them again. Spring does not, by default.',
      'Make a config change a real rollout: put a hash of the config in the pod template, or run `kubectl rollout restart`.',
      'A Secret is only base64, not encryption: limit who can read it, or use an external secret store.',
    ],
    answer: `### Two ways in
\`\`\`yaml
envFrom:                      # read at start only
  - configMapRef: { name: orders-config }
volumeMounts:                 # files, refreshed later
  - { name: cfg, mountPath: /config }
\`\`\`
- Files mounted with \`subPath\` are **never** refreshed.

### Make it a rollout
\`\`\`yaml
template:
  metadata:
    annotations:
      checksum/config: "{{ include (print $.Template.BasePath \\"/config.yaml\\") . | sha256sum }}"
\`\`\`
- A changed config changes the template, so Kubernetes rolls the pods one after another. If the new value is bad, \`kubectl rollout undo\` works.
- Kustomize does the same by adding a hash to the ConfigMap’s name.

### Why not reload live?
- With live reload, a wrong value hits **all** pods at the same second. A rollout stops at the first failing pod.

### Secrets
- Encrypt etcd, restrict access with RBAC, keep plain secrets out of Git (Sealed Secrets, External Secrets, Vault).
- Prefer short-lived credentials through workload identity where the cloud offers it.`,
    pitfalls: [
      'Editing config by hand in the cluster: the next deployment silently puts the old value back.',
      'Printing all environment variables at startup “for debugging”.',
    ],
    followUps: [
      ['Which wins in Spring: environment variable or application.yml?', 'The environment variable. `ORDERS_TIMEOUT` overrides `orders.timeout`, and a command-line argument beats both.'],
      ['How do you rotate a database password without downtime?', 'Let the database accept both for a while: create the new user, roll the pods onto it, then remove the old one.'],
    ],
    why: '“It’s configured, but it isn’t used” costs teams hours. A clear explanation shows real cluster time.',
  },
  {
    id: 'ops-5',
    title: 'Deployment, StatefulSet, DaemonSet, Job',
    difficulty: 'Solid',
    tags: ['Kubernetes'],
    scenario:
      'The team wants to run five things on Kubernetes: an API, PostgreSQL, a log collector, a nightly report and a database migration.',
    question: 'Which workload type fits each, and why?',
    points: [
      'API: Deployment. The pods are identical and replaceable.',
      'PostgreSQL: StatefulSet, for stable names, one disk per pod and ordered start. A managed database is often the better answer.',
      'Log collector: DaemonSet, one pod on every node.',
      'Nightly report: CronJob. Migration: a Job that runs once before the rollout.',
    ],
    answer: `### Compare
| Type | Pods | Storage | Example |
|---|---|---|---|
| Deployment | any name, any order | shared or none | REST service |
| StatefulSet | \`db-0\`, \`db-1\`, in order | its own volume each | Kafka, databases |
| DaemonSet | one per node | the node’s | logs, metrics agents |
| Job | until it succeeds | none | migration |
| CronJob | a Job on a schedule | none | report |

### CronJob details that hurt
\`\`\`yaml
schedule: "30 1 * * *"
timeZone: "Asia/Kolkata"           # otherwise the controller's zone, usually UTC
concurrencyPolicy: Forbid          # don't start while the last one is running
startingDeadlineSeconds: 600
\`\`\`
- It can, rarely, run twice or not at all. Make the work idempotent.

### Migrations
- Flyway inside the app is simple: the first pod takes the lock and the others wait. If a migration is long, the probes may kill the pod in the middle: use a separate Job.
- The old version still runs during the rollout, so the change must work with **both**.

### Should you run a database there?
- Possible with a good operator (backups, failover). Ask who fixes it at 3 AM. For most teams, managed is cheaper.`,
    pitfalls: [
      'Running a database in a Deployment with one volume shared by three replicas.',
      '`@Scheduled` in a service with ten replicas: ten reports.',
    ],
    followUps: [
      ['What is an init container?', 'One that runs to completion before the main one starts, for example to wait for something or prepare a file.'],
      ['What is a sidecar?', 'A helper in the same pod, sharing network and life cycle, such as a proxy or log shipper.'],
    ],
    why: 'A matching exercise that quickly shows whether you understand what state means in a cluster.',
  },
  {
    id: 'ops-6',
    title: 'A CI/CD Pipeline for a Java Service',
    difficulty: 'Core',
    tags: ['CI/CD', 'Basics'],
    scenario:
      '“I push a commit at 11:00. When and how does it reach customers, and what stops it if it’s broken?”',
    question: 'Describe the stages of a good pipeline and the difference between continuous integration, delivery and deployment.',
    points: [
      'CI: every push is compiled and tested. Fast checks first, so you hear about a mistake within minutes.',
      'Build one artefact (an image tagged with the commit) and promote the same one through every environment.',
      'Delivery: always ready, a person presses the button. Deployment: goes out by itself when checks pass.',
      'Release gradually and watch: canary or rolling, health checks, automatic rollback.',
    ],
    answer: `### Stages
1. **Compile, unit tests, formatting**: 2–5 minutes.
2. **Integration tests** with Testcontainers; run them in parallel.
3. **Quality and security**: static analysis, dependency and secret scanning.
4. **Build the image** once, tag \`orders:9f3c2ab\`, push.
5. **Deploy to staging**, a few smoke tests.
6. **Production**: 5% canary, compare errors and latency, then 100%.
7. **Watch**: the deployment is marked on the dashboards.

### Rules that save you
- Never rebuild for production: what you tested is what you ship.
- Configuration comes from the environment, not from the artefact.
- Rolling back is one command, practised, and **database changes stay compatible** with the previous version.
- A red main branch stops other merges until it is fixed.

### Making it faster
- Cache the Maven repository, run modules in parallel, test only what changed in a large repo.
- Move slow end-to-end tests to a nightly run and keep a small smoke set.

### Measures worth quoting
- How often you deploy, how long a commit takes to reach users, how many changes fail, and how quickly you recover.`,
    pitfalls: [
      'A separate build per environment.',
      'Re-running flaky tests until green: the pipeline becomes something nobody trusts.',
    ],
    followUps: [
      ['Deploy vs release?', 'Deploying puts the code on servers. Releasing shows it to users. Feature flags separate the two, so you can deploy on Friday and release on Monday.'],
      ['What is GitOps?', 'The wanted state of the cluster lives in Git and a tool such as Argo CD applies it. A rollback is a `git revert`.'],
    ],
    why: 'It shows whether you own your code until it runs, or throw it over a wall.',
  },
  {
    id: 'ops-7',
    title: 'Merge, Rebase and Squash',
    difficulty: 'Core',
    tags: ['Git', 'Basics'],
    scenario:
      'Your feature branch is 14 commits old, “fix”, “fix 2”, “please work”. Main moved on by 30 commits. The reviewer asks for a clean history.',
    question: 'What do merge and rebase do, and which one do you use when?',
    points: [
      'Merge joins two histories with a new commit. Nothing is rewritten, so it is safe on shared branches.',
      'Rebase replays your commits on top of the latest main. The history is straight, but every commit gets a new id.',
      'Rule: rebase your own unpublished work; never rebase a branch others have pulled.',
      'Squash merge turns the 14 commits into one on main.',
    ],
    answer: `### In pictures
\`\`\`text
merge:   A---B---C---M   main
              \\-X-Y-/
rebase:  A---B---C---X'---Y'
\`\`\`
### Everyday flow
\`\`\`bash
git fetch origin
git rebase origin/main          # fix conflicts, git add, git rebase --continue
git rebase -i origin/main       # reorder, squash, reword
git push --force-with-lease     # refuses if someone else pushed in between
\`\`\`
- \`git rebase --abort\` returns to where you started. Nothing is lost.

### Compare
| | Merge | Rebase | Squash merge |
|---|---|---|---|
| History | real, with branches | straight | one commit per feature |
| Conflicts | once | maybe per commit | once |
| Undo a feature | revert the merge | revert several | revert one |

### Conflicts
- Read **both** sides and ask the other author if it isn’t clear. “Accept mine” is how a colleague’s fix disappears.`,
    pitfalls: [
      '`git push --force` on a shared branch.',
      'Living on a branch for three weeks. Small merges behind a flag hurt less.',
    ],
    followUps: [
      ['git fetch vs git pull?', 'Fetch downloads and changes nothing in your files. Pull is fetch plus a merge, or a rebase if configured.'],
      ['You lost a commit after a bad rebase. Now what?', '`git reflog` lists where HEAD has been. Create a branch at the old id; commits stay for weeks before they are removed.'],
    ],
    why: 'Everyday work, so vague answers stand out. The reflog answer calms every interviewer.',
  },
  {
    id: 'ops-8',
    title: 'A Bad Commit Is on Main: Revert, Reset or Cherry-Pick?',
    difficulty: 'Solid',
    tags: ['Git', 'Incidents'],
    scenario:
      'Production breaks after a merge. Someone suggests `git reset --hard` and a force push. Meanwhile the fix must also go to the release branch.',
    question: 'How do you undo a published commit, and how do you move one fix to another branch?',
    points: [
      'Published: `git revert <id>` makes a new commit that undoes it. History stays, everyone can simply pull.',
      'Not published: `git reset` moves your branch back. `--soft` keeps changes staged, `--hard` throws them away.',
      '`git cherry-pick <id>` copies one commit to another branch, for a hotfix.',
      'First stop the damage: roll back the deployment. Git can wait five minutes.',
    ],
    answer: `### Order of work
1. Roll back to the last good image. Users are fine again.
2. \`git revert\` on main, so that the next deployment doesn’t bring it back.
3. Find the cause calmly, write a test, fix it forward.

### The commands
\`\`\`bash
git revert 9f3c2ab            # a normal commit
git revert -m 1 <merge-id>    # a merge: 1 = keep main's side
git switch release/3.7 && git cherry-pick -x 7ab12cd   # -x notes where it came from
\`\`\`
### The trap with a reverted merge
- After reverting a merge, merging the same branch again brings **nothing**: Git believes that it is already there. Revert the revert first, then add the fix.

### Which reset?
| Flag | Branch | Staged | Files |
|---|---|---|---|
| \`--soft\` | moves | kept | kept |
| \`--mixed\` (default) | moves | cleared | kept |
| \`--hard\` | moves | cleared | **lost** |

### Finding the guilty commit
- \`git bisect start\`, mark one good and one bad commit, and Git halves the range. 1,000 commits take about ten tests. \`git bisect run ./test.sh\` does it alone.`,
    pitfalls: [
      'Force-pushing main: other people’s work disappears or comes back twice.',
      'Fixing only the release branch, so the bug returns with the next version.',
    ],
    followUps: [
      ['A secret was committed. Is a revert enough?', 'No. It stays in the history and may have been copied. Rotate the secret at once; cleaning the history comes second.'],
      ['What is a protected branch?', 'The server refuses direct and forced pushes and asks for reviews and green checks.'],
    ],
    why: 'The scenario shows how you behave under pressure: users first, history second.',
  },
];
