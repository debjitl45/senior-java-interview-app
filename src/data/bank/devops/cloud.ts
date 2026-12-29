import type { Authored } from '../author';

/** Build trouble, Linux on a real server, and the cloud services a Java team uses. */
export const DEVOPS_CLOUD: Authored[] = [
  {
    id: 'ops-9',
    title: 'NoSuchMethodError in Production',
    difficulty: 'Solid',
    tags: ['Maven', 'Dependencies'],
    scenario:
      'The build is green. In production: `NoSuchMethodError: com.fasterxml.jackson...`. Nobody touched Jackson; someone only added a PDF library.',
    question: 'What causes this, and how do you find and fix a dependency conflict?',
    points: [
      'The code was compiled against one version of a library and runs with another. The class exists, the method doesn’t.',
      'Maven picks the version nearest to your project, not the newest. The PDF library brought an older Jackson closer.',
      'Find it with `mvn dependency:tree -Dincludes=com.fasterxml.jackson.core`.',
      'Fix the version in one place, `dependencyManagement` or a BOM, and add an enforcer rule so it cannot return.',
    ],
    answer: `### See it
\`\`\`text
com.shop:orders
+- com.pdf:maker:2.1
|  \\- com.fasterxml.jackson.core:jackson-databind:2.9.8     <- wins, depth 2
\\- com.shop:commons:1.0
   \\- com.shop:json:1.0
      \\- com.fasterxml.jackson.core:jackson-databind:2.17   <- loses, depth 3
\`\`\`
### Fix it
\`\`\`xml
<dependencyManagement><dependencies>
  <dependency>
    <groupId>com.fasterxml.jackson</groupId><artifactId>jackson-bom</artifactId>
    <version>\${jackson.version}</version><type>pom</type><scope>import</scope>
  </dependency>
</dependencies></dependencyManagement>
\`\`\`
- Spring Boot’s own BOM already does this for hundreds of libraries. Don’t fight it by writing versions next to them.
- \`<exclusions>\` removes one path. Use it when a library brings something you never want, such as a second logging framework.

### Maven and Gradle differ
- **Maven**: nearest wins, then first declared. **Gradle**: newest wins.

### Relatives of this error
| Error | Meaning |
|---|---|
| \`NoSuchMethodError\` | wrong version at runtime |
| \`NoClassDefFoundError\` | was there at compile time, missing now |
| \`ClassCastException\` X to X | same class from two class loaders |

- \`mvn enforcer\` with \`dependencyConvergence\` fails the build when two versions meet.`,
    pitfalls: [
      'Adding exclusions until it works, without understanding the tree.',
      'Upgrading one Jackson module and not the others.',
    ],
    followUps: [
      ['What do the scopes mean?', '`compile` everywhere; `provided` at compile time only, the server brings it; `runtime` not needed to compile, such as a JDBC driver; `test` only for tests.'],
      ['Why use the wrapper `mvnw`?', 'Everyone and the pipeline use the same Maven version without installing it.'],
    ],
    why: 'A real, annoying problem. The person who runs `dependency:tree` in the first minute has clearly been there.',
  },
  {
    id: 'ops-10',
    title: 'Which Cloud Service for Which Job?',
    difficulty: 'Core',
    tags: ['AWS', 'Cloud'],
    scenario:
      '“Users upload a product photo. We need three sizes, a database record and an email when it’s done. You have AWS. Draw it.”',
    question: 'Which services would you use, and what does each one do?',
    points: [
      'S3 stores the photos. The browser uploads straight to it with a pre-signed URL, so your API never carries the bytes.',
      'The upload event goes to SQS; a worker (Lambda or a container) makes the sizes and writes them back.',
      'RDS holds the records. SES sends the email.',
      'The queue protects you: a peak waits instead of failing, and a message that keeps failing ends in a dead-letter queue.',
    ],
    answer: `### The flow
\`\`\`text
browser -> API: "I want to upload"  -> pre-signed URL
browser -> S3 (photo) -> event -> SQS -> worker -> S3 (3 sizes) + RDS + email
                                   \\-> dead-letter queue after 5 tries
\`\`\`
### The short dictionary
| Service | What it is | Azure / Google |
|---|---|---|
| EC2 | virtual machines | VMs / Compute Engine |
| ECS, EKS | containers | AKS / GKE |
| Lambda | code per event | Functions / Cloud Functions |
| S3 | object storage | Blob Storage / Cloud Storage |
| RDS, Aurora | managed SQL | Azure SQL / Cloud SQL |
| DynamoDB | managed key-value store | Cosmos DB / Firestore |
| SQS, SNS | queue, fan-out | Service Bus / Pub/Sub |
| CloudFront | CDN | Front Door / Cloud CDN |
| CloudWatch | logs, metrics, alarms | Monitor / Cloud Monitoring |

### Region and availability zone
- A region is a place such as Mumbai. It has several zones: separate data centres close together. Run in at least two zones.

### Make it safe
- S3 events can arrive twice: write to a fixed name so that repeating is harmless.
- The bucket is private. Serve through CloudFront.
- Check the file type and size in the worker, not only in the browser.`,
    pitfalls: [
      'Sending 10 MB photos through your API pods.',
      'Naming twenty services. Name what the problem needs.',
    ],
    followUps: [
      ['Lambda or a container for the resizing?', 'Lambda if it is occasional or comes in bursts. A container if it runs all day, since a busy Lambda costs more.'],
      ['What if the resizing takes 20 minutes, as for video?', 'Lambda stops after 15 minutes. Use a container job or a media service.'],
    ],
    why: 'Cloud questions for developers are about choosing, not configuring. Drawing the queue is half the marks.',
  },
  {
    id: 'ops-11',
    title: 'SQS, SNS, Kinesis or Kafka?',
    difficulty: 'Solid',
    tags: ['AWS', 'Messaging'],
    scenario:
      'One “order placed” message must reach billing, stock and analytics. Billing must not lose any. Analytics wants to replay last week. Someone has already created one SQS queue for all three.',
    question: 'How do these services differ, and how would you connect the three consumers?',
    points: [
      'SQS is a queue: each message goes to one consumer and is deleted after processing. One queue for three teams means each gets only some of the messages.',
      'SNS is a topic: it pushes a copy to every subscriber. SNS plus one SQS queue per team is the classic fan-out.',
      'Kinesis and Kafka are logs: messages stay for days, and each consumer has its own position, so replay is possible.',
      'Here: SNS to three queues, plus a log or an archive for the replay.',
    ],
    answer: `### Compare
| | SQS | SNS | Kafka / Kinesis |
|---|---|---|---|
| Model | queue | push to many | log |
| After reading | deleted | not stored | kept for days |
| Replay | no | no | yes |
| Order | FIFO queues only | FIFO topics only | per partition or shard |
| Scaling | automatic | automatic | choose partitions |

### Visibility timeout
- A received message is **hidden**, not removed. If you don’t delete it in time (30 seconds by default), somebody else gets it.
- So: processing time < visibility timeout, delete **after** the work, and make the work idempotent.

### Dead-letter queue
- After N failed receives, SQS moves the message aside. Put an alarm on that queue: messages lying there are lost orders.

### Reading from Java
\`\`\`java
@SqsListener("billing")                         // deleted only when this returns normally
void bill(OrderPlaced e) { billing.chargeOnce(e.orderId()); }
\`\`\`
- Use long polling (20 seconds). Empty short polls cost money and add delay.

### When Kafka is worth it
- High volume, replay, stream processing, several clouds. If nobody needs a replay, SNS and SQS mean far less work.`,
    pitfalls: [
      'Several services sharing one queue.',
      'Assuming a standard SQS queue delivers in order and only once.',
    ],
    followUps: [
      ['What does SQS FIFO promise?', 'Order within a message group, and no duplicates sent within five minutes. Throughput is lower, and one stuck message blocks its group.'],
      ['Where does EventBridge fit?', 'An event bus with rules on the content and many built-in sources. Good for routing between services, not for very high volume.'],
    ],
    why: 'The “one queue for three teams” mistake is common, so they build the question around it.',
  },
  {
    id: 'ops-12',
    title: 'Java on Lambda: the Four-Second First Request',
    difficulty: 'Hard',
    tags: ['AWS', 'Serverless', 'Performance'],
    scenario:
      'A payment callback runs on Lambda with Spring Boot. Most calls take 80 ms. Now and then one takes 4 seconds and the provider gives up.',
    question: 'What is a cold start, why is Java hit harder, and what can you do?',
    points: [
      'Cold start: no free instance, so AWS prepares one, starts the JVM, loads classes and builds the Spring context.',
      'Java pays for class loading, the framework start and code that isn’t compiled yet.',
      'Options: SnapStart (restore a snapshot of the initialised JVM), provisioned concurrency, more memory (it brings more CPU), or a native image.',
      'And question the choice: for steady traffic with tight limits, a small container is simpler.',
    ],
    answer: `### Where the time goes
\`\`\`text
download code | start JVM | static init + Spring context | handler | response
              |<------------ happens once per instance --------->|
\`\`\`
### Options
| Option | Effect | Price |
|---|---|---|
| SnapStart | often under a second | nothing extra on Java; care with unique values and connections |
| Provisioned concurrency | no cold start up to N | you pay for idle instances |
| Memory 512 MB → 2 GB | faster start, more CPU | higher price per ms, shorter runs |
| Native image | tens to hundreds of ms | longer builds, reflection hints |
| Lighter code | less to load | leave out unused starters |

### SnapStart traps
- The snapshot is taken **after** initialisation. Random seeds, tokens and open connections would be copied into every instance. Create them again after the restore.

### Database connections
- 500 parallel Lambdas open 500 connections. Put RDS Proxy between them, and keep the pool size at 1.

### Fix the callback itself
- Answer quickly: check the signature, put the message in SQS, return 200. Do the work behind the queue. Then even a cold start fits inside the provider’s limit.`,
    pitfalls: [
      'Creating the SDK client or context inside the handler: you pay for it on every call.',
      'Keeping it warm with a ping: it warms one instance, not the second one at the same moment.',
    ],
    followUps: [
      ['How long does an instance live?', 'AWS doesn’t promise anything. Expect minutes to a few hours, and never rely on data in memory.'],
      ['When is serverless a bad fit?', 'Constant high traffic, long jobs, open connections such as WebSockets, or very low latency needs.'],
    ],
    why: 'It combines JVM knowledge with cloud judgement. Both the snapshot and the “use a queue” answers score.',
  },
  {
    id: 'ops-13',
    title: 'You Have a Shell on a Slow Server',
    difficulty: 'Core',
    tags: ['Linux', 'Troubleshooting'],
    scenario:
      'Your lead gives you SSH access: “The app is slow on this machine. Tell me in five minutes if it’s CPU, memory, disk or network.”',
    question: 'Which commands do you run, in which order, and what do you look for?',
    points: [
      '`uptime` and `top`: load compared with the number of cores, and which process is on top.',
      '`free -h`: look at “available”, not “free”. Any swapping hurts Java badly.',
      '`df -h` and `iostat -x 1`: a full disk, or a disk that is 100% busy.',
      '`ss -tnp` and `dmesg -T | tail`: connections piling up, or the kernel killing processes.',
    ],
    answer: `### Five minutes
\`\`\`bash
uptime; nproc                    # load 16 on 4 cores = queueing
top -o %CPU                      # us = your code, sy = kernel, wa = waiting for disk
free -h; vmstat 1 5              # si/so not 0 = swapping
df -h; df -i                     # full? out of inodes?
iostat -x 1 3                    # %util, await
ss -s; ss -tnp state close-wait  # connections the app never closed
dmesg -T | tail                  # "Out of memory: Killed process"
\`\`\`
### For the Java process
\`\`\`bash
top -H -p <pid>                  # busiest thread; convert its id to hex
jcmd <pid> Thread.print | grep -A 15 'nid=0x1a2b'
\`\`\`
### Reading logs
\`\`\`bash
tail -f app.log | grep --line-buffered ERROR
grep -c "timeout" app.log
awk '{print $9}' access.log | sort | uniq -c | sort -rn     # count by status code
\`\`\`
### What the answer sounds like
- “Load is 3 on 8 cores, no swap, the disk is fine. 900 connections in CLOSE_WAIT to the payment host: the app isn’t closing them. It isn’t the machine.”`,
    pitfalls: [
      'Restarting first. You lose the evidence.',
      'Panic about “free” being small: Linux uses spare memory as a file cache and gives it back.',
    ],
    followUps: [
      ['What is load average?', 'How many tasks are running or waiting to run, plus those stuck on disk, averaged over 1, 5 and 15 minutes. Compare it with the number of cores.'],
      ['`kill` or `kill -9`?', '`kill` sends SIGTERM and lets the app finish requests. `-9` ends it at once, with no shutdown hooks. Use it only when the first doesn’t work.'],
    ],
    why: 'Every backend team does this. The order shows a method, and the method is what they pay for.',
  },
  {
    id: 'ops-14',
    title: 'Access Keys in Git: IAM Done Right',
    difficulty: 'Solid',
    tags: ['AWS', 'Security'],
    scenario:
      'A bot finds an AWS key in your public repository. Twenty minutes later there are 80 large machines running in a region you have never used.',
    question: 'What do you do right now, and how should an application get its cloud permissions?',
    points: [
      'Now: disable the key, look in CloudTrail at what it did, stop what it started, then rotate everything it could reach.',
      'Deleting the commit doesn’t help: bots copy keys within minutes.',
      'Applications should use a role: temporary credentials from the platform, nothing to leak.',
      'Least privilege: this service, this bucket, these actions. Alarms on unusual spending and regions.',
    ],
    answer: `### The first hour
1. **Disable** the key (not delete: you may need the history).
2. CloudTrail: what was created, by whom, in **every** region? Look for new users and roles: that is how attackers stay.
3. Stop the machines, remove the new identities, open a support case about the bill.
4. Rotate all secrets that the key could read.
5. Write down what happened, and scan the full Git history.

### No keys at all
| Where it runs | How it gets access |
|---|---|
| EC2 | instance profile |
| ECS, Lambda | task or execution role |
| EKS | pod identity / IRSA per service account |
| GitHub Actions | OIDC: a short-lived role per run |
| Laptop | SSO login |

- The AWS SDK finds these by itself: \`S3Client.create()\` with no keys in the code.

### A narrow policy
\`\`\`json
{ "Effect": "Allow", "Action": ["s3:GetObject", "s3:PutObject"],
  "Resource": "arn:aws:s3:::shop-invoices/*" }
\`\`\`
### Prevention
- Secret scanning before the commit and on push, MFA, no root user, budgets with alerts, and blocked regions you don’t use.`,
    pitfalls: [
      '`"Action": "*", "Resource": "*"` “for now”.',
      'One shared key for all services: no one can tell who did what.',
    ],
    followUps: [
      ['Role vs user?', 'A user is a permanent identity with its own credentials. A role has none: someone allowed takes it on for a short time.'],
      ['What wins, allow or deny?', 'An explicit deny always wins. With no rule, the default is no.'],
    ],
    why: 'It really happens every week. They want calm, the right order, and a design where it can’t happen again.',
  },
  {
    id: 'ops-15',
    title: 'How Do Services Find Each Other?',
    difficulty: 'Solid',
    tags: ['Microservices', 'Networking'],
    scenario:
      'Orders must call Payments. There are 3 to 30 payment pods, and their IPs change with every deployment. “In my last company we used Eureka,” you say. “And here, on Kubernetes?”',
    question: 'Compare client-side and server-side discovery, and explain what you need on Kubernetes.',
    points: [
      'Client-side: services register in Eureka or Consul; the caller gets the list and picks one (Spring Cloud LoadBalancer).',
      'Server-side: the caller uses one stable address and something in the middle picks. On Kubernetes that is the Service name and DNS.',
      'On Kubernetes you normally don’t need Eureka: `http://payments:8080` is enough.',
      'Watch long-lived connections: HTTP/2 and gRPC stay on one pod unless the client or a mesh spreads the calls.',
    ],
    answer: `### Compare
| | Client-side | Server-side |
|---|---|---|
| Who picks | the caller | Service or load balancer |
| Extra system | registry | part of the platform |
| Languages | a library for each | any |
| Smart choices | easy (least busy, same zone) | simpler rules |

### On Kubernetes
\`\`\`java
RestClient payments = builder.baseUrl("http://payments:8080").build();
\`\`\`
- DNS gives the Service’s fixed IP, and the node sends each new **connection** to a ready pod. Readiness probes take over what heartbeats do in Eureka.

### The gRPC surprise
- One HTTP/2 connection carries all calls, so one pod gets everything while 29 sleep.
- Fix: a headless Service (\`clusterIP: None\`) with client-side balancing, or a mesh.

### When a service mesh helps
- A proxy next to each pod (or on each node) adds mTLS, retries, traffic splitting and metrics without code. It also adds latency and something else to operate. For ten services, usually not worth it.

### Stale entries
- Any registry can be a few seconds behind. So callers still need timeouts, a retry on another instance, and a circuit breaker.`,
    pitfalls: [
      'Bringing Eureka to Kubernetes out of habit: two sources of truth.',
      'Retrying on every layer (client, mesh, gateway): one failure becomes 27 calls.',
    ],
    followUps: [
      ['What was Ribbon?', 'Netflix’s client-side load balancer in older Spring Cloud. It has been replaced by Spring Cloud LoadBalancer.'],
      ['How does discovery work between two clusters?', 'Through a gateway with a public or private DNS name, or a multi-cluster mesh. Pod IPs normally can’t be reached from outside.'],
    ],
    why: 'Service companies still ask about Eureka, product companies about Kubernetes. This answer covers both.',
  },
];
