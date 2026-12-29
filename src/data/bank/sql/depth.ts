import type { Authored } from '../author';

/** Beyond the first query: rewriting, modelling, procedures and races. */
export const SQL_DEPTH: Authored[] = [
  {
    id: 'sql-10',
    title: 'EXISTS, IN or JOIN?',
    difficulty: 'Solid',
    tags: ['SQL', 'Performance'],
    scenario:
      '“Customers with at least one paid order.” The JOIN version shows some customers five times, so someone added DISTINCT and the page got slow.',
    question: 'When do you use EXISTS, IN and JOIN, and why was DISTINCT the wrong fix?',
    points: [
      'Use JOIN when you need columns from both tables. Use EXISTS or IN when you only ask “is there one?”.',
      'A JOIN returns one row per match, so five orders means five rows. DISTINCT then sorts or hashes them all to undo that.',
      'EXISTS can stop at the first match. Modern optimisers turn IN and EXISTS into the same semi join.',
      'For the negative form, always choose NOT EXISTS.',
    ],
    answer: `\`\`\`sql
-- asks exactly the question
SELECT c.* FROM customer c
WHERE EXISTS (SELECT 1 FROM orders o
              WHERE o.customer_id = c.id AND o.status = 'PAID');
\`\`\`
### DISTINCT is a smell
- If you need it to remove duplicates that your own join made, the join is the wrong tool.
- It also hides bugs: a missing join condition multiplies rows, DISTINCT makes it look right, and \`SUM\` is still wrong.

### The double-count bug
\`\`\`sql
-- order has many items AND many payments
SELECT o.id, SUM(i.price), SUM(p.amount)
FROM orders o JOIN item i ON ... JOIN payment p ON ... GROUP BY o.id;
\`\`\`
- 3 items × 2 payments = 6 rows, so both sums are wrong. Aggregate each child table in its own subquery first, then join.

### Long IN lists from Java
- \`IN (?, ?, ... 5000 ids)\` is slow to parse and Oracle stops at 1,000 (65,535 in 23ai). Use an array parameter, a temp table or batches.`,
    pitfalls: [
      'Believing one of them is always faster. Check the plan.',
      'Adding DISTINCT to silence duplicates without asking where they come from.',
    ],
    followUps: [
      ['What is a correlated subquery?', 'One that uses a column of the outer query. Logically it runs once per outer row, though the optimiser often rewrites it as a join.'],
      ['SELECT 1 or SELECT * inside EXISTS?', 'No difference. The columns are never read.'],
    ],
    why: 'It reveals whether you think in sets or patch results until they look right.',
  },
  {
    id: 'sql-11',
    title: 'DELETE, TRUNCATE, DROP and UNION vs UNION ALL',
    difficulty: 'Core',
    tags: ['SQL', 'Basics'],
    scenario:
      '“Clear the staging table before each load.” One person uses DELETE and the load takes an hour. Another uses TRUNCATE and it fails, because another table refers to it.',
    question: 'What is the difference between DELETE, TRUNCATE and DROP? And between UNION and UNION ALL?',
    points: [
      'DELETE removes chosen rows one by one, fires triggers and can be rolled back.',
      'TRUNCATE empties the whole table by releasing its storage: very fast, no WHERE, and it takes a strong lock.',
      'DROP removes the table itself, with its indexes.',
      'UNION removes duplicates, which costs a sort or hash. UNION ALL just appends: use it unless you need the check.',
    ],
    answer: `### Compare
| | DELETE | TRUNCATE | DROP |
|---|---|---|---|
| Rows | some or all | all | table is gone |
| WHERE | yes | no | no |
| Speed on a big table | slow | instant | instant |
| Rollback | yes | PostgreSQL yes; MySQL and Oracle no | same as TRUNCATE |
| Row triggers | fire | don’t | don’t |
| Referenced by a foreign key | if the rows aren’t used | refused, or CASCADE | refused, or CASCADE |

- In Oracle and MySQL, TRUNCATE **commits** your open transaction. Never put it in the middle of one.

### Deleting millions of rows
- Delete in batches of a few thousand and commit each, or partition by month and drop the old partition.

### UNION ALL
\`\`\`sql
SELECT id, amount FROM payment_2025
UNION ALL
SELECT id, amount FROM payment_2026;
\`\`\`
- With \`UNION\`, two real payments with the same values become one and your total is wrong.`,
    pitfalls: [
      'Using UNION by habit: slower, and it may drop real rows.',
      'Expecting TRUNCATE to be undone everywhere.',
    ],
    followUps: [
      ['Does DELETE give the disk space back?', 'Not at once. PostgreSQL marks the rows dead and VACUUM reuses the space later; TRUNCATE frees it immediately.'],
      ['Does TRUNCATE reset the id counter?', 'MySQL does. PostgreSQL keeps it unless you add `RESTART IDENTITY`.'],
    ],
    why: 'A standard first-round question. The transaction detail is what experienced people add.',
  },
  {
    id: 'sql-12',
    title: 'Consecutive Login Days',
    difficulty: 'Hard',
    tags: ['SQL', 'Gaps and islands'],
    scenario:
      'The product team wants everyone with a streak of seven days or more. The table is `login(user_id, login_at)` with several logins a day.',
    question: 'How do you find runs of consecutive dates in SQL?',
    points: [
      'First make one row per user per day with `SELECT DISTINCT user_id, login_at::date`.',
      'The trick: date minus its row number is the same value for every day in one unbroken run.',
      'Group by the user and that value. Each group is one streak, and COUNT is its length.',
      'The pattern is called gaps and islands; it also finds outages, missing invoice numbers and free seats together.',
    ],
    answer: `\`\`\`sql
WITH days AS (
  SELECT DISTINCT user_id, login_at::date AS d FROM login
), marked AS (
  SELECT user_id, d,
         d - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY d))::int AS grp
  FROM days
)
SELECT user_id, MIN(d) AS from_day, MAX(d) AS to_day, COUNT(*) AS streak
FROM marked
GROUP BY user_id, grp
HAVING COUNT(*) >= 7;
\`\`\`
### Why it works
| day | row number | day - row number |
|---|---|---|
| 1 May | 1 | 30 Apr |
| 2 May | 2 | 30 Apr |
| 3 May | 3 | 30 Apr |
| 6 May | 4 | 2 May |

- As long as days follow each other, both sides grow by one and the difference stays.

### The other way: mark the start
\`\`\`sql
CASE WHEN d - LAG(d) OVER (PARTITION BY user_id ORDER BY d) = 1 THEN 0 ELSE 1 END AS starts
\`\`\`
- Then a running \`SUM(starts)\` numbers the islands. This works for gaps that are not exactly one day, such as sessions with 30 minutes between clicks.`,
    pitfalls: [
      'Forgetting DISTINCT: two logins on one day break the arithmetic.',
      'Using the server’s time zone for `::date`; a late-night login lands on the wrong day.',
    ],
    followUps: [
      ['How do you find missing invoice numbers?', 'Compare each number with `LEAD(number)`. Where the difference is more than one, everything between is missing.'],
      ['Would you run this for 50 million users per page view?', 'No. Keep the current streak on the user row and update it at login; use the query for back-filling and checks.'],
    ],
    why: 'The hardest question that still counts as “just SQL”. Even explaining the idea without perfect syntax scores well.',
  },
  {
    id: 'sql-13',
    title: 'Views and Materialized Views',
    difficulty: 'Solid',
    tags: ['SQL', 'Performance'],
    scenario:
      'A dashboard query joins nine tables and takes 14 seconds. “Put it in a view, views are fast,” says a teammate. It still takes 14 seconds.',
    question: 'What do a view and a materialized view give you, and when would you use neither?',
    points: [
      'A view is a saved query. It runs every time, so it adds no speed. It gives a stable name and hides columns.',
      'A materialized view stores the result. Reads are fast, but the data is as old as the last refresh.',
      'It needs a refresh plan: on a schedule, after a load, or incrementally where the database supports it.',
      'If it must be fresh and fast, keep a summary table updated by events instead.',
    ],
    answer: `\`\`\`sql
CREATE MATERIALIZED VIEW sales_by_city AS
SELECT city, DATE_TRUNC('day', paid_at) AS day, SUM(amount) AS total
FROM payment GROUP BY 1, 2;

CREATE UNIQUE INDEX ON sales_by_city (city, day);
REFRESH MATERIALIZED VIEW CONCURRENTLY sales_by_city;   -- readers aren't blocked
\`\`\`
- \`CONCURRENTLY\` (PostgreSQL) needs that unique index.

### Choosing
| Need | Use |
|---|---|
| Simpler queries, hiding a salary column | view |
| Heavy report, minutes old is fine | materialized view |
| Always current, read constantly | summary table updated by events |
| Analysts exploring freely | a warehouse, not your production database |

### Good to know
- Views nested five deep are hard to tune: nobody sees what really runs.
- Oracle can use a materialized view **automatically** for a normal query (query rewrite) and refresh only the changes (fast refresh).
- MySQL has no materialized views; people build a table and a scheduled job.`,
    pitfalls: [
      'Thinking a plain view caches anything.',
      'Not showing “as of 10:05” on the dashboard, so people report stale numbers as bugs.',
    ],
    followUps: [
      ['Can you update through a view?', 'Simple single-table views, yes. With joins or aggregates, no, unless you write an `INSTEAD OF` trigger.'],
      ['How is that different from a cache in Redis?', 'Same idea in another place. The view stays in the database, can be indexed and joined, and needs no extra code.'],
    ],
    why: 'It tests whether you know where the time actually goes, not whether you know the word.',
  },
  {
    id: 'sql-14',
    title: 'Stored Procedures and Triggers: Database or Java?',
    difficulty: 'Solid',
    tags: ['SQL', 'PL/SQL', 'Design'],
    scenario:
      'You join a bank where 400 PL/SQL procedures hold the business rules. A new architect says “move it all to Java”. A DBA says “over my dead body”.',
    question: 'When does logic belong in the database, and when in the application?',
    points: [
      'Close to the data wins when a job touches millions of rows: one set-based statement beats fetching rows over the network.',
      'Business rules that change often belong in Java: tests, reviews, versioning and debugging are easier there.',
      'Triggers run invisibly. Keep them for audit or safety nets, not for business flow.',
      'Don’t rewrite everything. Move a piece when you must change it, and compare both results before switching.',
    ],
    answer: `### Set-based beats loops
\`\`\`sql
-- fast: one statement, no rows leave the database
UPDATE account SET interest = balance * 0.04 / 365 WHERE status = 'ACTIVE';
\`\`\`
- In PL/SQL a row-by-row cursor switches between two engines on each row. \`BULK COLLECT\` and \`FORALL\` do it in blocks and can be many times faster.

### Trade-offs
| | Procedure | Java |
|---|---|---|
| Large data jobs | strong | network cost |
| Unit tests, tooling | weak | strong |
| Scaling | uses the database, the hardest part to scale | add pods |
| Changing the database product | rewrite | small change |

### Procedure, function, package
- A **function** returns a value and can be used in a query. A **procedure** does work and may have several outputs.
- An Oracle **package** groups them, with a public part and a private part.

### Calling one from Java
\`\`\`java
SimpleJdbcCall call = new SimpleJdbcCall(dataSource).withProcedureName("close_month");
Map<String, Object> out = call.execute(Map.of("p_month", month));
\`\`\`
### Triggers
- An insert that quietly updates four tables surprises the next developer, slows bulk loads and can loop.`,
    pitfalls: [
      '“Never use procedures” or “always use procedures”: both skip the reason.',
      'Having the same rule in Java and in a trigger, slightly different.',
    ],
    followUps: [
      ['What is a cursor?', 'A pointer to a query result that you read row by row. Needed sometimes, but a single set-based statement is nearly always faster.'],
      ['How do you test a procedure from a Java project?', 'Testcontainers with the real database, migrations that create the procedure, and a test that checks the rows after the call.'],
    ],
    why: 'Expected at Oracle, banks and telecoms. They want balance, because they live with both.',
  },
  {
    id: 'sql-15',
    title: 'Rewrite This Slow Query',
    difficulty: 'Hard',
    tags: ['SQL', 'Performance'],
    scenario:
      'The interviewer pastes a 40-second query: a subquery in SELECT, `WHERE YEAR(created_at) = 2026`, `LIKE \'%kumar%\'`, `SELECT *` and `OFFSET 200000`. “Talk me through it.”',
    question: 'How do you approach a slow query, and what is wrong with each part of this one?',
    points: [
      'Measure first: `EXPLAIN ANALYZE`, and look for the biggest gap between estimated and real rows, full scans and large sorts.',
      'A function on a column blocks a normal index: write a range instead of `YEAR(created_at)`.',
      'Replace the subquery per row with a join on a grouped subquery, or a window function.',
      '`LIKE \'%x%\'` can’t use a B-tree, `SELECT *` prevents index-only reads, and a big OFFSET reads and throws away every skipped row.',
    ],
    answer: `### Piece by piece
| Problem | Change to |
|---|---|
| \`YEAR(created_at) = 2026\` | \`created_at >= '2026-01-01' AND created_at < '2027-01-01'\` |
| \`(SELECT COUNT(*) FROM item WHERE order_id = o.id)\` | join to \`(SELECT order_id, COUNT(*) ... GROUP BY order_id)\` |
| \`LIKE '%kumar%'\` | trigram index, full-text search, or \`LIKE 'kumar%'\` |
| \`SELECT *\` | only the columns you show |
| \`OFFSET 200000\` | keyset: \`WHERE (created_at, id) < (:lastAt, :lastId)\` |
| \`phone = 98200...\` on a text column | pass a string: a type conversion disables the index |

### After
\`\`\`sql
SELECT o.id, o.created_at, o.total, COALESCE(i.items, 0) AS items
FROM orders o
LEFT JOIN (SELECT order_id, COUNT(*) AS items FROM item GROUP BY order_id) i ON i.order_id = o.id
WHERE o.customer_id = :c AND (o.created_at, o.id) < (:lastAt, :lastId)
ORDER BY o.created_at DESC, o.id DESC
LIMIT 20;
-- index: orders (customer_id, created_at DESC, id DESC)
\`\`\`
- For one page of 20 rows, a \`LATERAL\` count per row can be cheaper than grouping the whole item table. Check the plan with real data.

### The order of work
1. Reproduce it with real parameters.
2. Read the plan from the inside out.
3. Change **one** thing, measure again.
4. Only then add an index, and remember what it costs on every write.`,
    pitfalls: [
      'Adding five indexes and hoping.',
      'Tuning on a laptop with 1,000 rows, where every plan is fast.',
    ],
    followUps: [
      ['The query is fast in the tool and slow from Java. Why?', 'Different parameters or a generic plan for a prepared statement, a small fetch size, or a transaction waiting for a lock. Compare the plan the app really gets.'],
      ['What if statistics are old?', 'The optimiser guesses row counts wrongly and picks a bad join. Run ANALYZE, and check auto-analyze keeps up on large tables.'],
    ],
    why: 'A live review of one bad query says more about you than ten definitions.',
  },
  {
    id: 'sql-16',
    title: 'Design the Schema for a Food-Ordering App',
    difficulty: 'Solid',
    tags: ['SQL', 'Schema design'],
    scenario:
      '“You have ten minutes and a whiteboard. Restaurants, menus, orders, payments, delivery. Draw the tables, and tell me why.”',
    question: 'How do you design a relational schema in an interview?',
    points: [
      'Start with the nouns and how they relate: one-to-many gets a foreign key, many-to-many gets a join table.',
      'Copy the price and the name into `order_item`. The menu changes, a past order must not.',
      'Keep status changes in their own table, so you know when each happened.',
      'Then constraints and indexes from the main reads: a customer’s last orders, a restaurant’s open orders.',
    ],
    answer: `### The tables
\`\`\`sql
restaurant (id, name, city, is_open)
menu_item  (id, restaurant_id, name, price_paise, is_available)
customer   (id, phone UNIQUE, name)
address    (id, customer_id, line, lat, lng)

orders     (id, customer_id, restaurant_id, address_id, status,
            total_paise, created_at)
order_item (order_id, menu_item_id, name, price_paise, qty CHECK (qty > 0),
            PRIMARY KEY (order_id, menu_item_id))
order_event(id, order_id, status, at)
payment    (id, order_id, provider, provider_ref UNIQUE, status, amount_paise)
\`\`\`
### Decisions to say aloud
- **Snapshot** price, name and address: an invoice from May must not change in June.
- One order can have **several** payments: a failed one, a success and a refund.
- \`provider_ref UNIQUE\` makes a repeated webhook harmless.
- Money is whole paise. Times are UTC.

### Indexes from the reads
- \`orders (customer_id, created_at DESC)\`: my orders.
- \`orders (restaurant_id) WHERE status IN ('PLACED','COOKING')\`: the kitchen screen.

### What you leave out, and say so
- Live driver location changes every few seconds: not in this database.
- Search by dish and distance belongs in a search engine.`,
    pitfalls: [
      'Storing the items as a comma-separated string.',
      'Joining to today’s menu price for an old order.',
    ],
    followUps: [
      ['Third normal form in one sentence?', 'Every non-key column depends on the key, the whole key and nothing but the key.'],
      ['Where would you use a JSON column?', 'For data that varies and that you rarely filter on, such as a payment provider’s raw reply.'],
    ],
    why: 'Schema design comes up often at Oracle and product companies. They listen for the snapshot idea and for constraints.',
  },
  {
    id: 'sql-17',
    title: 'One Row per Day, One Column per Status',
    difficulty: 'Solid',
    tags: ['SQL', 'Aggregation'],
    scenario:
      'The operations team wants a daily table with columns for delivered, cancelled and refunded, plus the cancel rate. The current code runs one query per status.',
    question: 'How do you turn rows into columns, and calculate shares, in one pass?',
    points: [
      'Conditional aggregation: put a condition inside the aggregate, `COUNT(*) FILTER (WHERE status = \'CANCELLED\')`.',
      'The portable form is `SUM(CASE WHEN status = \'CANCELLED\' THEN 1 ELSE 0 END)`.',
      'One scan calculates every column, instead of one scan per status.',
      'The rate is cancelled divided by all, with `100.0 *` and `NULLIF` to avoid whole-number and zero division.',
    ],
    answer: `\`\`\`sql
SELECT created_at::date AS day,
       COUNT(*)                                          AS orders,
       COUNT(*) FILTER (WHERE status = 'DELIVERED')      AS delivered,
       COUNT(*) FILTER (WHERE status = 'CANCELLED')      AS cancelled,
       ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'CANCELLED')
             / NULLIF(COUNT(*), 0), 1)                   AS cancel_pct
FROM orders
WHERE created_at >= CURRENT_DATE - 30
GROUP BY 1 ORDER BY 1;
\`\`\`
### Portable version (MySQL, Oracle)
\`\`\`sql
SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled
\`\`\`
- \`COUNT(CASE WHEN ... THEN 1 END)\` works too: no ELSE means NULL, and COUNT skips NULLs. Writing \`ELSE 0\` with COUNT counts **every** row, a favourite trap.

### Share of the total
\`\`\`sql
100.0 * SUM(amount) / SUM(SUM(amount)) OVER () AS pct_of_total
\`\`\`
### Dynamic columns
- SQL needs the column list in advance. If statuses are not fixed, return rows and pivot in Java or the reporting tool. Oracle and SQL Server have a \`PIVOT\` keyword, with the same limit.`,
    pitfalls: [
      '`COUNT(CASE WHEN x THEN 1 ELSE 0 END)`: it counts all rows.',
      'Running one query per status: slower, and the numbers can disagree if data changes in between.',
    ],
    followUps: [
      ['How do you show days with no orders?', 'Generate the list of days (`generate_series`) and LEFT JOIN the counts to it.'],
      ['Would you add this to the orders database?', 'For a small table, yes. For heavy reporting, use a replica or a warehouse.'],
    ],
    why: 'Every dashboard needs it, and it is a quick way to see if you think in one pass.',
  },
  {
    id: 'sql-18',
    title: 'Insert or Update Without a Race',
    difficulty: 'Hard',
    tags: ['SQL', 'Concurrency'],
    scenario:
      'A page-view counter does `SELECT`, then `INSERT` or `UPDATE` from Java. Under load it throws duplicate key errors, and some views are lost.',
    question: 'How do you write a safe upsert, and why does check-then-act fail?',
    points: [
      'Two requests both see “no row” and both insert. Or both read 41 and both write 42, so one view is lost.',
      'Do it in one statement: `INSERT ... ON CONFLICT DO UPDATE` (PostgreSQL), `ON DUPLICATE KEY UPDATE` (MySQL), `MERGE` (Oracle, SQL Server).',
      'It relies on a unique key. Without one there is no conflict to detect.',
      'Let the database do the arithmetic: `views = page.views + 1`, not a value calculated in Java.',
    ],
    answer: `\`\`\`sql
INSERT INTO page (url, views) VALUES (:url, 1)
ON CONFLICT (url) DO UPDATE SET views = page.views + 1
RETURNING views;
\`\`\`
### Oracle
\`\`\`sql
MERGE INTO page p USING (SELECT :url AS url FROM dual) s ON (p.url = s.url)
WHEN MATCHED THEN UPDATE SET p.views = p.views + 1
WHEN NOT MATCHED THEN INSERT (url, views) VALUES (s.url, 1);
\`\`\`
- \`MERGE\` can still hit a duplicate key when two sessions insert at the same moment. Catch it and retry.

### The same idea elsewhere
- **Claim a coupon once**: \`UPDATE coupon SET used_by = :u WHERE code = :c AND used_by IS NULL\`, then check that one row changed.
- **Sell the last seat**: \`UPDATE stock SET qty = qty - 1 WHERE id = :id AND qty > 0\`.
- **Idempotent consumer**: insert the message id first with \`ON CONFLICT DO NOTHING\`. Zero rows means you have seen it.

### One hot row
- A celebrity page updated 5,000 times a second queues on one row lock. Count in memory or Redis and flush each second, or split the counter into several rows and sum them.`,
    pitfalls: [
      'Fixing the race with `synchronized`: it helps one pod out of ten.',
      'Reading a value into Java, adding one, and writing it back.',
    ],
    followUps: [
      ['Does a higher isolation level fix it?', 'SERIALIZABLE makes one of the two fail, so you must retry. A single atomic statement is simpler and faster.'],
      ['How do you upsert 100,000 rows?', 'Load them into a temp table with COPY or batches, then run one `INSERT ... SELECT ... ON CONFLICT`.'],
    ],
    why: 'A small task with a race inside. It connects SQL with concurrency, which is what senior rounds look for.',
  },
];
