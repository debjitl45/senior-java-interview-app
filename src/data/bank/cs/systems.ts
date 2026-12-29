import type { Authored } from '../author';

/** Networks and operating systems, from the backend developer's side. */
export const CS_SYSTEMS: Authored[] = [
  {
    id: 'cs-11',
    title: 'What Happens When You Type a URL and Press Enter?',
    difficulty: 'Core',
    tags: ['Networking', 'HTTP'],
    scenario:
      'The oldest question in the book. You have three minutes, and the interviewer will stop you wherever you sound confident and dig there.',
    question: 'Tell the story from the key press to the page, at the right depth.',
    points: [
      'DNS turns the name into an IP address, using caches in the browser, the system and the resolver.',
      'TCP connects (one round trip), then TLS checks the certificate and agrees on keys (one more with TLS 1.3).',
      'The HTTP request goes through a CDN or load balancer to your service, which may use a cache and a database.',
      'The browser parses the HTML, loads CSS, scripts and images, and draws. Later requests reuse the connection.',
    ],
    answer: `### The timeline
| Step | Typical cost |
|---|---|
| DNS | 0–50 ms |
| TCP | 1 round trip |
| TLS 1.3 | 1 round trip |
| Request and response | 1 round trip + server time |
| Render | depends on the page |

- Mumbai to the US is about 200 ms per round trip. Three of them before the first byte: that is why CDNs exist.

### On the server side, tell your own story
1. The load balancer ends TLS and picks a pod.
2. Filters check the token, the controller runs on a thread from the pool.
3. Redis hit? Return. Otherwise the database, through the connection pool.
4. JSON back, compressed, with cache headers.

### Where they dig
- **DNS**: recursive resolver, TTL.
- **HTTPS**: who signs the certificate, what the browser checks.
- **HTTP/2 and 3**: many requests on one connection; HTTP/3 runs over QUIC and UDP.
- **Cookies**: how the server knows you.

### Use it for debugging
\`\`\`bash
curl -w "dns %{time_namelookup} tcp %{time_connect} tls %{time_appconnect} first byte %{time_starttransfer}\\n" -so /dev/null https://example.com
\`\`\`
- It shows which step is slow in one line.`,
    pitfalls: [
      'Spending two minutes on DNS and never reaching the server.',
      'Saying “then HTTPS encrypts it” without knowing what the certificate is for.',
    ],
    followUps: [
      ['What is the certificate for?', 'It proves that you are talking to the real owner of the name. The keys for encryption are agreed separately in the handshake.'],
      ['What changes on the second visit?', 'DNS is cached, the connection may still be open, TLS can resume, and static files come from the browser’s cache.'],
    ],
    why: 'It has no end, so it shows how deep you go and whether you can stop. Keep a clear line and offer detail.',
  },
  {
    id: 'cs-12',
    title: 'TCP or UDP?',
    difficulty: 'Core',
    tags: ['Networking', 'Basics'],
    scenario:
      'Your team builds a payment API, a live-location feed and a video call. Someone proposes UDP for all three “because it’s faster”.',
    question: 'What does TCP give you that UDP doesn’t, and which would you choose for each?',
    points: [
      'TCP: a connection, delivery in order, lost packets sent again, and it slows down when the network or receiver is full.',
      'UDP: just sends packets. No order, no repeat, no connection. Less delay, and you handle the rest.',
      'Payments: TCP (HTTPS). Video call: UDP, because a late picture is worthless. Location: TCP is fine; losing one update doesn’t matter either.',
      'HTTP/3 uses QUIC: built on UDP, with TCP’s guarantees per stream.',
    ],
    answer: `### Compare
| | TCP | UDP |
|---|---|---|
| Setup | 3-way handshake | none |
| Order, delivery | guaranteed while connected | no |
| Speed control | yes | no |
| Used by | HTTP/1.1, HTTP/2, databases, Kafka | DNS, video, games, QUIC |

### The handshake
\`\`\`text
client -> SYN      -> server
client <- SYN-ACK  <- server
client -> ACK      -> server     (and the first data)
\`\`\`
### Head-of-line blocking
- In TCP one lost packet holds back everything after it, even other HTTP/2 streams. QUIC has separate streams, so only one waits.

### What TCP does not promise
- “Delivered” means it reached the other machine’s kernel, not that the application processed it. If the connection drops after you sent a payment, you **don’t know** what happened. That is why you need idempotency keys.

### Two states you will meet
- **TIME_WAIT**: the side that closed first waits about a minute. Thousands mean that you open a new connection per request: use a pool.
- **CLOSE_WAIT**: the other side closed and your app didn’t. It is your bug.`,
    pitfalls: [
      '“TCP guarantees that my message was processed.”',
      'Building your own reliability on top of UDP instead of using QUIC.',
    ],
    followUps: [
      ['What is a port?', 'A number that tells the kernel which program gets the data. A connection is identified by both addresses and both ports.'],
      ['Why does DNS use UDP?', 'One small question, one small answer: a handshake would double the time. It switches to TCP when the answer is too large.'],
    ],
    why: 'Short and basic, but the CLOSE_WAIT part separates people who have run services.',
  },
  {
    id: 'cs-13',
    title: 'We Switched DNS and Java Kept Calling the Old Server',
    difficulty: 'Solid',
    tags: ['Networking', 'JVM'],
    scenario:
      'The database moved to a standby. DNS was updated in seconds. Half of the services recovered. Two Java services kept connecting to the dead address until someone restarted them.',
    question: 'Why does this happen, and how do you make a Java service follow a DNS change?',
    points: [
      'DNS answers are cached with a TTL in many places: resolver, operating system, and inside the JVM.',
      'The JVM caches successful lookups for 30 seconds by default, but forever if a security manager is set, and some setups configure it that way.',
      'Open connections are the bigger reason: a pooled connection never looks up DNS again.',
      'Fix: a short `networkaddress.cache.ttl`, a maximum lifetime for pooled connections, and timeouts so that dead ones are noticed.',
    ],
    answer: `### Settings
\`\`\`java
Security.setProperty("networkaddress.cache.ttl", "30");            // before the first lookup
Security.setProperty("networkaddress.cache.negative.ttl", "5");
\`\`\`
\`\`\`yaml
spring.datasource.hikari:
  max-lifetime: 600000        # 10 minutes: connections are replaced regularly
  connection-timeout: 3000
  data-source-properties: { socketTimeout: 30, tcpKeepAlive: true }
\`\`\`
### Why connections stay dead
- If the old server vanishes without a goodbye, no packet ever tells you. A read without a timeout waits for the operating system to give up, often 15 minutes.

### For HTTP clients
- Apache’s pool: \`setConnectionTimeToLive\`. The JDK client: \`jdk.httpclient.keepalive.timeout\`.
- Reactor Netty: \`maxLifeTime\` on the connection provider.

### During the change
1. Lower the record’s TTL a day **before**.
2. Switch, and watch new connections on the new server.
3. Keep the old address answering for a while if you can.

### Practise it
- Fail over in staging once a quarter. The first time always finds a service with an endless timeout.`,
    pitfalls: [
      'Setting the TTL to 0: every connection waits for DNS, and a short DNS problem becomes yours.',
      'Fixing DNS caching and forgetting the pool.',
    ],
    followUps: [
      ['How do you check what a pod really resolves?', '`getent hosts db.internal` or `nslookup` inside the pod, and `ss -tn` for where its connections go. They often disagree.'],
      ['Is DNS good for load balancing?', 'Roughly. Clients cache one answer, so the load is uneven and dead servers stay in use for a TTL. Use a load balancer when it matters.'],
    ],
    why: 'Failover is tested in design rounds and fails in real life for exactly this reason.',
  },
  {
    id: 'cs-14',
    title: 'Virtual Memory, Page Cache and Swap',
    difficulty: 'Solid',
    tags: ['Operating systems', 'JVM'],
    scenario:
      '`top` shows the Java process with VIRT 14 GB, RES 3 GB, on a machine with 8 GB. A teammate reports a leak. Another says “swap is on, so we’re safe”.',
    question: 'What do these numbers mean, and why is swap bad for a JVM?',
    points: [
      'Each process sees its own large address space. The kernel maps parts of it to real memory page by page (4 KB) when they are first used.',
      'VIRT is what is reserved. RES is what is really in RAM. A large VIRT is normal for Java.',
      'The page cache holds recently used file data in spare memory. It is given back when programs need it.',
      'Swap moves pages to disk. The garbage collector touches the whole heap, so swapping turns a 50 ms pause into seconds.',
    ],
    answer: `### Reading top
| Column | Meaning | Worry? |
|---|---|---|
| VIRT | reserved addresses | no |
| RES | in memory now | yes, compare with the limit |
| SHR | shared libraries, mapped files | rarely |

### Page faults
- **Minor**: the page exists, only the mapping is missing. Microseconds.
- **Major**: it must come from disk. Milliseconds. Many of them mean swapping or a cold page cache.

### Why the page cache matters
- Kafka and PostgreSQL rely on it. Giving a Kafka broker a 28 GB heap on a 32 GB machine makes it **slower**.
- \`free -h\`: look at “available”.

### The JVM’s side
- \`-Xms\` = \`-Xmx\` with \`-XX:+AlwaysPreTouch\` takes the memory at start, so you fail early and not at peak time.
- RES can stay high after a garbage collection: the JVM keeps memory for later. It is not automatically a leak.
- Beyond the heap: metaspace, thread stacks, direct buffers, code cache.

### In containers
- Swap is usually off. Crossing the limit means the kernel kills the process: exit code 137, and no Java error in the log.`,
    pitfalls: [
      'Calling a high VIRT a memory leak.',
      'Setting the heap equal to the container’s limit.',
    ],
    followUps: [
      ['What is a segmentation fault?', 'A program touched an address it isn’t allowed to. Java code itself can’t cause it, but native libraries can crash the JVM that way.'],
      ['Why do huge pages help?', 'One 2 MB entry replaces 512 small ones in the CPU’s address cache, so large heaps spend less time translating addresses.'],
    ],
    why: 'It explains half of the “memory” alarms in production. Panels use it to check that you know what is under the JVM.',
  },
  {
    id: 'cs-15',
    title: 'How Can One Thread Serve 10,000 Connections?',
    difficulty: 'Hard',
    tags: ['Operating systems', 'Networking', 'IO'],
    scenario:
      '“Tomcat has 200 threads. Netty has 8 and handles far more connections. Magic? And do virtual threads make this whole discussion pointless?”',
    question: 'Explain blocking and non-blocking I/O, `epoll`, and where virtual threads fit.',
    points: [
      'Blocking: a thread that reads from a slow client just waits. 10,000 connections need 10,000 threads, about 1 MB of stack each plus switching.',
      'Non-blocking: sockets return at once. `epoll` tells one thread which of thousands are ready, and it works through those.',
      'The event loop must never block. One slow query in it stops thousands of users.',
      'Virtual threads let you write blocking code: when it waits, the JVM parks it and frees the real thread. Underneath, it uses the same `epoll`.',
    ],
    answer: `### Three models
| | Thread per request | Event loop | Virtual threads |
|---|---|---|---|
| Code style | simple | callbacks, reactive | simple |
| Waiting costs | a real thread | almost nothing | a small object |
| Example | Tomcat classic | Netty, Node, Redis | Tomcat on Java 21+ |
| Weak point | thread limit | one blocking call | CPU-heavy work, some native calls |

### The event loop
\`\`\`java
while (true) {
    selector.select();                         // sleeps until something is ready
    for (SelectionKey k : selector.selectedKeys()) handle(k);   // must be quick
    selector.selectedKeys().clear();
}
\`\`\`
### Why switching threads is expensive
- A switch takes a few microseconds, and afterwards the CPU caches are cold. With thousands of active threads the machine is busy changing, not working.

### The limit just moves
- With virtual threads 10,000 requests can wait at the same time, but the database still has 50 connections. Limit access to it with a **semaphore**, or the queue only moves there.

### Which one today?
- New Spring services: virtual threads with normal blocking code.
- Event loops for gateways, proxies, streaming and very many idle connections.`,
    pitfalls: [
      'Calling JDBC inside a WebFlux handler.',
      'Believing that non-blocking makes one request faster. It lets more of them wait at once.',
    ],
    followUps: [
      ['What is a context switch?', 'The kernel saves one thread’s registers and loads another’s. Switching between processes also changes the address space, which costs more.'],
      ['select vs epoll?', '`select` checks the full list of sockets on every call. `epoll` keeps the list in the kernel and returns only the ready ones, so the cost follows activity, not size.'],
    ],
    why: 'It joins operating systems, networks and modern Java in one question, so seniors get it often.',
  },
];
