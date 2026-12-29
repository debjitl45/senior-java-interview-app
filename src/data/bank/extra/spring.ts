import { defineSet } from '../author';
import { SPRING_LIVE } from './live';

/** Everyday Spring Boot questions, plus Spring Integration and Spring Cloud Gateway. */
export const SPRING_EXTRA = defineSet('spring', [
  {
    id: 'spring-56',
    title: 'Bean Lifecycle in Five Steps',
    difficulty: 'Core',
    tags: ['Spring', 'Beans', 'Lifecycle'],
    scenario:
      'A service needs to load a reference-data cache when the application starts and close a client connection on shutdown. A junior developer put the loading code in the constructor, and it fails because a dependency is null.',
    question: 'What are the main steps of a Spring bean’s lifecycle, and where should startup and cleanup code go?',
    points: [
      'Spring creates the bean (constructor), injects dependencies, runs initialisation callbacks, uses the bean, and calls destroy callbacks on shutdown.',
      'With constructor injection, dependencies are available in the constructor; field or setter injection only fills them after construction.',
      'Put startup work in @PostConstruct (or InitializingBean, or @Bean(initMethod)); for work that needs the whole app ready, listen for ApplicationReadyEvent.',
      'Put cleanup in @PreDestroy; it runs for singletons on graceful shutdown, but not for prototype beans.',
    ],
    answer: `### The simple lifecycle
1. **Instantiate**: constructor called (constructor injection happens here).
2. **Populate**: field and setter injection.
3. **Initialise**: \`@PostConstruct\` → \`afterPropertiesSet()\` → custom init method. (BeanPostProcessors run around this step; that's where proxies for @Transactional are created.)
4. **In use**.
5. **Destroy** on context close: \`@PreDestroy\` → \`destroy()\` → custom destroy method.

### Why the constructor failed
- Field injection (\`@Autowired private Client client;\`) isn't done yet when the constructor runs.
- Fix: constructor injection, or move the work to \`@PostConstruct\`.

### Where to put what
| Need | Use |
|---|---|
| Validate config, warm a small cache | @PostConstruct |
| Work after the app is fully started (e.g. start consumers) | @EventListener(ApplicationReadyEvent.class) |
| One-off startup tasks | ApplicationRunner / CommandLineRunner |
| Close clients, flush buffers | @PreDestroy |

### Caveats
- Long work in @PostConstruct delays startup and readiness.
- Prototype beans: Spring doesn't call their destroy methods.`,
    pitfalls: [
      'Using injected fields inside the constructor.',
      'Calling @Transactional methods from @PostConstruct and expecting a transaction (the proxy may not apply yet).',
      'Expecting @PreDestroy on prototype beans or after kill -9.',
    ],
    followUps: [
      ['What is a BeanPostProcessor?', 'A hook that can modify or wrap every bean around initialisation; Spring uses it for @Autowired processing, @Async and AOP proxies.'],
      ['When does @PreDestroy not run?', 'On kill -9, a JVM crash, or for prototype-scoped beans; graceful shutdown (SIGTERM) triggers it.'],
    ],
    why: 'A basic Spring question that is asked in nearly every interview; the constructor trap is a frequent follow-up.',
  },
  {
    id: 'spring-57',
    title: '@Transactional Basics: What Actually Rolls Back?',
    difficulty: 'Core',
    tags: ['Spring', 'Transactions', 'JPA'],
    scenario:
      'A method annotated with @Transactional saves an order, then throws an IOException when writing an invoice file. To everyone’s surprise, the order is still in the database.',
    question: 'When does @Transactional roll back, and what are the most common reasons it seems not to work?',
    points: [
      'By default Spring rolls back on unchecked exceptions (RuntimeException, Error) and commits on checked exceptions like IOException.',
      'Use @Transactional(rollbackFor = Exception.class) or wrap the checked exception in a runtime one if it should roll back.',
      'It works through a proxy: calls from another method in the same class, and private methods, bypass the transaction.',
      'Catching the exception inside the method means Spring never sees it, so it commits.',
    ],
    answer: `### Default rule
- **RuntimeException or Error** → rollback.
- **Checked exception** (IOException, custom \`extends Exception\`) → **commit**.
- That's why the order stayed.

### Fix
\`\`\`java
@Transactional(rollbackFor = Exception.class)
public void placeOrder(Order o) throws IOException { ... }
\`\`\`
or throw a runtime exception that wraps the IOException.

### Why @Transactional "doesn't work"
1. **Self-invocation**: \`this.save()\` from the same class skips the proxy.
2. **Private or final methods**: proxies can't intercept them.
3. **Swallowed exceptions**: \`catch (Exception e) { log... }\` → commit.
4. **Not a Spring bean**: \`new OrderService()\` has no proxy.
5. **Wrong annotation**: \`jakarta.transaction.Transactional\` works too but has different attributes; be consistent.

### Good habits
- Put @Transactional on service methods, not controllers.
- Keep transactions short; no slow remote calls inside.`,
    pitfalls: [
      'Assuming every exception rolls back.',
      'Catching and logging inside the transactional method.',
      'Calling the transactional method from the same class.',
    ],
    followUps: [
      ['What does propagation REQUIRES_NEW do?', 'Suspends the current transaction and runs the method in a new one that commits or rolls back independently, useful for audit logs that must survive a rollback.'],
      ['How can you mark a transaction for rollback without throwing?', 'TransactionAspectSupport.currentTransactionStatus().setRollbackOnly(), though throwing is usually clearer.'],
    ],
    why: 'The checked-exception rule and the proxy limits are the most common @Transactional interview questions.',
  },
  {
    id: 'spring-58',
    title: 'Reading a NoSuchBeanDefinitionException',
    difficulty: 'Core',
    tags: ['Spring', 'Dependency injection', 'Debugging'],
    scenario:
      'After moving some classes into a new package, the app fails at startup: “Parameter 0 of constructor in OrderService required a bean of type PaymentClient that could not be found.”',
    question: 'What causes this error, and how do you work out which cause it is?',
    points: [
      'Spring couldn’t find any bean of the required type, so it can’t create the dependent bean.',
      'Common causes: the class is outside the component-scan packages (below the @SpringBootApplication package), a missing @Component or @Bean, or a condition or profile that disabled it.',
      'Read the full message: Spring Boot’s failure analyser names the type and suggests fixes; run with --debug to see the auto-configuration report.',
      'The opposite error, NoUniqueBeanDefinitionException, means several candidates: fix with @Primary, @Qualifier or by injecting the specific type.',
    ],
    answer: `### What it means
- \`OrderService\` needs a \`PaymentClient\`; no bean of that type exists in the context.

### Checklist
1. **Component scan**: \`@SpringBootApplication\` scans its own package and sub-packages. Moving \`PaymentClient\` to \`com.other.payments\` (outside \`com.shop\`) hides it.
   - Fix: move it under the main package, or add \`@ComponentScan\` / \`@Import\`.
2. **Missing annotation**: no \`@Component\`/\`@Service\`, and no \`@Bean\` method creating it.
3. **Profiles and conditions**: \`@Profile("prod")\`, \`@ConditionalOnProperty\` not met in this environment.
4. **Interface vs implementation**: you inject an interface but the only implementation isn't a bean.
5. **Tests**: \`@WebMvcTest\` loads only the web layer; add \`@MockitoBean\` for services.

### Tools
- The startup failure report ("Action: Consider defining a bean of type ...").
- \`--debug\` or \`debug=true\`: condition evaluation report for auto-configuration.
- \`/actuator/beans\` on a running app.

### Related
- **NoUniqueBeanDefinitionException**: two candidates → \`@Primary\`, \`@Qualifier("stripe")\`, or inject \`List<PaymentClient>\`.`,
    pitfalls: [
      'Adding @ComponentScan everywhere instead of fixing the package layout.',
      'Forgetting active profiles in a particular environment.',
      'Slice tests that don’t load the bean.',
    ],
    followUps: [
      ['How do you inject all implementations of an interface?', 'Inject List<PaymentClient> or Map<String, PaymentClient> (keyed by bean name) and choose at runtime.'],
      ['What does @Primary do?', 'Marks the default candidate when several beans match a type; @Qualifier overrides it at a specific injection point.'],
    ],
    why: 'Everyone hits this error; explaining it systematically shows you understand component scanning and conditions.',
  },
  {
    id: 'spring-59',
    title: 'Pagination and Sorting With Spring Data',
    difficulty: 'Core',
    tags: ['Spring', 'Spring Data', 'REST', 'Pagination'],
    scenario:
      'GET /orders returns all 2 million orders and times out. Product wants pages of 20, sorted by newest first, with a way to show page numbers.',
    question: 'How do you add pagination and sorting with Spring Data, and what are the performance traps?',
    points: [
      'Accept a Pageable in the controller (page, size, sort query parameters) and pass it to the repository, which returns a Page or Slice.',
      'Page runs an extra COUNT query to know the total; Slice skips it and only knows whether there is a next page.',
      'Cap the page size, allow-list sort fields, and index the sort column; return a DTO rather than the raw Page.',
      'Deep offsets (page 50,000) get slow because the database still skips all earlier rows; use keyset (cursor) pagination for feeds and exports.',
    ],
    answer: `### Basic setup
\`\`\`java
@GetMapping("/orders")
Page<OrderDto> list(@PageableDefault(size = 20, sort = "createdAt", direction = DESC) Pageable pageable) {
    return orders.findByStatus(Status.OPEN, pageable).map(OrderDto::from);
}

interface OrderRepository extends JpaRepository<Order, Long> {
    Page<Order> findByStatus(Status status, Pageable pageable);
}
\`\`\`
Request: \`GET /orders?page=0&size=20&sort=createdAt,desc\`

### Page vs Slice
| | Page | Slice |
|---|---|---|
| Extra COUNT query | Yes | No |
| Knows total pages | Yes | Only "has next" |
| Use for | Page numbers in UI | Infinite scroll |

### Traps
- **Huge sizes**: limit with \`spring.data.web.pageable.max-page-size=100\`.
- **Unindexed sort** → full sort of millions of rows: index \`(status, created_at)\`.
- **Deep offsets**: \`OFFSET 1000000\` still scans those rows → keyset: \`WHERE created_at < :lastSeen ORDER BY created_at DESC LIMIT 20\`.
- **Fetch joins with pagination** on collections → Hibernate paginates in memory (HHH90003004 warning).
- **Serialising Page directly**: unstable JSON; return a DTO or use \`PagedModel\` (Spring Data 3.3+ warns about it).`,
    pitfalls: [
      'No maximum page size.',
      'Arbitrary user-supplied sort fields hitting unindexed columns.',
      'Offset pagination for exports of millions of rows.',
    ],
    followUps: [
      ['How does keyset pagination work?', 'The client sends the last seen sort value (and id as a tie-breaker); the query fetches rows after it, using the index without skipping rows.'],
      ['Why can a COUNT be expensive?', 'On large tables with filters the database may scan many rows; cache counts, show approximations, or use Slice.'],
    ],
    why: 'Every API with lists needs it; interviewers like the Page vs Slice and deep-offset follow-ups.',
  },
  {
    id: 'spring-60',
    title: 'From application.properties to a Connection Pool',
    difficulty: 'Core',
    tags: ['Spring Boot', 'Auto-configuration', 'HikariCP', 'Database'],
    scenario:
      'A new joiner adds spring.datasource.url, username and password to application.yml, and the app can talk to PostgreSQL. They ask what Spring Boot actually did behind the scenes.',
    question: 'How does Spring Boot turn a few properties into a working DataSource, and what pool settings should you know?',
    points: [
      'Auto-configuration sees a JDBC driver and HikariCP on the classpath and no DataSource bean, so it creates a HikariDataSource from spring.datasource.* properties.',
      'Properties bind to a DataSourceProperties class; pool settings live under spring.datasource.hikari.*.',
      'Key settings: maximum-pool-size (default 10), connection-timeout (30 s), max-lifetime (30 min, keep it below DB or proxy timeouts) and leak-detection-threshold.',
      'Defining your own DataSource bean makes the auto-configuration back off (@ConditionalOnMissingBean).',
    ],
    answer: `### What happens at startup
1. \`spring-boot-starter-data-jpa\` (or jdbc) brings HikariCP; your driver dependency brings the PostgreSQL driver.
2. \`DataSourceAutoConfiguration\` is conditional on \`DataSource\` being on the classpath and **no** DataSource bean defined.
3. \`spring.datasource.*\` binds to \`DataSourceProperties\`; a \`HikariDataSource\` is built.
4. JPA auto-configuration then builds the \`EntityManagerFactory\` and transaction manager on top.

### Typical config
\`\`\`yaml
spring:
  datasource:
    url: jdbc:postgresql://db:5432/shop
    username: shop
    password: \${DB_PASSWORD}
    hikari:
      maximum-pool-size: 20
      minimum-idle: 20
      connection-timeout: 3000      # ms to wait for a free connection
      max-lifetime: 1500000         # below DB/proxy idle limits
      leak-detection-threshold: 20000
\`\`\`

### Sizing
- Total connections = pods × pool size, which must fit the database's \`max_connections\`.
- Bigger isn't faster: a modest pool (10–30) usually beats 100.

### Seeing it
- \`--debug\` shows which auto-configurations matched.
- Actuator metrics: \`hikaricp.connections.active\`, \`.pending\`, \`.timeout\`.`,
    pitfalls: [
      'A huge pool per pod multiplied by many pods, exhausting DB connections.',
      'Long connection-timeout that hides pool exhaustion as slow requests.',
      'Hard-coding passwords instead of using environment variables or a secret store.',
    ],
    followUps: [
      ['How do you configure two databases?', 'Define two DataSource beans with @ConfigurationProperties prefixes, mark one @Primary, and wire separate EntityManagerFactories and transaction managers.'],
      ['What does leak-detection-threshold do?', 'Logs a stack trace when a connection is held longer than the threshold, pointing to code that forgot to close it or holds it too long.'],
    ],
    why: 'Shows you understand auto-configuration with a concrete example, plus the pool settings that matter in production.',
  },
  {
    id: 'spring-61',
    title: 'Why Isn’t My Property Value Being Used?',
    difficulty: 'Solid',
    tags: ['Spring Boot', 'Configuration', 'Kubernetes'],
    scenario:
      'You changed payment.timeout to 5s in application.yml, but production still uses 30s. It turns out a value is set in several places: an environment variable in the Kubernetes deployment, a profile file and a config map.',
    question: 'How does Spring Boot decide which property value wins, and how do you find where a value came from?',
    points: [
      'Spring Boot merges many property sources with a fixed precedence; higher sources override lower ones.',
      'Roughly from strongest: command-line arguments, system properties, environment variables, profile-specific files (application-prod.yml), application.yml, then @PropertySource and defaults.',
      'Environment variables use relaxed binding: PAYMENT_TIMEOUT overrides payment.timeout, which is how Kubernetes env vars silently win.',
      'Use /actuator/env (or /actuator/configprops) to see each value and its source.',
    ],
    answer: `### Precedence (simplified, highest first)
1. Command-line arguments (\`--payment.timeout=5s\`)
2. \`SPRING_APPLICATION_JSON\`
3. Java system properties (\`-Dpayment.timeout=5s\`)
4. OS environment variables (\`PAYMENT_TIMEOUT=30s\`)
5. Profile-specific files outside, then inside the jar (\`application-prod.yml\`)
6. \`application.yml\` outside, then inside the jar
7. \`@PropertySource\` and default properties

### What happened
- The deployment had \`env: PAYMENT_TIMEOUT=30s\` from an old incident. Environment variables beat \`application.yml\`.

### Relaxed binding
- \`payment.timeout\` ⇔ \`PAYMENT_TIMEOUT\` ⇔ \`payment-timeout\`. Convenient, but easy to override by accident.

### Finding the source
- \`/actuator/env/payment.timeout\` shows the winning value and every source that defines it (mask secrets!).
- Log at startup with \`@ConfigurationProperties\` beans and a startup log line.

### Good practice
- One source of truth per environment (config map or Helm values), documented.
- \`@ConfigurationProperties\` with \`@Validated\` so bad values fail at startup.`,
    pitfalls: [
      'Forgotten environment variables overriding files.',
      'Exposing /actuator/env publicly with secrets.',
      'Changing the profile file while the wrong profile is active.',
    ],
    followUps: [
      ['How do you check which profiles are active?', 'The startup log line “The following profiles are active”, or /actuator/env under activeProfiles.'],
      ['How do config maps reach a Spring app on Kubernetes?', 'As environment variables or mounted files (spring.config.import=configtree: or optional:file:), usually requiring a restart to pick up changes.'],
    ],
    why: 'A very common real problem; precedence knowledge saves hours in incidents.',
  },
  {
    id: 'spring-62',
    title: 'Passing Auth and Correlation Headers to Downstream Services',
    difficulty: 'Solid',
    tags: ['Spring', 'Microservices', 'Observability', 'RestClient'],
    scenario:
      'The order service calls inventory and payment services. Logs can’t be tied together across services, and the payment service rejects calls because the user’s token isn’t forwarded.',
    question: 'How do you propagate correlation ids and auth tokens to downstream calls in Spring?',
    points: [
      'Use Micrometer Tracing (Boot 3): it creates trace and span ids, puts them in the MDC for logs, and adds traceparent headers to calls from Boot-built RestClient, WebClient and RestTemplate automatically.',
      'For other headers, add a client interceptor (ClientHttpRequestInterceptor or ExchangeFilterFunction) that copies them from the current request.',
      'For user tokens, forward the bearer token (OAuth2 token relay) or use client credentials for service-to-service calls, depending on whose identity is needed.',
      'Beware of async code: thread-local context (MDC, security context) doesn’t follow to other threads unless propagated.',
    ],
    answer: `### Correlation and tracing
- Add \`micrometer-tracing-bridge-otel\` (or brave) and an exporter.
- Incoming requests get a trace id (or continue one from the \`traceparent\` header).
- **Build clients from the injected builder** (\`RestClient.Builder\`, \`WebClient.Builder\`) so instrumentation is applied; \`RestClient.create()\` bypasses it.
- Log pattern includes \`%X{traceId}\`; Boot 3.2+ adds it by default when tracing is present.

### Custom headers
\`\`\`java
@Bean
RestClient inventoryClient(RestClient.Builder builder) {
    return builder.baseUrl("http://inventory")
        .requestInterceptor((req, body, exec) -> {
            String tenant = TenantContext.current();
            if (tenant != null) req.getHeaders().add("X-Tenant-Id", tenant);
            return exec.execute(req, body);
        })
        .build();
}
\`\`\`

### Auth
- **On behalf of the user**: forward the incoming bearer token (token relay); downstream checks the user's scopes.
- **As the service**: OAuth2 client credentials via \`OAuth2AuthorizedClientManager\`.
- Don't forward tokens to third parties.

### Async pitfalls
- \`@Async\`, \`CompletableFuture\` and thread pools lose MDC and SecurityContext: use a \`TaskDecorator\` or context propagation (\`ContextSnapshot\`).`,
    pitfalls: [
      'Creating clients with new RestTemplate() or RestClient.create(), which skips tracing instrumentation.',
      'Forwarding user tokens to external services.',
      'Losing context in async code.',
    ],
    followUps: [
      ['What is the W3C traceparent header?', 'A standard header carrying the trace id, parent span id and flags, so any compliant system can continue the trace.'],
      ['How do you propagate MDC to @Async methods?', 'Configure a TaskDecorator on the executor that copies the MDC map before running and clears it after.'],
    ],
    why: 'Microservice basics that every senior should handle; tracing and token relay come up constantly.',
  },
  {
    id: 'spring-63',
    title: 'Spring Integration: Channels, Adapters and When to Use It',
    difficulty: 'Solid',
    tags: ['Spring Integration', 'Enterprise integration patterns', 'Messaging'],
    scenario:
      'A legacy system drops CSV files on an SFTP server every few minutes. You must pick them up, split them into records, transform each to JSON, route by type and publish to Kafka, retrying on failure. A colleague suggests Spring Integration.',
    question: 'What is Spring Integration, what are its core building blocks, and when is it the right tool?',
    points: [
      'Spring Integration implements Enterprise Integration Patterns: messages flow through channels between endpoints like transformers, filters, routers and splitters.',
      'Channel adapters connect to the outside world (files, SFTP, JMS, Kafka, HTTP, mail, JDBC) so your code mostly handles messages.',
      'The Java DSL (IntegrationFlow) describes a pipeline in a few lines, with pollers, error channels and retry advice built in.',
      'Great for file and protocol plumbing in one service; for service-to-service events, plain Spring Kafka or Spring Cloud Stream is usually simpler, and for heavy routing between many systems, consider Apache Camel.',
    ],
    answer: `### Core concepts
- **Message**: payload + headers.
- **MessageChannel**: pipe between components (direct = same thread, queue/executor = async).
- **Endpoints**: transformer, filter, router, splitter, aggregator, service activator (calls your bean).
- **Channel adapters / gateways**: inbound (poll SFTP, consume JMS) and outbound (write file, send to Kafka).

### The SFTP flow
\`\`\`java
@Bean
IntegrationFlow importFlow(SessionFactory<SftpClient.DirEntry> sftp, KafkaTemplate<String, String> kafka) {
    return IntegrationFlow
        .from(Sftp.inboundAdapter(sftp).remoteDirectory("/outbox").localDirectory(new File("/tmp/in")),
              e -> e.poller(Pollers.fixedDelay(Duration.ofMinutes(1))))
        .split(Files.splitter().markers(false))       // one message per line
        .transform(CsvToJson::convert)
        .<String, String>route(json -> json.contains("\\"type\\":\\"refund\\"") ? "refunds" : "orders",
              r -> r.channelMapping("refunds", "refundChannel").channelMapping("orders", "orderChannel"))
        .get();
}
\`\`\`
(Each routed channel then has a flow ending in \`Kafka.outboundChannelAdapter(kafka)\`.)

### When to use it
- File drops, FTP/SFTP, mail, legacy JMS: lots of protocol plumbing.
- Lightweight in-process pipelines with error channels and retries.

### When not
- Simple event publishing/consuming → Spring Kafka directly.
- Broker-agnostic event apps → Spring Cloud Stream (built on Spring Integration).
- Very large integration estates → a dedicated integration platform or Camel.`,
    pitfalls: [
      'Using it for trivial flows where it adds indirection.',
      'Forgetting idempotency when files are re-polled (use metadata stores and accept-once filters).',
      'Ignoring the error channel, so failures disappear.',
    ],
    followUps: [
      ['How does Spring Integration avoid processing the same file twice?', 'With filters backed by a MetadataStore (e.g. persistent accept-once filters), ideally a shared store such as Redis or JDBC in a cluster.'],
      ['How is it related to Spring Cloud Stream?', 'Spring Cloud Stream builds on Spring Integration and Spring Messaging to bind functions to brokers (Kafka, RabbitMQ) with minimal code.'],
    ],
    why: 'Asked in integration-heavy roles (banking, insurance, retail); knowing when not to use it matters as much as the API.',
  },
  {
    id: 'spring-64',
    title: 'Spring Cloud Gateway: Routes, Predicates and Filters',
    difficulty: 'Solid',
    tags: ['Spring Cloud Gateway', 'API gateway', 'Microservices'],
    scenario:
      'Your company exposes six microservices to a mobile app. You need one entry point that routes /orders/** and /users/** to the right services, checks JWTs, rate-limits per user and adds a correlation id.',
    question: 'How does Spring Cloud Gateway work, and how would you configure these requirements?',
    points: [
      'A route has an id, a destination URI, predicates (when it matches: path, host, header, method) and filters (what to change: headers, path, retries, rate limits).',
      'The classic gateway runs on WebFlux and Netty (non-blocking); a Spring MVC variant exists since 2023 for teams on the servlet stack.',
      'Cross-cutting concerns go in global filters or default-filters: JWT validation via Spring Security’s resource server, RequestRateLimiter with Redis, correlation ids.',
      'Keep business logic out of the gateway, set timeouts and circuit breakers per route, and scale it like any critical service.',
    ],
    answer: `### Concepts
- **Route** = id + uri + predicates + filters.
- **Predicates**: \`Path=/orders/**\`, \`Method=GET\`, \`Header=X-Version, 2\`, \`Host=api.shop.com\`.
- **Filters**: \`StripPrefix\`, \`RewritePath\`, \`AddRequestHeader\`, \`Retry\`, \`CircuitBreaker\`, \`RequestRateLimiter\`.

### Configuration
\`\`\`yaml
spring:
  cloud:
    gateway:
      default-filters:
        - name: RequestRateLimiter
          args:
            redis-rate-limiter.replenishRate: 10
            redis-rate-limiter.burstCapacity: 20
            key-resolver: "#{@userKeyResolver}"
      routes:
        - id: orders
          uri: http://orders:8080
          predicates: [ "Path=/orders/**" ]
          filters:
            - name: CircuitBreaker
              args: { name: orders, fallbackUri: "forward:/fallback/orders" }
        - id: users
          uri: http://users:8080
          predicates: [ "Path=/users/**" ]
\`\`\`
(Newer versions also accept these under \`spring.cloud.gateway.server.webflux.*\`.)

### Auth
- \`spring-boot-starter-oauth2-resource-server\` validates JWTs at the gateway; pass identity downstream (the token itself or trusted headers).

### Correlation ids
- Micrometer Tracing adds and forwards trace headers; or a small \`GlobalFilter\` adding \`X-Request-Id\`.

### Operational advice
- Per-route timeouts (\`response-timeout\`) shorter than client timeouts.
- No blocking calls in WebFlux filters.
- Gateway is a single choke point: multiple replicas, autoscaling, careful retries (only idempotent methods).`,
    pitfalls: [
      'Putting business logic or aggregation into the gateway.',
      'Blocking calls inside reactive filters.',
      'Retrying POSTs at the gateway and creating duplicates.',
    ],
    followUps: [
      ['How does the rate limiter decide the key?', 'A KeyResolver bean returns the key per request, such as the user id from the JWT, falling back to IP; Redis tracks the token bucket per key.'],
      ['Gateway vs Kubernetes Ingress or a cloud API gateway?', 'Ingress handles basic routing and TLS; a cloud gateway adds managed auth and quotas; Spring Cloud Gateway fits when you want custom Java filters inside your platform.'],
    ],
    why: 'API gateways are central to microservices; Spring Cloud Gateway is the default choice in Spring shops.',
  },
  ...SPRING_LIVE,
]);
