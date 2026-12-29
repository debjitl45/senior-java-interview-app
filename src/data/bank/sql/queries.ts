import type { Authored } from '../author';

/** The queries panels ask you to write on the spot. */
export const SQL_QUERIES: Authored[] = [
  {
    id: 'sql-1',
    title: 'The Second-Highest Salary, and Then the Nth',
    difficulty: 'Core',
    tags: ['SQL', 'Window functions'],
    scenario:
      'A shared editor, one table `employee(id, name, salary)`, and the most asked SQL question in India. Then the follow-up: “Two people share the top salary. Is your answer still right?”',
    question: 'Write a query for the second-highest salary, and make it work for the Nth and for ties.',
    points: [
      'Ask about ties first: “second-highest” usually means the second distinct value.',
      '`DENSE_RANK()` over salary descending, then keep rank 2. It handles ties and any N.',
      'The simple version: `MAX(salary)` below the overall maximum. Fine for second, clumsy for Nth.',
      '`LIMIT 1 OFFSET 1` without `DISTINCT` is wrong when two people share the top salary.',
    ],
    answer: `### Works for any N
\`\`\`sql
SELECT name, salary
FROM (
  SELECT name, salary,
         DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM employee
) t
WHERE rnk = 2;
\`\`\`
### Short versions
\`\`\`sql
SELECT MAX(salary) FROM employee
WHERE salary < (SELECT MAX(salary) FROM employee);      -- NULL if there is none

SELECT DISTINCT salary FROM employee
ORDER BY salary DESC LIMIT 1 OFFSET 1;                  -- no row if there is none
\`\`\`
### The three ranking functions on 90, 90, 80
| Function | Result |
|---|---|
| \`ROW_NUMBER\` | 1, 2, 3 |
| \`RANK\` | 1, 1, 3 |
| \`DENSE_RANK\` | 1, 1, 2 |

- With \`RANK\` and a tie at the top, rank 2 does not exist and you return nothing.`,
    pitfalls: [
      'Using `ROW_NUMBER` when ties should share a place.',
      'Filtering on the window function in the same `WHERE`: it isn’t calculated yet, so wrap it in a subquery.',
    ],
    followUps: [
      ['Why can’t you write `WHERE DENSE_RANK() ... = 2`?', 'Window functions run after WHERE and GROUP BY. Use a subquery or CTE (some databases offer `QUALIFY`).'],
      ['How would an index help?', 'With an index on salary the database reads the top values straight from the end of the index instead of sorting the table.'],
    ],
    why: 'It is a warm-up almost everyone has practised, so the tie question is the real one.',
  },
  {
    id: 'sql-2',
    title: 'Top Three Earners in Every Department',
    difficulty: 'Solid',
    tags: ['SQL', 'Window functions'],
    scenario:
      '“Good. Now not for the company, but for each department. And show departments that have fewer than three people as well.”',
    question: 'How do you get the top N rows per group?',
    points: [
      '`PARTITION BY department_id` restarts the ranking in each department.',
      'Filter the rank outside, in a subquery or CTE.',
      'Choose the function by the business rule: `ROW_NUMBER` for exactly three rows, `DENSE_RANK` for the top three salaries including ties.',
      'Departments with fewer people just return fewer rows. To show empty departments, start from `department` with a LEFT JOIN.',
    ],
    answer: `\`\`\`sql
WITH ranked AS (
  SELECT e.*, DENSE_RANK() OVER (
           PARTITION BY department_id ORDER BY salary DESC) AS rnk
  FROM employee e
)
SELECT d.name AS department, r.name, r.salary
FROM department d
LEFT JOIN ranked r ON r.department_id = d.id AND r.rnk <= 3
ORDER BY d.name, r.salary DESC;
\`\`\`
- The rank test is in the \`ON\`, not in \`WHERE\`. In \`WHERE\` it would remove the empty departments again.

### Without window functions
\`\`\`sql
SELECT e.* FROM employee e
WHERE (SELECT COUNT(DISTINCT x.salary) FROM employee x
       WHERE x.department_id = e.department_id AND x.salary > e.salary) < 3;
\`\`\`
- “Fewer than three salaries are above mine.” Correct, but slow on big tables: the subquery runs for each row.

### Making it fast
- Index \`(department_id, salary DESC)\`: rows arrive already grouped and sorted.
- For a few departments and a huge table, a \`LATERAL\` join with \`LIMIT 3\` reads only the rows needed.`,
    pitfalls: [
      '`GROUP BY department_id` with `MAX(salary)`: it gives one row per group and cannot tell you who earns it.',
      'Putting a condition on the LEFT-joined table into WHERE, which quietly turns it into an INNER JOIN.',
    ],
    followUps: [
      ['How do you get each department’s highest-paid person only?', 'The same query with rank 1, or `DISTINCT ON (department_id)` in PostgreSQL.'],
      ['What if two people tie for third?', 'DENSE_RANK returns both, ROW_NUMBER picks one. Add a tie-breaker such as `id` so the pick is always the same.'],
    ],
    why: 'The most useful query pattern in real work: latest order per customer and last login per user are the same question.',
  },
  {
    id: 'sql-3',
    title: 'WHERE vs HAVING, and the Order a Query Really Runs',
    difficulty: 'Core',
    tags: ['SQL', 'Basics'],
    scenario:
      'A teammate writes `SELECT city, COUNT(*) AS c FROM orders WHERE COUNT(*) > 100 GROUP BY city` and asks why the database refuses. Then `WHERE c > 100` fails as well.',
    question: 'What is the difference between WHERE and HAVING, and in what order are the parts of a query evaluated?',
    points: [
      'WHERE filters rows before grouping. HAVING filters groups after the counts exist.',
      'Logical order: FROM and JOIN, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT.',
      'That explains the alias rule: `c` is made in SELECT, so WHERE cannot see it but ORDER BY can.',
      'Put every row condition in WHERE. Filtering earlier means fewer rows to group.',
    ],
    answer: `\`\`\`sql
SELECT city, COUNT(*) AS c
FROM orders
WHERE status = 'PAID'          -- rows
GROUP BY city
HAVING COUNT(*) > 100          -- groups
ORDER BY c DESC;
\`\`\`
### Logical order
1. \`FROM\` / \`JOIN\`: build the rows.
2. \`WHERE\`: drop rows.
3. \`GROUP BY\`: make groups.
4. \`HAVING\`: drop groups.
5. \`SELECT\`: calculate columns and window functions.
6. \`DISTINCT\`, \`ORDER BY\`, \`LIMIT\`.

- The optimiser may run it in another order, as long as the result is the same.

### The SELECT rule
- With \`GROUP BY city\`, SELECT may contain only \`city\` and aggregates.
- Old MySQL settings allowed other columns and returned a **random** value from the group. \`ONLY_FULL_GROUP_BY\` stops that.`,
    pitfalls: [
      'Putting `status = \'PAID\'` in HAVING: it groups everything first and then throws it away.',
      'Selecting a column that is neither grouped nor aggregated.',
    ],
    followUps: [
      ['Can you use HAVING without GROUP BY?', 'Yes. The whole result is one group, so `HAVING COUNT(*) > 10` returns one row or none.'],
      ['COUNT(*) vs COUNT(column)?', '`COUNT(*)` counts rows. `COUNT(column)` skips NULLs, and `COUNT(DISTINCT column)` counts different values.'],
    ],
    why: 'A one-minute question. The order of evaluation also explains half of the SQL errors people get.',
  },
  {
    id: 'sql-4',
    title: 'Find the Duplicates and Delete All but One',
    difficulty: 'Solid',
    tags: ['SQL', 'Data cleanup'],
    scenario:
      'A retry bug inserted some customers two or three times with the same email. You must keep the oldest row of each and make sure it cannot happen again.',
    question: 'How do you find and safely delete duplicate rows, and prevent new ones?',
    points: [
      'Find: `GROUP BY email HAVING COUNT(*) > 1`.',
      'Delete: number the copies with `ROW_NUMBER() OVER (PARTITION BY email ORDER BY created_at, id)` and delete every row above 1.',
      'First repoint the child rows (orders of the copies) to the row you keep.',
      'Prevent: a unique index on `LOWER(email)`, not only a check in Java.',
    ],
    answer: `### Find
\`\`\`sql
SELECT LOWER(email) AS email, COUNT(*) FROM customer
GROUP BY LOWER(email) HAVING COUNT(*) > 1;
\`\`\`
### Delete all but the oldest
\`\`\`sql
DELETE FROM customer WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (
             PARTITION BY LOWER(email) ORDER BY created_at, id) AS rn
    FROM customer) t
  WHERE rn > 1);
\`\`\`
### Do it safely
1. Run it as a \`SELECT\` first and look at the rows.
2. Back up those rows to a side table.
3. Move \`orders.customer_id\` from the copies to the kept row.
4. Delete in batches in a transaction.
5. Add the constraint:

\`\`\`sql
CREATE UNIQUE INDEX CONCURRENTLY ux_customer_email ON customer (LOWER(email));
\`\`\`
### Why the Java check was not enough
- Two requests both run \`existsByEmail\` → false, then both insert. Only the database sees both.
- Catch the unique violation and return the existing customer or a 409.`,
    pitfalls: [
      'Deleting with no backup and no dry run.',
      'Fixing the data but not the cause: next month they are back.',
    ],
    followUps: [
      ['How do you do this in Oracle?', 'The same `ROW_NUMBER` works, or the classic form: delete rows whose `rowid` is not the `MIN(rowid)` of their group.'],
      ['What if the table has 500 million rows?', 'Work in ranges of keys, commit each batch, and run it at a quiet time, or build a clean table and swap it.'],
    ],
    why: 'Interviewers want the query. The candidate who mentions child rows and the unique index gets the “has done this in production” tick.',
  },
  {
    id: 'sql-5',
    title: 'NULL: The Query That Returned Nothing',
    difficulty: 'Solid',
    tags: ['SQL', 'NULL'],
    scenario:
      '“Show users who are not banned”: `WHERE id NOT IN (SELECT user_id FROM ban)`. It worked for a year. Today it returns zero rows, for everybody.',
    question: 'How does NULL behave in SQL, and why did one row break this query?',
    points: [
      'NULL means unknown. Any comparison with it gives unknown, not true or false, and WHERE keeps only true.',
      'One `ban.user_id` is NULL. `id NOT IN (5, NULL)` means “not 5 and not unknown”, which is never true.',
      'Use `NOT EXISTS`: it has no such trap.',
      'Use `IS NULL`, `COALESCE` and NOT NULL constraints, and remember that aggregates skip NULLs.',
    ],
    answer: `### The fix
\`\`\`sql
SELECT u.* FROM users u
WHERE NOT EXISTS (SELECT 1 FROM ban b WHERE b.user_id = u.id);
\`\`\`
### Three-valued logic
| Expression | Result |
|---|---|
| \`NULL = NULL\` | unknown |
| \`NULL <> 5\` | unknown |
| \`NULL AND false\` | false |
| \`NULL OR true\` | true |

### Where it bites
- \`WHERE status <> 'CLOSED'\` drops rows with no status. Write \`status IS DISTINCT FROM 'CLOSED'\`, or add \`OR status IS NULL\`.
- \`AVG(rating)\` ignores unrated rows. \`AVG(COALESCE(rating, 0))\` counts them as zero. They answer different questions.
- \`SUM\` over no rows is NULL, not 0. In Java that becomes a null \`Long\` and then an NPE.
- A unique index allows many NULLs in PostgreSQL and MySQL.
- Oracle treats the empty string as NULL.`,
    pitfalls: [
      'Writing `= NULL`: it is never true.',
      'Using `NOT IN` with a subquery on a column that can be NULL.',
    ],
    followUps: [
      ['Does `IN` have the same problem?', 'It finds matches correctly. NULL only makes the non-matches unknown instead of false, and a WHERE treats both the same.'],
      ['How do NULLs sort?', 'It depends: last in ascending order in PostgreSQL and Oracle, first in MySQL. Say `NULLS LAST` where it is supported.'],
    ],
    why: 'The bug is silent, common and expensive. Explaining it calmly shows real SQL experience.',
  },
  {
    id: 'sql-6',
    title: 'Employees Who Earn More Than Their Manager',
    difficulty: 'Solid',
    tags: ['SQL', 'Self join'],
    scenario:
      'The table is `employee(id, name, salary, manager_id)`. “Who earns more than their own manager? And then show me the whole chain above Priya, up to the CEO.”',
    question: 'How do you query a table that refers to itself, for one level and for all levels?',
    points: [
      'One level is a self join: the same table twice with two aliases, one as the employee and one as the manager.',
      'An INNER join drops the CEO, who has no manager. Use a LEFT join if they must appear.',
      'All levels need a recursive CTE: start with Priya, then keep joining to the manager until there is none.',
      'Guard against cycles in bad data with a depth limit.',
    ],
    answer: `### One level
\`\`\`sql
SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employee e
JOIN employee m ON m.id = e.manager_id
WHERE e.salary > m.salary;
\`\`\`
### The whole chain
\`\`\`sql
WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 0 AS level
  FROM employee WHERE name = 'Priya'
  UNION ALL
  SELECT m.id, m.name, m.manager_id, c.level + 1
  FROM employee m
  JOIN chain c ON m.id = c.manager_id
  WHERE c.level < 50                       -- stops a cycle
)
SELECT level, name FROM chain ORDER BY level;
\`\`\`
- Turn the join around (\`m.manager_id = c.id\`) to list everyone **below** a manager.
- Oracle also has \`START WITH ... CONNECT BY PRIOR\`.

### If the tree is read all the time
| Model | Good at |
|---|---|
| Parent id | simple updates |
| Path (\`/1/7/42/\`) | “everything below” with a prefix search |
| Closure table (all pairs) | fast reads in both directions, more rows to maintain |`,
    pitfalls: [
      'Swapping the aliases, so the query finds managers who earn more than their staff.',
      'Loading the tree from Java one query per level.',
    ],
    followUps: [
      ['How do you find employees with no manager?', '`WHERE manager_id IS NULL`, not `= NULL`.'],
      ['How do you find managers with more than five reports?', 'Group by `manager_id`, `HAVING COUNT(*) > 5`, then join back for the names.'],
    ],
    why: 'The first part is a favourite in Oracle and bank rounds. The recursive part separates mid-level from senior.',
  },
  {
    id: 'sql-7',
    title: 'Running Totals and Month-Over-Month Growth',
    difficulty: 'Solid',
    tags: ['SQL', 'Window functions'],
    scenario:
      'The finance lead wants one table: month, revenue, revenue so far this year, and growth against last month. The current version runs four queries and joins them in Java.',
    question: 'How do window functions solve this, and how do they differ from GROUP BY?',
    points: [
      'GROUP BY collapses rows into one per group. A window function keeps every row and adds a value calculated from its neighbours.',
      'Running total: `SUM(revenue) OVER (PARTITION BY year ORDER BY month)`.',
      'Previous month: `LAG(revenue) OVER (ORDER BY month)`; growth is the difference divided by it.',
      'Protect the division with `NULLIF(prev, 0)`, and mind months with no rows.',
    ],
    answer: `\`\`\`sql
WITH m AS (
  SELECT DATE_TRUNC('month', paid_at) AS month, SUM(amount) AS revenue
  FROM payment WHERE status = 'SUCCESS'
  GROUP BY 1
)
SELECT month, revenue,
       SUM(revenue) OVER (PARTITION BY EXTRACT(YEAR FROM month) ORDER BY month) AS ytd,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month))
             / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 1) AS growth_pct
FROM m ORDER BY month;
\`\`\`
### The family
| Function | Gives |
|---|---|
| \`LAG\` / \`LEAD\` | the row before / after |
| \`SUM\`, \`AVG ... OVER\` | running or moving values |
| \`ROW_NUMBER\`, \`RANK\`, \`NTILE\` | position |
| \`FIRST_VALUE\` | first in the window |

### A moving average
\`\`\`sql
AVG(revenue) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)
\`\`\`
- Say \`ROWS\`. The default frame is \`RANGE\`, which treats equal sort values as one step and can surprise you.

### Missing months
- If March has no payments, LAG compares April with February. Join to a generated list of months first.`,
    pitfalls: [
      'Comparing with the previous **row** and calling it the previous **month**.',
      'Integer division: `(5 - 4) / 4` is 0. Multiply by `100.0` first.',
    ],
    followUps: [
      ['Are window functions slow?', 'They need sorted rows. An index in the partition and order columns avoids the sort, and grouping first keeps the input small.'],
      ['Can you filter on a window result?', 'Not in WHERE. Put it in a CTE and filter outside.'],
    ],
    why: 'Reports live on this. Many candidates know GROUP BY; few can explain what a window adds.',
  },
  {
    id: 'sql-8',
    title: 'Whose Video Got the Most Comments?',
    difficulty: 'Core',
    tags: ['SQL', 'Joins'],
    scenario:
      'From a real-style Java backend round: tables `users`, `video(id, user_id, title)` and `comment(id, video_id, text)`. “Give me the name of the user whose video has the most comments.”',
    question: 'How do you build this query step by step, and what do you ask before writing it?',
    points: [
      'Ask: one video, or all videos of a user together? What about ties? Do deleted comments count?',
      'Count comments per video, then join to the video and its owner.',
      '`ORDER BY COUNT(*) DESC LIMIT 1` gives one row. For ties use `RANK()` and keep rank 1.',
      'Add an index on `comment(video_id)`, or keep a counter column if this page is hot.',
    ],
    answer: `### One winner
\`\`\`sql
SELECT u.name, v.title, COUNT(*) AS comments
FROM comment c
JOIN video v ON v.id = c.video_id
JOIN users u ON u.id = v.user_id
GROUP BY v.id, v.title, u.id, u.name
ORDER BY comments DESC
LIMIT 1;
\`\`\`
- Group by **ids**, not only names: two users can both be called Rahul.

### All winners when there is a tie
\`\`\`sql
WITH counted AS (
  SELECT video_id, COUNT(*) AS c, RANK() OVER (ORDER BY COUNT(*) DESC) AS rnk
  FROM comment GROUP BY video_id
)
SELECT u.name, v.title, t.c
FROM counted t JOIN video v ON v.id = t.video_id JOIN users u ON u.id = v.user_id
WHERE t.rnk = 1;
\`\`\`
### How to talk while writing
1. Say which table holds the thing you count: \`comment\`.
2. Join outwards to what must be shown.
3. Group, sort, limit.
4. Test it aloud with three rows, one of them a tie.

### At scale
- Counting billions of comments per request is wrong. Keep \`video.comment_count\`, updated by events, and rank from that.`,
    pitfalls: [
      'Grouping by the user’s name.',
      'Starting to type before asking about ties and “one video or all”.',
    ],
    followUps: [
      ['How do you include videos with no comments?', 'Start from `video`, LEFT JOIN `comment`, and use `COUNT(c.id)`, which is 0 for them. `COUNT(*)` would say 1.'],
      ['How do you get the top video per category?', 'Rank with `PARTITION BY category_id` and keep rank 1.'],
    ],
    why: 'Panels like small realistic schemas more than textbook tables. Your questions count as much as your SQL.',
  },
  {
    id: 'sql-9',
    title: 'Customers Who Never Placed an Order',
    difficulty: 'Core',
    tags: ['SQL', 'Joins'],
    scenario:
      'Marketing wants everyone who signed up but never bought anything. Three teammates write it three ways: LEFT JOIN, NOT EXISTS and NOT IN.',
    question: 'Which ways are there to find rows with no match, and which one would you ship?',
    points: [
      '`NOT EXISTS` says exactly what you mean and is safe with NULLs.',
      '`LEFT JOIN ... WHERE o.id IS NULL` is equivalent, and usually gets the same plan.',
      '`NOT IN (subquery)` returns nothing at all if the subquery contains a NULL.',
      'All of them need an index on `orders(customer_id)`.',
    ],
    answer: `\`\`\`sql
SELECT c.id, c.email FROM customer c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);

SELECT c.id, c.email FROM customer c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
\`\`\`
### “Never ordered this year”
\`\`\`sql
LEFT JOIN orders o ON o.customer_id = c.id AND o.created_at >= DATE '2026-01-01'
WHERE o.id IS NULL
\`\`\`
- The date goes in the \`ON\`. In \`WHERE\` it would fight with \`IS NULL\` and return no rows.

### Joins in one line each
| Join | Keeps |
|---|---|
| INNER | rows with a match on both sides |
| LEFT | all from the left, NULLs where there is no match |
| FULL | everything from both |
| CROSS | every combination |

- The database calls “no match” an **anti join**. You will see it in EXPLAIN.`,
    pitfalls: [
      'Testing `IS NULL` on a column that can be NULL anyway. Test the primary key.',
      'Joining to orders and adding DISTINCT to hide the repeated customers.',
    ],
    followUps: [
      ['How do you find customers with exactly one order?', 'Join, group by customer, `HAVING COUNT(*) = 1`.'],
      ['And customers who bought both A and B?', 'Two `EXISTS` conditions, or group with `HAVING COUNT(DISTINCT product) = 2` after filtering to A and B.'],
    ],
    why: 'Short, practical, and the ON-versus-WHERE detail catches many experienced people.',
  },
];
