# Backend checklist

For servers, APIs, workers, jobs, functions, databases and infrastructure. Database points cover any store: relational, document, key-value, search, cache. Account for every point; "does not apply" is a valid answer.

## C. Code and database

**Code architecture**
- C1 Layers: transport, business rules and data access sit where the project puts them. Rules are not scattered across handlers.
- C2 Boundaries: modules and services depend in the right direction. No cycles, no reaching into another module's tables or internals.
- C3 API design: names, methods, status codes, error shape, pagination and versioning match the rest of the API. Nothing internal leaks out.
- C4 Failure design: timeouts, retries with backoff, idempotency, and what happens when a dependency is down or a job dies halfway.
- C5 Configuration: environment values live in config, with safe defaults, and fail early when missing.
- C6 Operability: logs, metrics or traces where someone will need them to debug this, with enough context and no noise.
- C7 Fit: follows the project's conventions and does not bring a second way of doing the same thing.

**Database architecture**
- C8 Model: tables or documents match the domain. Right types (time zones, money, identifiers), nullability and defaults.
- C9 Integrity: primary, foreign and unique keys and checks enforce what the code assumes. Delete behaviour is deliberate.
- C10 Transactions: what must change together does. Right isolation, short, with no network calls inside.
- C11 Migrations: safe on a full table (locks, rewrites, backfills in batches), compatible with the version still running, reversible or with a stated way back. Order with the deploy is clear.

**Optimization** (the code and schema themselves; speed is part P)
- C12 Duplication: logic, queries, validation or types that already exist in the project. Search for them.
- C13 Dead weight: unused code, endpoints, columns, indexes, flags, dependencies. Leftovers of the old behaviour. Debug code.
- C14 Needless complexity: abstractions with one use, options nobody passes, conditions that cannot happen, code the framework, the database or an installed library already provides.
- C15 Redundant data: the same fact stored twice without a reason or a way to keep it in step. Several queries where one is enough.
- C16 Readability: misleading names, functions doing several things, comments that no longer match.

## P. Performance

Think with production sizes: the largest table, the busiest endpoint, the biggest customer. Read query plans only on a local or test database, and without executing statements that write. If you cannot measure, say what you assumed.

**Database**
- P1 Number of queries: N+1, queries in loops, lazy loading, repeated reads in one request.
- P2 Indexes: every new filter, join, sort and foreign key has a usable one, with columns in the right order. No unused or overlapping ones slowing writes.
- P3 Query shape: full scans, functions or casts that defeat an index, offset pagination over large tables, unbounded results, `SELECT *` on wide rows, expensive counts.
- P4 Writes and locks: batches instead of row by row, lock order, hot rows, long transactions.
- P5 Connections: pool size, leaks, connections held during slow work, serverless limits.

**Code**
- P6 Cost: algorithms that grow badly with input, repeated work, blocking calls on an event loop or request thread.
- P7 Concurrency: independent calls run in parallel, with a limit. No unbounded fan-out.
- P8 Memory: streams instead of loading whole files or tables. Caches and queues have limits.
- P9 Caching: the key includes everything that changes the result (user, tenant, language), with expiry, invalidation and protection against stampedes.
- P10 Payloads: response size, over-fetching, compression, serialisation cost.
- P11 Request or background: slow work moved to a job when the caller does not need the result. Cold starts.
