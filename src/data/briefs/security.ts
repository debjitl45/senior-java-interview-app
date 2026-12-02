import type { BriefMap } from './types';

export const SECURITY_BRIEFS: BriefMap = {
  'sec-1': {
    points: [
      'JWTs are self-contained and stateless — no lookup per request — but can’t be revoked before they expire.',
      'Sessions are a reference to server state — easy to revoke, but need shared storage.',
      'Design: a short-lived JWT access token (5–15 min) plus an opaque refresh token stored server-side, rotated on every use with reuse detection.',
      'Store tokens in httpOnly, Secure, SameSite cookies, and validate strictly: algorithm, issuer, audience, expiry.',
    ],
    followUps: [
      'Each refresh returns a new token and invalidates the old; if an old one is used again, someone copied it, so the whole token family is revoked.',
      'Cookies are sent automatically, so add SameSite plus a CSRF token or a custom header check.',
      'For a traditional server-rendered web app on one domain — simpler, and instant revocation.',
    ],
  },
  'sec-2': {
    points: [
      'OAuth2 is authorisation (delegated access); OIDC adds authentication — an ID token saying who the user is.',
      'Use Authorization Code + PKCE for every user-facing client, Client Credentials for services, Device Code for TVs and CLIs.',
      'Implicit and Resource Owner Password grants are deprecated — tokens in URLs, and apps handling passwords.',
      'PKCE replaces the client secret that public clients can’t keep; validate state, nonce, issuer and audience.',
    ],
    followUps: [
      'state ties the callback to the browser session (CSRF); nonce ties the ID token to the request, preventing replay of a stolen token.',
      'The app can read the user’s credentials and the user can’t verify the real login page; the system browser is safer and allows SSO.',
      'Use the system browser with PKCE, keep tokens in the OS keychain or keystore, and refresh with rotating refresh tokens.',
    ],
  },
  'sec-3': {
    points: [
      'Java deserialisation runs code while rebuilding objects, so attacker-controlled bytes can execute code.',
      'A gadget chain strings together existing classes already on your classpath — you can’t fix it by auditing your own code.',
      'Session restore: stop accepting serialised Java objects — use JSON with explicit DTOs, or sign the data.',
      'Jackson: disable default typing or use a strict allowlist of polymorphic types; add ObjectInputFilter as defence in depth.',
    ],
    followUps: [
      'New gadget chains keep being found in common libraries, so a denylist is always behind — only allowlists hold.',
      'It checks each class, plus array sizes, depth and reference counts, as the stream is read — before objects are fully built.',
      'It maps data onto predefined message types and never instantiates arbitrary classes, so there’s no gadget path.',
    ],
  },
  'sec-4': {
    points: [
      'SHA-256 is designed to be fast — GPUs try billions of guesses per second.',
      'A password hash needs a slow, tunable work factor, a per-user random salt, and ideally memory hardness.',
      'Argon2id is the first choice, then scrypt or bcrypt (72-byte limit), or PBKDF2 where compliance demands it.',
      'Migrate with no downtime: wrap old hashes (Argon2 over the SHA-256), and rehash on next successful login.',
    ],
    followUps: [
      'A secret added to every hash, kept outside the database (in a KMS or config), so a stolen database alone can’t be cracked.',
      'Benchmark on production hardware and pick memory and iterations that take roughly 100–500 ms per hash within capacity.',
      'Its algorithm only uses the first 72 bytes; long passphrases beyond that are cut — pre-hash or use Argon2.',
    ],
  },
  'sec-5': {
    points: [
      'Rules are matched top to bottom and the first match wins.',
      'A broad matcher (anyRequest().authenticated()) placed before /admin/** matched admin URLs first — that was the hole.',
      'Fail closed: deny by default, then allow explicitly; prefer method security close to the code.',
      'Authorise on data, not just role (IDOR), and verify with tests, not inspection.',
    ],
    followUps: [
      'A proxy enforces it, so self-invocation skips the check — same rule as @Transactional.',
      'Users access other users’ objects by changing an id; it’s easy to miss and hard to scan for, so it tops the list.',
      'Enumerate every mapped endpoint and assert each one has an explicit, tested access rule.',
    ],
  },
  'sec-6': {
    points: [
      'Committed config leaks through history, forks and logs, and has no rotation story.',
      'Environment variables leak via dumps, child processes and logs — only a small step up.',
      'Use a secrets manager (audited, access-controlled) with workload identity instead of a bootstrap secret.',
      'Prefer dynamic short-lived credentials and envelope encryption; scan commits and rotate immediately on leaks.',
    ],
    followUps: [
      'The platform proves who the workload is (service account token, cloud identity), so it needs no initial secret.',
      'Data is encrypted with data keys, which the KMS master key encrypts; the master key is used only inside the KMS and can’t be exported.',
      'Create a second credential, roll it out, switch over, then revoke the old one — or use dynamic credentials.',
    ],
  },
  'sec-7': {
    points: [
      'Risks: transitive dependencies, dependency confusion, typosquatting, build plugins, base images.',
      'Generate an SBOM per build, run continuous SCA scanning, and know what’s actually deployed where.',
      'Reduce risk: lock versions, use a private registry proxy, verify signatures.',
      'Have a process: owners, patch SLAs, and quick fleet-wide rebuilds.',
    ],
    followUps: [
      'A public package with your internal package’s name and a higher version gets picked; scope registries and pin internal names to your repo.',
      'Signed metadata about how and where the artefact was built — source, builder, steps — not just who signed it.',
      'Check reachability, document the analysis, and still patch on a normal schedule.',
    ],
  },
  'sec-8': {
    points: [
      'URL fetch = SSRF: the server fetches from inside the trust boundary (metadata service, internal APIs).',
      'Defend with an allowlist of destinations, resolving and checking IPs, no redirects, and network egress control.',
      'Display name = XSS: use context-aware output encoding, auto-escaping templates and a CSP.',
      'The recurring principle: allowlist what’s permitted instead of blocking what’s known bad.',
    ],
    followUps: [
      'The name resolves to a safe IP at check time and an internal one at fetch time; pin the resolved IP for the request.',
      'HTML body, attributes, JavaScript and URLs each need different escaping; using the wrong one still allows injection.',
      'default-src ‘self’, script-src with nonces or hashes, no unsafe-inline, plus frame-ancestors and report-uri.',
    ],
  },
  'sec-9': {
    points: [
      'The risk: every developer must remember WHERE tenant_id = ? — one miss leaks data.',
      'Models: database per tenant, schema per tenant, or a shared schema with a tenant column (often a hybrid).',
      'Make the filter non-optional: PostgreSQL row-level security plus a tenant context set on every connection.',
      'Verify with cross-tenant tests and detect with auditing.',
    ],
    followUps: [
      'Without it, the table owner bypasses RLS; FORCE applies the policies to the owner too.',
      'Pass it explicitly or with ScopedValue / context propagation — never rely on ThreadLocal leaking across threads.',
      'Copy its data to a new database, stream changes, switch routing, then verify and delete.',
    ],
  },
  'sec-10': {
    points: [
      'Capacity protection limits by client; abuse prevention (credential stuffing) limits by account and signals.',
      'Algorithms: fixed window (allows 2× bursts at the edges), sliding log, sliding window counter, token bucket.',
      'Distributed enforcement: Redis with atomic Lua scripts, plus local pre-checks.',
      'If the limiter fails: fail open for capacity limits, fail closed for security limits such as login.',
    ],
    followUps: [
      'A client can use the full limit at the end of one window and again at the start of the next.',
      'Watch global signals — failure rates, new devices, breached-password hits — and act per account.',
      'RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset and Retry-After; clients should back off accordingly.',
    ],
  },
  'sec-11': {
    points: [
      'Authentication: who are you? Authorization: what may you do?',
      '401 Unauthorized means not authenticated; 403 Forbidden means authenticated but not allowed.',
      '404 can hide a resource’s existence from unauthorised users.',
      'In Spring Security, filters authenticate into a principal, then authorization rules decide.',
    ],
    followUps: [
      'When revealing that the resource exists would leak information.',
      'It strengthens authentication by requiring a second factor.',
    ],
  },
  'sec-12': {
    points: [
      'TLS gives confidentiality, integrity and authentication of the server (optionally the client).',
      'TLS 1.3: one round-trip handshake with forward secrecy; certificates are checked for chain and hostname.',
      '“It’s inside the VPC” isn’t protection — zero trust encrypts internal traffic too.',
      'Disabling certificate validation allows man-in-the-middle; trust the right CA instead (Spring Boot SSL bundles).',
    ],
    followUps: [
      'Session keys come from ephemeral exchanges, so a stolen server key can’t decrypt past traffic.',
      'Configure keystores once as named bundles and reference them from servers and clients.',
    ],
  },
  'sec-13': {
    points: [
      '2021 list: broken access control, cryptographic failures, injection, insecure design, misconfiguration.',
      'Then: vulnerable components, authentication failures, integrity failures, logging and monitoring failures, SSRF.',
      'In Java: Spring Security with default deny, parameterised queries, encoding, dependency scanning.',
      'Present each as risk → example → prevention.',
    ],
    followUps: [
      'It was found in most tested applications — it’s easy to get wrong and hard to test automatically.',
      'Expose only health and info, put the rest on a separate port behind auth, and never expose heapdump or env publicly.',
    ],
  },
  'sec-14': {
    points: [
      'Types: stored, reflected and DOM-based XSS.',
      'Main defence: contextual output encoding (auto-escaping templates, React).',
      'When HTML is allowed, sanitise it with an allowlist sanitiser.',
      'Defence in depth: Content-Security-Policy and HttpOnly cookies.',
    ],
    followUps: [
      'The server generates a random nonce per response and only scripts carrying it may run.',
      'Data can be safe in one context and dangerous in another; encoding must happen at output, per context.',
    ],
  },
  'sec-15': {
    points: [
      'CSRF: another site makes the browser send a request, and the browser automatically attaches cookies.',
      'Protect any app authenticated by cookies; bearer-token APIs don’t need it.',
      'Defences: synchronizer tokens and SameSite cookies.',
      '“It breaks POSTs” means the client isn’t sending the token — fix the client, don’t disable protection.',
    ],
    followUps: [
      'The browser doesn’t attach the token automatically, so a forged request has no credentials.',
      'Subdomains count as the same site, so a compromised subdomain can send “same-site” requests.',
    ],
  },
  'sec-16': {
    points: [
      'Encoding (Base64) only changes representation — anyone can reverse it.',
      'Hashing is one-way; passwords need slow, salted hashes (Argon2id, bcrypt).',
      'Encryption is reversible with a key; HMAC adds integrity with a key.',
      'Fixes: hash passwords with Argon2id or bcrypt; encrypt sensitive data with AES-GCM and managed keys.',
    ],
    followUps: [
      'So guessing at scale becomes too slow to be practical.',
      'A salt is random per user and stored with the hash; a pepper is a secret shared across hashes, kept outside the DB.',
    ],
  },
  'sec-17': {
    points: [
      'Strict-Transport-Security forces HTTPS.',
      'Content-Security-Policy limits which scripts and resources load — mitigates XSS.',
      'X-Content-Type-Options: nosniff, and frame-ancestors / X-Frame-Options: DENY against clickjacking.',
      'Plus Referrer-Policy and Permissions-Policy; Spring Security sets sensible defaults, configurable in headers().',
    ],
    followUps: [
      'Browsers ship a built-in list of HSTS domains, so even the first visit uses HTTPS.',
      'Start in report-only mode, move inline scripts to files or nonces, then enforce.',
    ],
  },
  'sec-18': {
    points: [
      'Attacks: alg: none, algorithm confusion (HS256 verified with the public key as secret), kid injection, jku/x5u pointing elsewhere.',
      'Pin the allowed algorithms and verify the signature with trusted keys.',
      'Validate issuer, audience, expiry and not-before.',
      'Use a library, and remember a JWT is signed, not encrypted — no secrets inside.',
    ],
    followUps: [
      'The provider publishes current keys at a JWKS URL; services cache them and pick the key by kid, refreshing when an unknown kid appears.',
      'Otherwise a token issued for one app could be accepted by another app trusting the same provider.',
    ],
  },
  'sec-19': {
    points: [
      'The trade-off: JWTs are validated without calling the auth server, but can’t be revoked quickly.',
      'So access tokens live 5–15 minutes, and refresh tokens are revocable server-side.',
      'Rotate refresh tokens: each use issues a new one.',
      'For faster revocation, use introspection or deny lists; store tokens safely on clients.',
    ],
    followUps: [
      'If a refresh token that was already used shows up again, revoke the whole token family.',
      'When you need instant revocation or don’t want claims exposed to clients.',
    ],
  },
  'sec-20': {
    points: [
      'A shared static key can’t be rotated easily, can’t tell callers apart, and has no scopes.',
      'OAuth2 client credentials: each service has its own client id and secret and gets scoped tokens.',
      'mTLS with workload identity (SPIFFE) gives each service a certificate identity.',
      'Use cloud identity where possible — no long-lived shared secrets.',
    ],
    followUps: [
      'Pass the user’s token or a derived token downstream, so services can check both the caller and the user.',
      'Swap one token for another with a different audience or reduced scope when calling the next service.',
    ],
  },
  'sec-21': {
    points: [
      'The endpoint checks the user may call it, but not that they may access this object.',
      'It’s the most common API flaw because every id-taking endpoint needs its own check.',
      'Fix: scope queries by the principal (WHERE owner_id = :user) and centralise authorization checks.',
      'Test it: user A must not get user B’s objects.',
    ],
    followUps: [
      'A central policy layer or method security with object checks, plus automated tests for every endpoint.',
      'Usually 404, so you don’t reveal the object exists.',
    ],
  },
  'sec-22': {
    points: [
      'Path traversal: ../ in a filename escapes the intended directory.',
      'Normalise the path and check it’s still inside the base directory.',
      'Zip slip: archive entries with ../ paths — validate each entry the same way, and watch for zip bombs.',
      'Uploads: check content (not extension), use generated names, store outside the web root, and limit size.',
    ],
    followUps: [
      'It compares path components, so /data/user won’t match /data/user2 by accident.',
      'A signed, short-lived URL lets a client upload or download directly from storage without your credentials.',
    ],
  },
  'sec-23': {
    points: [
      'Never log passwords, tokens, full card numbers or sensitive personal data.',
      'Do log security events: logins, failures, permission changes — who, what, when, where.',
      'Prevent leaks with logging-specific DTOs and masking layouts or filters.',
      'Neutralise log injection (newlines) and restrict access and retention.',
    ],
    followUps: [
      'A custom converter or layout that masks patterns (tokens, cards) with regexes before writing.',
      'Audit logs are tamper-evident business records of who did what; application logs are for debugging.',
    ],
  },
  'sec-24': {
    points: [
      'Log4j 2 evaluated ${jndi:…} lookups inside logged messages.',
      'An attacker logged a string pointing to their LDAP server, and the JVM downloaded and ran their class.',
      'Severe because log4j sat everywhere, often as a transitive dependency, and logging user input is normal.',
      'Lessons: SBOMs to find it fast, the ability to patch and redeploy the whole fleet in hours, and egress filtering.',
    ],
    followUps: [
      'Scan the jars themselves (class files and hashes) with SCA tools, not just dependency manifests.',
      'Servers can’t reach the attacker’s server to fetch the payload, so the exploit fails.',
    ],
  },
  'sec-25': {
    points: [
      'XXE: an XML document defines an external entity that reads local files or calls internal URLs.',
      'Java parsers historically enable DTDs and external entities by default.',
      'Safe configuration: disallow DOCTYPE declarations, or disable external entities and DTD loading.',
      'Defence in depth: prefer JSON, and limit entity expansion (billion laughs).',
    ],
    followUps: [
      'Nested entities expand exponentially, so a tiny document exhausts memory.',
      'jdk.xml.entityExpansionLimit and related jdk.xml.* limits, plus FEATURE_SECURE_PROCESSING.',
    ],
  },
  'sec-26': {
    points: [
      'Problems: AES/ECB leaks patterns, and a hard-coded key is effectively public.',
      'Use authenticated encryption: AES-GCM with a random 12-byte nonce, never reused, optionally with associated data.',
      'Manage keys in a KMS with envelope encryption.',
      'Prefer a library such as Google Tink over hand-written crypto.',
    ],
    followUps: [
      'An attacker can XOR the two ciphertexts to learn plaintext and can forge authentication tags.',
      'Envelope encryption: re-encrypt only the data keys with the new master key, and re-encrypt rows lazily or in batches.',
    ],
  },
  'sec-27': {
    points: [
      'Comparing secrets byte by byte returns faster on the first mismatch, leaking how much matched.',
      'Use a constant-time comparison: MessageDigest.isEqual.',
      'Other leaks: user lookups (unknown user returns faster) and key lookups.',
      'Look secrets up by a non-secret prefix or id, and block replay attacks on webhooks too.',
    ],
    followUps: [
      'They sign a timestamp with the payload, and receivers reject old timestamps and repeated ids.',
      'Return the same message and take the same time for unknown users and wrong passwords.',
    ],
  },
  'sec-28': {
    points: [
      'Cookie attributes: HttpOnly, Secure, SameSite=Lax or Strict, narrow Path and Domain.',
      'Session fixation: regenerate the session id at login (Spring does by default).',
      'Expiry: an idle timeout plus an absolute timeout.',
      'Scale with shared session storage (Spring Session with Redis).',
    ],
    followUps: [
      'Track sessions per user (Spring Session’s indexed repository) and delete them all.',
      'Sessions — simpler and instantly revocable; JWTs fit APIs and many services better.',
    ],
  },
  'sec-29': {
    points: [
      'RBAC alone leads to role explosion.',
      'ABAC decides on attributes of subject, resource, action and environment.',
      'ReBAC decides on a graph of relationships (Google Zanzibar, OpenFGA).',
      'Externalise policy to an engine (OPA, Cedar) with a PEP/PDP split; in Spring, call it from method security.',
    ],
    followUps: [
      'Checks after a permission change must see that change; Zanzibar uses consistency tokens (zookies).',
      'Pre-filter by permission in the query (list the ids a user can see) or post-filter with paging, depending on data size.',
    ],
  },
  'sec-30': {
    points: [
      'Binding every field in the request to an entity lets attackers set fields like role or price.',
      'Prevent it with request DTOs per use case that hold only the editable fields.',
      'Check response DTOs too, so you don’t leak internal fields.',
      'Test that extra fields are ignored or rejected.',
    ],
    followUps: [
      'A separate endpoint and DTO, restricted to admins, with an audit log.',
      'They make small, explicit, immutable DTOs easy to write.',
    ],
  },
  'sec-31': {
    points: [
      'Zero trust: never trust a caller based on network location.',
      'Building blocks: strong workload identity, mTLS everywhere, service-level authorization policies.',
      'Propagate the end user’s context and give each service least-privilege data access.',
      'Roll out gradually with segmentation, so one compromised service can’t pivot freely.',
    ],
    followUps: [
      'Node and workload attestation check platform facts (Kubernetes service account, cloud metadata) before issuing an identity.',
      'Put a signed token or identity claims in message headers, validated by consumers.',
    ],
  },
  'sec-32': {
    points: [
      'Four questions: what are we building, what can go wrong, what will we do about it, did we do a good job?',
      'Draw the data flows and trust boundaries.',
      'STRIDE: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.',
      'For instant payouts: account takeover, limits, a cooling-off period for new payees, and audit trails.',
    ],
    followUps: [
      'Score likelihood and impact on a risk matrix and fix the highest first.',
      'On significant design changes, and periodically (say yearly).',
    ],
  },
  'sec-33': {
    points: [
      'Public clients (SPAs, mobile) can’t keep secrets.',
      'The implicit flow is deprecated; use authorization code + PKCE (code_verifier and code_challenge).',
      'In browsers, the BFF pattern is best: a backend acts as the confidential client and keeps tokens in HttpOnly, Secure, SameSite cookies.',
      'On mobile, use the system browser and the secure keystore.',
    ],
    followUps: [
      'The code is useless without the original verifier, which never left the app.',
      'It binds tokens to a client key pair, so a stolen token can’t be used without the private key.',
    ],
  },
  'sec-34': {
    points: [
      'ReDoS: nested quantifiers backtrack exponentially when input almost matches and then fails.',
      'Fix regexes: avoid nested quantifiers, use possessive or atomic groups, limit input length before matching.',
      'Other vectors: zip bombs, huge JSON or XML, deep nesting, expensive queries.',
      'General defences: size limits, timeouts, pagination, and cost limits.',
    ],
    followUps: [
      'It uses automata without backtracking, guaranteeing linear time.',
      'Limit query complexity and page size, add timeouts, and rate-limit by cost.',
    ],
  },
  'sec-35': {
    points: [
      'Image: minimal or distroless, non-root user, scanned, signed.',
      'Runtime: read-only root filesystem, no privilege escalation, drop capabilities, seccomp.',
      'Secrets as mounted files, not environment variables.',
      'Network policies, least-privilege service accounts, and the app’s own security settings.',
    ],
    followUps: [
      'They validate or modify pods at creation (Pod Security Admission, Kyverno, Gatekeeper) and reject non-compliant ones.',
      'Write it to a mounted writable volume via jcmd from an ephemeral debug container, or with JVM flags.',
    ],
  },
  'sec-36': {
    points: [
      'Key format: a recognisable prefix, a public key id, and a random secret.',
      'Store only a hash of the secret, compared in constant time; show the key once.',
      'Give keys scopes, rate limits and expiry.',
      'Support rotation without downtime (two active keys) and secret scanning.',
    ],
    followUps: [
      'API keys are long random values with high entropy, so brute force is hopeless even with a fast hash.',
      'Revoke it automatically, notify the owner, and check logs for misuse.',
    ],
  },
  'sec-37': {
    points: [
      'Disk or TDE encryption doesn’t protect against application or database-user access.',
      'Encrypt sensitive fields in the application with AES-GCM and managed keys.',
      'For exact-match search, store a blind index: an HMAC of the value under a separate key.',
      'Truncating the index reduces leakage; it supports equality only.',
    ],
    followUps: [
      'Store a separate blind index of just the last four digits.',
      'Compute a new index under the new key alongside the old, backfill, switch queries, then drop the old.',
    ],
  },
  'sec-38': {
    points: [
      'Least privilege: each component gets only the permissions it needs.',
      'Use separate database users: a migration user for DDL and a runtime user for DML.',
      'Defence in depth: independent layers so one failure isn’t fatal.',
      'Mindset: assume some control will fail.',
    ],
    followUps: [
      'Give Flyway its own credentials (spring.flyway.user) and the app the restricted DataSource user.',
      'Elevated access granted temporarily, on approval, and automatically revoked.',
    ],
  },
  'sec-39': {
    points: [
      'From weakest to strongest: SMS codes, TOTP apps, push approval (beware MFA fatigue), FIDO2/WebAuthn.',
      'WebAuthn creates a key pair per site, bound to the origin, so phishing sites can’t use it.',
      'Passkeys are synced WebAuthn credentials that can replace passwords.',
      'In Java, use a WebAuthn library (e.g. Yubico’s, or Spring Security’s support).',
    ],
    followUps: [
      'The browser binds the credential to the site’s domain, so a look-alike domain can’t request it.',
      'Several registered passkeys, recovery codes, and strong identity checks for recovery.',
    ],
  },
  'sec-40': {
    points: [
      'Per-IP limits fail because attackers rotate residential proxies.',
      'Layers: breached-password checks, bot detection, limits on several dimensions (account, device, IP).',
      'Risk-based authentication steps up with MFA when signals look unusual.',
      'Protect after login too — new device alerts, sensitive-action re-auth — and detect and respond.',
    ],
    followUps: [
      'You send only the first five characters of the password’s SHA-1 hash and compare the returned suffixes locally.',
      'Track ATO incidents, stuffing attempts blocked, false positives and login success rates.',
    ],
  },
};
