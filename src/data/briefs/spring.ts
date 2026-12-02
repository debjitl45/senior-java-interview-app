import type { BriefMap } from './types';

export const SPRING_BRIEFS: BriefMap = {
  'spring-1': {
    points: [
      'Spring AOP wraps a bean in a proxy: a JDK dynamic proxy (interfaces) or a CGLIB subclass. Boot defaults to CGLIB.',
      'Advice runs only when a call goes through the proxy; this.method() hits the target directly, so @Transactional, @Async and @Cacheable are skipped.',
      'Fixes: move the method to another bean (cleanest), self-inject the proxy (@Lazy or ObjectProvider), or call AopContext.currentProxy() with exposeProxy.',
      'Or use AspectJ compile- or load-time weaving, which advises self-calls too.',
    ],
    followUps: [
      'Both are fast once JIT-compiled; CGLIB costs more at startup (class generation) and can’t proxy final classes or methods. The difference is tiny next to I/O.',
      'Spring AOT generates the proxy classes at build time and registers hints, so nothing is subclassed at runtime in the native image.',
    ],
  },
  'spring-2': {
    points: [
      'A BeanPostProcessor sees every bean after it is instantiated and its dependencies are injected.',
      'Before-initialization runs ahead of @PostConstruct and afterPropertiesSet; after-initialization runs after them and is where proxies (AOP) are returned.',
      'BPPs are created early, so beans they depend on are created too early and miss post-processing (“not eligible for auto-proxying”).',
      'Declare BPP @Bean methods static, keep dependencies minimal, and resolve collaborators lazily with ObjectProvider.',
    ],
    followUps: [
      'It runs once per bean definition; AutowiredAnnotationBeanPostProcessor uses it to find and cache @Autowired and @Value points instead of rescanning per instance.',
      'PriorityOrdered first, then Ordered, then the rest — by order value within each group, then registration order.',
    ],
  },
  'spring-3': {
    points: [
      'Since Boot 2.6 (so in Boot 3), spring.main.allow-circular-references is false, so cycles fail at startup.',
      'Spring used to break setter and field cycles with a 3-level cache: complete singletons, early references, and factories that can create early proxies.',
      'A half-built bean was handed out early, so its partner got a reference before initialization finished.',
      'Fix the design: extract the shared logic into a third bean, use events, or invert one dependency. @Lazy is only a stopgap.',
    ],
    followUps: [
      'Each constructor needs the other object fully built first, and no instance exists yet that could be exposed early.',
      'The @Async proxy is made by a post-processor without early-reference support, so the early raw bean differs from the final proxy and Spring fails startup.',
    ],
  },
  'spring-4': {
    points: [
      'Candidates are listed in META-INF/spring/…AutoConfiguration.imports and loaded by @EnableAutoConfiguration.',
      'Each is guarded by conditions such as @ConditionalOnClass, @ConditionalOnProperty and @ConditionalOnMissingBean.',
      'Your own configuration is processed first, so @ConditionalOnMissingBean backs off when you define the bean yourself.',
      'Order them with @AutoConfiguration(before/after); debug with --debug or the Actuator conditions report.',
    ],
    followUps: [
      'Reading annotations from bytecode avoids loading classes that may reference missing dependencies, and is cheaper.',
      'An autoconfigure module with conditional @AutoConfiguration classes in the imports file, plus a starter POM; test it with ApplicationContextRunner.',
      'A failing class-level condition skips the whole class and all its beans; on a @Bean method it skips only that bean.',
    ],
  },
  'spring-5': {
    points: [
      'Constructor injection makes dependencies explicit, allows final fields, and the object is valid once constructed.',
      'Field injection hides dependencies, can’t be final, and needs a container or reflection to test.',
      'Setter injection suits genuinely optional dependencies.',
      'Circular references are rejected by default since Boot 2.6, and constructor cycles never worked — fix the design.',
    ],
    followUps: [
      'Right after instantiation a factory for the bean went into the third cache, so another bean could inject an early reference before it finished.',
      'The early raw reference may differ from the final proxy, so one bean ends up holding an unproxied object — no transactions, no security.',
      'For optional or expensive dependencies that are rarely used — not to hide a design cycle.',
    ],
  },
  'spring-6': {
    points: [
      'Scopes: singleton (default), prototype, request, session, application, websocket.',
      'A shorter-lived bean injected into a singleton is resolved once, so the singleton keeps the same instance forever.',
      'Fixes: a scoped proxy (proxyMode = TARGET_CLASS), ObjectProvider/Provider, or @Lookup methods.',
      'Request and session scopes are bound to the request thread, so background threads can’t see them even through a proxy.',
    ],
    followUps: [
      'On every call the proxy asks the scope (e.g. RequestContextHolder) for the current instance, creating it if needed.',
      'The new thread doesn’t have the value — pass context explicitly or copy it with a TaskDecorator or context propagation.',
      'For lifecycles Spring doesn’t offer, such as per-tenant, per-job or per-conversation beans.',
    ],
  },
  'spring-7': {
    points: [
      'MVC: one thread per request, blocking code, easy to write and debug.',
      'WebFlux: a few event-loop threads, non-blocking end to end, with built-in backpressure.',
      'WebFlux costs: the whole stack must be non-blocking, stack traces are harder, and the learning curve is steep.',
      'With Java 21 virtual threads, MVC handles high concurrency cheaply; pick WebFlux for streaming and backpressure.',
    ],
    followUps: [
      'The consumer signals how much it can take so the producer slows down; virtual threads make blocking cheap but give no such signal.',
      'Keep them in the Reactor Context and enable automatic context propagation so ThreadLocals are restored; Security uses ReactiveSecurityContextHolder.',
      'Blocking inside synchronized (before JDK 24) or native frames; detect it with JFR’s VirtualThreadPinned events.',
    ],
  },
  'spring-8': {
    points: [
      'Prefer @ConfigurationProperties over scattered @Value: typed, grouped, immutable with constructor binding or records.',
      'Add @Validated and constraints so typos and missing values fail at startup.',
      'Precedence, high to low: command line, environment variables, external config files, packaged application.yml, defaults.',
      'Profiles switch environment-specific config; keep secrets out of the repo.',
    ],
    followUps: [
      'Different spellings bind to the same property: the env var MY_SERVICE_TIMEOUT maps to my-service.timeout.',
      'Beans are proxies; a refresh drops the cached instance and the next call rebuilds it. Risks: half-updated state and beans still holding old values.',
      'Generate metadata with spring-boot-configuration-processor and check Actuator’s /configprops and /env.',
    ],
  },
  'spring-9': {
    points: [
      'Centralise handling with @RestControllerAdvice and @ExceptionHandler.',
      'Return RFC 7807 Problem Details (ProblemDetail) with a stable error code and a trace id.',
      'Use honest statuses: 400 bad input, 401/403 auth, 404, 409 conflict, 422 business rule, 429, 5xx for server faults.',
      'Never leak stack traces or SQL — log details server-side under the trace id.',
    ],
    followUps: [
      '400 for malformed or invalid input; 422 when the request is well-formed but breaks a business rule.',
      'Treat codes as part of the contract: document them, never change a meaning, add new codes instead.',
      '429 and 503 (honour Retry-After) and other 5xx on idempotent calls are retryable; 4xx generally aren’t. A retryable flag helps.',
    ],
  },
  'spring-10': {
    points: [
      'A slow dependency holds threads until the whole service stalls — the cascade.',
      'Timeouts first, then bulkheads: a bounded pool per dependency so one can’t starve the others.',
      'A circuit breaker stops calling a failing dependency and fails fast; half-open probes test recovery.',
      'Retry only transient errors, with backoff, jitter and a cap; fallbacks degrade gracefully.',
    ],
    followUps: [
      'So the breaker counts one logical call and an open circuit stops retries; outside, retries would hammer a broken service.',
      'Bulkhead ≈ target throughput × p99 latency (Little’s law) plus headroom; breaker thresholds from the error rate that would breach the SLO.',
      'It can fail or overload too and spread the outage; fallbacks should be cheap and local.',
    ],
  },
  'spring-11': {
    points: [
      'Liveness: is the process healthy (restart if not). Readiness: can it serve traffic (take it out of the load balancer if not).',
      'Keep downstream dependencies out of liveness, or a database blip restarts every pod.',
      'Enable graceful shutdown so in-flight requests finish.',
      'Instrument with Micrometer — RED for endpoints, USE for pools, plus business metrics — and expose Actuator on a separate, secured port.',
    ],
    followUps: [
      'Endpoint removal propagates asynchronously; a short sleep keeps serving until load balancers stop sending traffic.',
      'Histogram buckets can be summed across instances to compute percentiles; per-instance percentiles can’t be averaged.',
      'When every pod shares the dependency — failing readiness would remove the whole service instead of degrading it.',
    ],
  },
  'spring-12': {
    points: [
      'Spring AOP is proxy-based: JDK proxies for interfaces, CGLIB subclasses otherwise.',
      'Only external calls through the proxy to public, non-final methods of Spring beans are advised.',
      'Self-invocation, private or final methods, and objects created with new are not advised.',
      'Move to AspectJ weaving when you need those, or constructor and field join points.',
    ],
    followUps: [
      'JDK proxies when the bean has interfaces and proxyTargetClass is false; Boot sets proxyTargetClass=true, so CGLIB by default.',
      'It weaves bytecode at class load, so it can advise self-calls, private methods, constructors, field access and non-Spring objects.',
      'AopUtils.isAopProxy / isCglibProxy, and cast to Advised to list its advisors.',
    ],
  },
  'spring-13': {
    points: [
      'Startup: load bean definitions → BeanFactoryPostProcessors edit them → register BeanPostProcessors → create singletons.',
      'Per bean: instantiate → inject → Aware callbacks → BPP before-init → @PostConstruct → BPP after-init (AOP proxies here).',
      'Lost proxies: beans created early, such as a BPP’s dependencies, miss later post-processors.',
      'Unresolved @Value: a non-static BeanFactoryPostProcessor @Bean forces its config class to be built before placeholders resolve.',
    ],
    followUps: [
      'Spring can call a static method without instantiating the configuration class, so that class is still processed normally.',
      'It checks whether any advisor’s pointcut matches the bean’s class or methods and, if so, wraps the bean in a proxy.',
      '@PostConstruct runs during bean creation; SmartLifecycle.start runs after the context is fully refreshed, ordered by phase, and supports stop.',
    ],
  },
  'spring-14': {
    points: [
      'Startup time goes to classloading, classpath scanning, reflection and proxies, connection pools, and JIT warm-up.',
      'Cheap wins first: lazy initialization, a trimmed classpath, narrower scanning, AppCDS or CRaC.',
      'Spring AOT precomputes bean definitions and generates code and hints at build time.',
      'Native images start in milliseconds with little memory, but build slowly, lose JIT peak performance and restrict reflection.',
    ],
    followUps: [
      'Everything reachable must be known at build time; reflection, proxies and resources need registered runtime hints.',
      'It archives parsed classes for reuse across runs, cutting class-loading time — Spring’s own init work remains.',
      'Long-running, high-throughput services, where JIT profile-guided optimisation gives better peak performance.',
    ],
  },
  'spring-15': {
    points: [
      'Publish a domain event instead of calling every downstream concern directly — the publisher doesn’t know its listeners.',
      '@EventListener is synchronous, on the same thread and in the same transaction, by default.',
      '@TransactionalEventListener(AFTER_COMMIT) runs only after a successful commit, so rolled-back work has no side effects.',
      'Events are in memory, not durable: use an outbox for work you can’t lose, and don’t use events when you need a result.',
    ],
    followUps: [
      'The original transaction is finished, so writes need REQUIRES_NEW or they are never committed.',
      'A transactional outbox: write the event to a table in the same transaction and process it with a poller (or Spring Modulith’s registry).',
      'A TaskDecorator that copies MDC and the SecurityContext, or DelegatingSecurityContextAsyncTaskExecutor.',
    ],
  },
  'spring-16': {
    points: [
      'IoC: the container creates and wires objects instead of classes doing it themselves; DI is how dependencies are supplied.',
      'BeanFactory is the basic container and creates beans lazily.',
      'ApplicationContext adds eager singletons, events, i18n, resource loading, AOP and environment support.',
      'Use ApplicationContext in practice.',
    ],
    followUps: [
      'The recipe for a bean: class, scope, dependencies, init and destroy methods, lazy flag.',
      'Wiring and config errors appear at deploy time, not on the first user request.',
    ],
  },
  'spring-17': {
    points: [
      '@Service, @Repository and @Controller are all @Component — scanned and registered the same way.',
      '@Repository adds translation of persistence exceptions into DataAccessException.',
      '@Controller is picked up by Spring MVC as a request handler.',
      'Use the right one for readability, layering and targeted pointcuts.',
    ],
    followUps: [
      'It scans the base packages for classes annotated (or meta-annotated) with @Component, reading metadata with ASM.',
      'ArchUnit tests or Spring Modulith verify package dependencies in the build.',
    ],
  },
  'spring-18': {
    points: [
      '@Component for your own classes (scanned); @Bean for third-party classes or custom construction.',
      'In a full @Configuration class, CGLIB intercepts @Bean calls and returns the existing singleton.',
      'With proxyBeanMethods = false (lite mode), calling dataSource() twice really runs it twice — two pools.',
      'In lite mode, wire dependencies through @Bean method parameters.',
    ],
    followUps: [
      'No CGLIB subclass has to be generated, which keeps the image simpler and startup faster.',
      'For BeanFactoryPostProcessors and BeanPostProcessors, so they can be created without building the config class early.',
    ],
  },
  'spring-19': {
    points: [
      'Spring matches candidates by type first.',
      'With several candidates it uses @Qualifier, then @Primary, then the parameter or field name.',
      'Inject List<T> or Map<String, T> to get every candidate.',
      'Prefer constructor injection; use ObjectProvider for optional or lazy dependencies.',
    ],
    followUps: [
      'By @Order, Ordered or @Priority; otherwise registration order.',
      'Lazy lookup, getIfAvailable / getIfUnique, streaming all candidates, and no failure when there are several.',
    ],
  },
  'spring-20': {
    points: [
      'It combines @SpringBootConfiguration, @EnableAutoConfiguration and @ComponentScan.',
      'Scanning starts at the annotated class’s package and covers its sub-packages only.',
      'Controllers in a sibling package aren’t scanned, so their endpoints return 404.',
      'Fix: move the main class to the root package or set scanBasePackages.',
    ],
    followUps: [
      'Run with --debug for the condition evaluation report, or call Actuator’s /conditions.',
      '@SpringBootApplication(exclude = …) or the spring.autoconfigure.exclude property.',
    ],
  },
  'spring-21': {
    points: [
      '@RestController = @Controller + @ResponseBody.',
      'A @Controller return value is a view name; a @RestController return value is written to the body.',
      'HttpMessageConverters (Jackson for JSON) choose the format from the Accept header.',
      'Use ResponseEntity for status and headers, and return DTOs, not entities.',
    ],
    followUps: [
      'spring.jackson.* properties or a Jackson2ObjectMapperBuilderCustomizer bean — don’t replace the whole ObjectMapper.',
      'Spring answers 406 Not Acceptable (or 415 for an unsupported request body type).',
    ],
  },
  'spring-22': {
    points: [
      '@PathVariable identifies the resource: /orders/{id}.',
      '@RequestParam for filtering, sorting and paging: ?status=open&page=2.',
      '@RequestBody for the JSON payload of POST, PUT and PATCH.',
      'REST rules: nouns in paths, verbs from HTTP methods, @Valid on input.',
    ],
    followUps: [
      'From the page, size and sort query parameters, by PageableHandlerMethodArgumentResolver.',
      'ResponseEntity.created(uri).body(dto), building the URI with ServletUriComponentsBuilder.',
    ],
  },
  'spring-23': {
    points: [
      'Starters are dependency bundles with no code; they bring compatible libraries that trigger auto-configuration.',
      'Boot starts the embedded server (Tomcat by default) inside the application process.',
      'The executable jar nests dependency jars and uses a launcher with its own classloader.',
      'For containers, use layered jars so dependency layers cache well.',
    ],
    followUps: [
      'Exclude spring-boot-starter-tomcat from the web starter and add spring-boot-starter-undertow.',
      'A BOM of tested, compatible versions for hundreds of libraries.',
    ],
  },
  'spring-24': {
    points: [
      '@Valid on a @RequestBody triggers Bean Validation; failures throw MethodArgumentNotValidException → 400.',
      'Nested objects need @Valid on the field to cascade.',
      'Validating service-method parameters needs @Validated on the class (a method-validation proxy).',
      'Groups give different rules per operation; custom constraints use ConstraintValidator.',
    ],
    followUps: [
      'Handle MethodArgumentNotValidException in @RestControllerAdvice and return ProblemDetail with per-field errors.',
      'Use List<@Valid Item> (or @Valid on the list) so each element is validated.',
    ],
  },
  'spring-25': {
    points: [
      'Filters wrap the whole request before DispatcherServlet and know nothing about handlers.',
      'HandlerInterceptors run around controller calls and know which handler was chosen.',
      'AOP advises Spring bean methods at any layer.',
      'Correlation IDs, logging, CORS → filter; annotation-based endpoint auth → interceptor; timing and auditing services → AOP.',
    ],
    followUps: [
      'It’s a servlet filter chain (DelegatingFilterProxy → FilterChainProxy) with a fixed order, usually before your own filters.',
      'ContentCachingResponseWrapper with size limits, masking of sensitive fields, sampling — and never secrets.',
    ],
  },
  'spring-26': {
    points: [
      'readOnly = true is mostly an optimisation hint.',
      'Hibernate switches to manual flush and skips dirty checking and snapshots — less memory and CPU.',
      'The JDBC driver may mark the connection read-only, and some databases then reject writes.',
      'A routing DataSource can send it to a replica; it doesn’t guarantee that nothing writes.',
    ],
    followUps: [
      'A read right after a write may miss it; send read-after-write to the primary or keep the session sticky.',
      'Hibernate won’t flush on its own, so changes are dropped unless you flush explicitly.',
    ],
  },
  'spring-27': {
    points: [
      'Spring Data builds a proxy implementation of your interface at startup.',
      'Queries come from method names, @Query, Specifications or Querydsl, or custom fragments.',
      'Efficiency: projections, pagination, and fetch joins or entity graphs to avoid N+1.',
      '@Modifying bulk updates bypass the persistence context — clear it afterwards.',
    ],
    followUps: [
      'If the entity is new (null id or version) it persists; otherwise it merges, which may select first.',
      'For bulk operations, heavy reporting SQL, or hot paths where ORM overhead hurts.',
    ],
  },
  'spring-28': {
    points: [
      '@Async works through an AOP proxy that submits the call to an executor.',
      'Issue 1: self-invocation bypasses the proxy, so the method runs synchronously.',
      'Issue 2: void methods swallow exceptions — return CompletableFuture or set an AsyncUncaughtExceptionHandler.',
      'Configure a bounded executor (or virtual threads) rather than relying on defaults.',
    ],
    followUps: [
      'DelegatingSecurityContextAsyncTaskExecutor, or a TaskDecorator that copies the context.',
      'The rejection policy applies: by default a TaskRejectedException; CallerRunsPolicy runs it on the caller instead.',
    ],
  },
  'spring-29': {
    points: [
      'All @Scheduled tasks share a single thread by default, so one slow job delays the rest.',
      'Set spring.task.scheduling.pool.size or use virtual threads.',
      'Every instance runs the job — use ShedLock or a dedicated runner for once-only execution.',
      'Spring cron has six fields (with seconds); set the zone explicitly.',
    ],
    followUps: [
      'Each lock has lockAtMostFor; once it expires, another instance can take the job.',
      'For heavy or long batch work isolated from the service, with its own scaling, retries and history.',
    ],
  },
  'spring-30': {
    points: [
      'Boot uses SLF4J with Logback by default; levels are set in application.yml.',
      'Put a correlation or trace id into MDC in a filter and include it in the log pattern.',
      'MDC is ThreadLocal — copy it to async threads with a TaskDecorator.',
      'In production: structured JSON logs, sensible levels, no secrets.',
    ],
    followUps: [
      'Through W3C traceparent headers, added by Micrometer Tracing / OpenTelemetry on HTTP and messaging clients.',
      'POST a new level to Actuator’s /loggers endpoint.',
    ],
  },
  'spring-31': {
    points: [
      'RestTemplate is in maintenance; WebClient is reactive; RestClient (6.1) is the modern synchronous client.',
      'HTTP interfaces declare a client as an annotated Java interface backed by RestClient or WebClient.',
      'Every client needs connect and read timeouts, connection pooling, retries for idempotent calls only, and observability.',
      'Build clients from Boot’s builder so metrics and tracing are wired in.',
    ],
    followUps: [
      'Wrap the call with a Resilience4j CircuitBreaker (annotation or decorator), or add a client interceptor.',
      'block() ties up an event-loop thread and stalls every request it serves — it can even deadlock.',
    ],
  },
  'spring-32': {
    points: [
      'Write @AutoConfiguration classes guarded by @ConditionalOnClass, @ConditionalOnProperty and @ConditionalOnMissingBean.',
      '@ConditionalOnMissingBean lets users override your defaults.',
      'List them in the AutoConfiguration.imports file and order them with before/after.',
      'Ship an autoconfigure module plus a starter, tested with ApplicationContextRunner.',
    ],
    followUps: [
      'The conditions report (--debug or /actuator/conditions) shows each condition’s outcome.',
      'Give it properties, classes and user beans, start a lightweight context, and assert which beans exist.',
    ],
  },
  'spring-33': {
    points: [
      'A singleton bean is shared by every request thread.',
      'Request data in instance fields causes races and leaks one user’s data to another.',
      'Keep singletons stateless: pass request data as parameters; use thread-safe structures for shared caches.',
      'Catch it with review rules, static analysis and concurrency tests.',
    ],
    followUps: [
      'It’s created once at injection, so the singleton reuses one instance; use ObjectProvider or @Lookup for fresh ones.',
      'The injected proxy looks up the current request’s instance on every call.',
    ],
  },
  'spring-34': {
    points: [
      'server.shutdown=graceful with a timeout lets in-flight requests finish.',
      'Readiness goes down on shutdown; a preStop sleep lets endpoints be removed first.',
      'Liveness checks only the app itself; readiness checks whether it can serve.',
      'Use a startupProbe for slow starts so liveness doesn’t kill a booting app.',
    ],
    followUps: [
      'Publish AvailabilityChangeEvent with REFUSING_TRAFFIC, then ACCEPTING_TRAFFIC when warm-up ends.',
      'It updates the app’s liveness or readiness state, which the Actuator health probes report.',
    ],
  },
  'spring-35': {
    points: [
      'A plain @EventListener runs synchronously inside the publisher’s transaction.',
      'So emails go out for rolled-back orders, and a listener failure rolls back the order.',
      '@TransactionalEventListener(AFTER_COMMIT) runs only after a successful commit.',
      'Still missing: durability — a crash after commit loses the event. Use an outbox.',
    ],
    followUps: [
      'It writes event publications to a table in the same transaction, marks them done when listeners finish, and resubmits unfinished ones.',
      'The commit has already happened, so nothing rolls back; the error is only logged or propagated.',
    ],
  },
  'spring-36': {
    points: [
      'Kubernetes replaces Eureka (Services and DNS), Ribbon (kube-proxy), and often Config Server (ConfigMaps and Secrets).',
      'Hystrix and Zuul are retired — use Resilience4j and Spring Cloud Gateway.',
      'Still useful: Gateway, Resilience4j via Spring Cloud CircuitBreaker, Spring Cloud Stream.',
      'A service mesh can take over retries, mTLS and traffic shifting.',
    ],
    followUps: [
      'For long-lived HTTP/2 or gRPC connections that kube-proxy balances only per connection, or for zone-aware routing.',
      'Version config and roll it out like code — validated, canaried, and easy to roll back.',
    ],
  },
  'spring-37': {
    points: [
      '@Cacheable works through a proxy, so self-invocation skips the cache.',
      'The default key is all parameters — a timestamp parameter means a 0% hit rate.',
      'Leave the tenant id out of the key and tenants see each other’s data.',
      'Set TTL and size limits; prevent stampedes with sync = true or locking.',
    ],
    followUps: [
      'Use a shared cache such as Redis, or broadcast invalidations over pub/sub, plus short TTLs.',
      'When local hits save real latency on hot keys and brief staleness is acceptable.',
    ],
  },
  'spring-38': {
    points: [
      'If the retry advice sits inside the transaction, every attempt reuses the same failed, rollback-only transaction.',
      'Put retry outside and the transaction inside, so each attempt gets a new transaction.',
      'Retry only transient errors — deadlocks, optimistic-lock failures, timeouts — with backoff and jitter.',
      'Retried operations must be idempotent.',
    ],
    followUps: [
      'Retry inside the breaker so failed attempts are counted and an open circuit stops retries.',
      'Send an idempotency key so the provider returns the original result for duplicates.',
    ],
  },
  'spring-39': {
    points: [
      'A poison message that always fails blocks its partition if retried forever.',
      'DefaultErrorHandler retries with backoff, then publishes to a dead-letter topic.',
      'Non-blocking retries (@RetryableTopic) move failures to retry topics, at the cost of ordering.',
      'Commit after processing, keep consumers idempotent, and monitor and replay the DLT.',
    ],
    followUps: [
      'Fix the cause first, then republish in a controlled way to idempotent consumers, and track what was replayed.',
      'Each partition is read by at most one consumer in a group; concurrency above the partition count sits idle.',
    ],
  },
  'spring-40': {
    points: [
      'Tomcat → servlet filters → DispatcherServlet.',
      'HandlerMapping picks the controller method; interceptors’ preHandle run.',
      'HandlerAdapter calls it with argument resolvers (binding, validation); return value handlers write the response via message converters.',
      'Exceptions go to HandlerExceptionResolvers (@ExceptionHandler, @ControllerAdvice).',
    ],
    followUps: [
      'Implement HandlerMethodArgumentResolver and register it in WebMvcConfigurer.addArgumentResolvers.',
      'The controller returns DeferredResult or Callable, the servlet thread is released, and the response completes later.',
    ],
  },
  'spring-41': {
    points: [
      'Defining your own DataSource makes Boot’s auto-configuration back off.',
      'Two databases: a separate DataSource, EntityManagerFactory and TransactionManager for each.',
      'Primary plus replica: AbstractRoutingDataSource keyed on the read-only flag, wrapped in LazyConnectionDataSourceProxy.',
      'Transactions can’t span both, and replica lag affects reads right after writes.',
    ],
    followUps: [
      'It’s slow and complex, poorly supported by brokers and cloud databases, and the coordinator becomes a weak point — sagas and outboxes win.',
      'Integration tests with Testcontainers for primary and replica, asserting which database served each call.',
    ],
  },
  'spring-42': {
    points: [
      'There are only a few event-loop threads; blocking one stalls many requests.',
      'subscribeOn chooses the thread for subscription and the source; publishOn switches threads for what follows.',
      'Wrap unavoidable blocking calls: Mono.fromCallable(…).subscribeOn(Schedulers.boundedElastic()).',
      'Detect blocking calls in tests with BlockHound.',
    ],
    followUps: [
      'Keep it in the Reactor Context and enable automatic context propagation so MDC is restored on each thread.',
      'Streaming (SSE, WebSockets), real backpressure, and fully reactive pipelines.',
    ],
  },
  'spring-43': {
    points: [
      'Reactive Streams is demand-driven: the subscriber requests n items and the publisher sends at most n.',
      'Hot sources (events, ticks) can’t slow down.',
      'For those choose a strategy: bounded buffer, drop, keep latest, or error.',
      'For Kafka → DB, keep consumption pull-based with bounded concurrency (flatMap concurrency, limitRate).',
    ],
    followUps: [
      'It requests upstream in batches (e.g. 100) and replenishes after 75% are consumed.',
      'request-n frames carry demand across the network, so backpressure works end to end.',
    ],
  },
  'spring-44': {
    points: [
      'Open Session in View keeps the Hibernate session — and a DB connection — for the whole web request.',
      'Slow rendering or remote calls after the service returns keep holding connections, draining the pool.',
      'Disable spring.jpa.open-in-view and load what the view needs inside the service transaction.',
      'Also look for long transactions and remote calls made inside them.',
    ],
    followUps: [
      'Hikari pool metrics and leak detection, plus tracing spans around connection use.',
      'It logs a stack trace when a connection is held past a threshold — long use, not necessarily a true leak.',
    ],
  },
  'spring-45': {
    points: [
      'A Job has Steps; a chunk step reads, processes and writes in chunks, committing each chunk.',
      'JobRepository stores execution state, so a restart with the same parameters resumes after the last commit.',
      'Skip and retry policies handle bad records.',
      'Scale with multi-threaded steps, partitioning or remote chunking — and keep writers idempotent.',
    ],
    followUps: [
      'Partition when data splits cleanly into ranges and you want restart per partition; multi-thread for simple stateless readers.',
      'Balance commit overhead against rollback cost and memory — measure, often 100–1,000.',
    ],
  },
  'spring-46': {
    points: [
      'A modular monolith gives strong boundaries without the cost of a distributed system.',
      'Spring Modulith treats each direct sub-package as a module and hides its internal packages.',
      'ApplicationModules.verify() checks the boundaries in a test, and generates docs.',
      'Modules talk through application events, persisted by the event publication registry.',
    ],
    followUps: [
      'Its API and events are already the contract: swap in-process events for a broker and calls for HTTP.',
      'A read model fed by events, or a query module that calls each module’s API.',
    ],
  },
  'spring-47': {
    points: [
      'Imperative transactions are bound to the thread via ThreadLocal; reactive pipelines hop threads.',
      'Reactive transactions live in the subscriber’s Reactor Context (R2DBC with a ReactiveTransactionManager).',
      'JPA is blocking and thread-bound, so its writes escape the reactive transaction.',
      'Return the publisher from @Transactional methods; never subscribe manually inside them.',
    ],
    followUps: [
      'Cancellation travels upstream and the transaction rolls back by default.',
      'Context is immutable and tied to the subscription, so it follows the pipeline whatever thread runs it.',
    ],
  },
  'spring-48': {
    points: [
      'Refresh-scoped beans are proxies; a refresh drops the cached instance and the next call creates a new one.',
      'Hazards: in-flight calls, beans holding direct references to old instances, and updates that aren’t atomic across beans.',
      'Not everything can rebind — connection pools, for example.',
      'Alternatives: feature flags, rebinding @ConfigurationProperties, or a rolling restart.',
    ],
    followUps: [
      'Feature flags with percentage rollout, or a canary instance first.',
      'For structural settings such as pools, security or threading.',
    ],
  },
  'spring-49': {
    points: [
      'A proxy with TransactionInterceptor wraps the method.',
      'It takes a connection, turns off autocommit and binds it to the thread (TransactionSynchronizationManager).',
      'Inner calls find the thread-bound holder and join; propagation decides join, new or suspend.',
      'At the end it commits, or rolls back on runtime exceptions; a failing participant marks the whole transaction rollback-only.',
    ],
    followUps: [
      'It sets a savepoint; an inner failure rolls back to it while the outer transaction carries on.',
      'The outer method tries to commit a transaction that an inner participant already marked rollback-only.',
    ],
  },
  'spring-50': {
    points: [
      'prepareRefresh → obtainFreshBeanFactory (load definitions) → invokeBeanFactoryPostProcessors (edit definitions).',
      'registerBeanPostProcessors → onRefresh (web server) → finishBeanFactoryInitialization (singletons, AOP proxies) → finishRefresh.',
      'Beans created while BPPs are registered are “not eligible for full post-processing” — no proxies.',
      'A non-static BeanFactoryPostProcessor @Bean builds its config class early, before @Value placeholders resolve.',
    ],
    followUps: [
      'During invokeBeanFactoryPostProcessors, when ConfigurationClassPostProcessor parses configuration classes.',
      'Loading definitions and evaluating conditions happen at build time, so startup skips scanning and parsing.',
    ],
  },
  'spring-51': {
    points: [
      'Spring Framework: IoC container, AOP, transactions, MVC, data access.',
      'Boot adds auto-configuration, starters, an embedded server and opinionated defaults.',
      'Plus externalised configuration, Actuator, and executable jars.',
      'In one line: Boot assembles and configures the Framework for you.',
    ],
    followUps: [
      'The conditions report (--debug), or Actuator’s /conditions and /beans.',
      'For libraries, very constrained runtimes, or apps that need full manual control.',
    ],
  },
  'spring-52': {
    points: [
      '200 OK, 201 Created with Location, 204 No Content.',
      '400 bad input, 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict, 422 rule violation.',
      'In Spring: ResponseEntity, @ResponseStatus, or ProblemDetail from an @ExceptionHandler.',
      'Correct codes drive client logic, retries, caching and monitoring.',
    ],
    followUps: [
      '408, 429, 502, 503 and 504 — and 500 for idempotent requests — honouring Retry-After.',
      'type, title, status, detail and instance, plus your own properties.',
    ],
  },
  'spring-53': {
    points: [
      'CORS is enforced by the browser: a page from another origin can read a response only if the server allows it.',
      'Non-simple requests send an OPTIONS preflight first.',
      'Configure it once (CorsConfigurationSource) and enable it in Spring Security, which otherwise blocks preflights.',
      'List exact origins; never combine * with credentials.',
    ],
    followUps: [
      'GET, HEAD or POST with only safe headers and a form or plain-text content type.',
      'CORS relaxes the same-origin policy for reading responses; CSRF protection stops forged state-changing requests.',
    ],
  },
  'spring-54': {
    points: [
      'You declare an interface and Feign generates a proxy that builds and sends the HTTP calls.',
      'It’s in maintenance mode; HTTP interfaces on RestClient are the modern option.',
      'Production: timeouts, a custom ErrorDecoder, retries only for idempotent calls, sensible logging.',
      'Run it on a pooled HTTP client, not the default one.',
    ],
    followUps: [
      'Enable spring.cloud.openfeign.circuitbreaker and configure Resilience4j, with fallbacks.',
      'Translate annotations to @HttpExchange / @GetExchange, create clients with HttpServiceProxyFactory, and move error handling to the client.',
    ],
  },
  'spring-55': {
    points: [
      'A platform BOM pins versions; starters add observability, security, logging and resilience defaults.',
      'Every default must be overridable — teams adopt what doesn’t trap them.',
      'Drive adoption with docs, templates, OpenRewrite migrations and real support.',
      'Measure adoption, upgrade lag and incidents; avoid one giant starter.',
    ],
    followUps: [
      'Announce early, ship an OpenRewrite recipe, roll out in waves with a deadline, and track each service.',
      'Inner-source contributions, clear ownership, extension points and automated releases.',
    ],
  },
};
