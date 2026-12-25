@@ sx-joins | SQL joins: inner, outer, self and anti joins | viz=dbjoin
#why
Joins are the single most tested SQL topic. Interviewers ask you to explain each type, then write one live: "customers who never ordered", "employees who earn more than their manager", "why did my row count double?".
#model
A join **pairs up rows from two lists** using a rule. An inner join keeps only the pairs that found a partner. A left join keeps **everyone from the left list**, with an empty seat (NULLs) where no partner turned up. If someone on the right matches twice, the left row appears twice: that's where surprise duplicates come from.
#body
### The sample tables

```sql
users(id, name)            orders(id, user_id, total)
1 Asha                     10  1  500
2 Ravi                     11  1  150
3 Meera                    12  3  200
                           13  9   75   -- user 9 doesn't exist
```

### The join types

| Join | Keeps | Rows here |
|---|---|---|
| `INNER JOIN` | Only matching pairs | Asha×2, Meera = 3 |
| `LEFT JOIN` | Every left row; NULLs if no match | Asha×2, Ravi (NULL), Meera = 4 |
| `RIGHT JOIN` | Every right row | Asha×2, Meera, (NULL, order 13) = 4 |
| `FULL OUTER JOIN` | Every row from both sides | 5 |
| `CROSS JOIN` | Every combination | 3 × 4 = 12 |

MySQL has no `FULL OUTER JOIN`: use a `LEFT JOIN ... UNION ... RIGHT JOIN`.

### Filters in ON versus WHERE

```sql
-- Keeps every user; only joins their big orders
SELECT u.name, o.total
FROM users u LEFT JOIN orders o ON o.user_id = u.id AND o.total > 300;

-- Turns the LEFT JOIN into an INNER JOIN: Ravi disappears
SELECT u.name, o.total
FROM users u LEFT JOIN orders o ON o.user_id = u.id
WHERE o.total > 300;
```

A condition on the **right table** of a left join belongs in `ON`, unless you mean to drop the unmatched rows.

### Anti join: rows with no match

```sql
-- Users who never ordered
SELECT u.name FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL;

SELECT u.name FROM users u
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);
```

Avoid `WHERE id NOT IN (SELECT user_id FROM orders)`: if any `user_id` is NULL, the whole result is empty.

### Semi join: rows with at least one match

```sql
SELECT u.name FROM users u
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);
```

A plain join would repeat Asha twice; `EXISTS` returns each user once.

### Self join

```sql
-- Employees who earn more than their manager
SELECT e.name
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;
```

### Why row counts explode

Joining two one-to-many relationships at once (users → orders and users → addresses) multiplies rows: 3 orders × 2 addresses = 6 rows per user, and `SUM(total)` counts each order twice. Aggregate each side in a subquery first, then join.

### Join order and performance

The planner reorders inner joins freely. Index the **foreign key** columns used in `ON`. Join on matching types: joining an `INT` to a `VARCHAR` forces a cast and skips the index.
#pit
Putting the right table's filter in WHERE :: It turns a LEFT JOIN into an INNER JOIN. Move it into the ON clause.
NOT IN with NULLs :: One NULL in the subquery makes NOT IN return nothing. Use NOT EXISTS or a LEFT JOIN anti join.
Summing after a fan-out join :: Joining two child tables multiplies rows and double counts. Aggregate each child first.
Forgetting the join condition :: A missing ON produces a cross join with millions of rows.
#iq
Explain the different types of joins. :: Inner join returns only matching pairs. Left join returns every left row, with NULLs where nothing matches; right join is the mirror. Full outer join returns all rows from both sides. Cross join returns every combination.
How do you find rows in one table with no match in another? :: An anti join: LEFT JOIN and keep rows where the right side's key IS NULL, or WHERE NOT EXISTS with a correlated subquery. Avoid NOT IN when the subquery can return NULL.
What is the difference between a condition in ON and in WHERE for a LEFT JOIN? :: A condition in ON decides which right rows are joined, but every left row is kept. The same condition on the right table in WHERE removes the left rows that had no match, turning it into an inner join.
What is a self join? Give an example. :: Joining a table to itself with two aliases, used for hierarchies or comparing rows, for example employees e JOIN employees m ON e.manager_id = m.id to compare each employee with their manager.
Why did my query return duplicate rows after a join? :: The join key isn't unique on one side, so each match repeats the other row, or two one-to-many joins multiplied together. Check the keys, use EXISTS for a yes/no check, or aggregate before joining.
What is the difference between EXISTS and IN? :: Both test membership. EXISTS stops at the first match and handles NULLs safely; IN compares against a list of values. NOT IN returns nothing if the list contains a NULL, so NOT EXISTS is safer.
How do you do a full outer join in MySQL? :: MySQL lacks FULL OUTER JOIN, so combine a LEFT JOIN and a RIGHT JOIN with UNION, which also removes the duplicate matched rows.
How would you make a slow join faster? :: Check the plan, index the join columns, especially foreign keys, make sure both columns have the same type, filter early, select only needed columns, and keep statistics fresh.
#take
- Inner keeps matches; left keeps every left row.
- Right-table filters of a left join go in ON.
- Anti join with NOT EXISTS, not NOT IN.
- Aggregate before joining two child tables.
#check
users LEFT JOIN orders ... WHERE orders.total > 100. What happens to users with no orders? || They appear with NULLs || *They are removed || The query fails || They appear twice :: NULL > 100 isn't true, so WHERE drops them.
A subquery used in NOT IN returns 1, 2, NULL. What does NOT IN return? || Rows not 1 or 2 || *No rows || All rows || An error :: Comparing with NULL is unknown, so nothing passes.
3 users and 4 orders. How many rows does a CROSS JOIN return? || 4 || 7 || *12 || 3 :: Every combination.
#cards
Anti join :: LEFT JOIN ... WHERE right.id IS NULL, or NOT EXISTS
Semi join :: WHERE EXISTS: each left row once
LEFT JOIN + WHERE on right table :: Becomes an INNER JOIN
Fan-out :: Two one-to-many joins multiply rows

@@ sx-group | GROUP BY, HAVING and aggregates
#why
Reports, dashboards and half of all SQL interview questions are aggregates: counts per day, revenue per customer, departments with more than five people. You need to know the order SQL runs its clauses in, and the difference between WHERE and HAVING.
#model
GROUP BY **sorts rows into buckets**, one bucket per value, then each aggregate **squashes a bucket into one number**. WHERE throws rows away **before** they go into buckets; HAVING throws whole buckets away **after** they've been counted.
#body
### Logical order of a query

1. `FROM` and `JOIN`
2. `WHERE` (row filter)
3. `GROUP BY`
4. `HAVING` (group filter)
5. `SELECT` (and window functions)
6. `DISTINCT`
7. `ORDER BY`
8. `LIMIT` / `OFFSET`

That's why a `SELECT` alias can't be used in `WHERE`, but usually can in `ORDER BY`.

### Aggregates

| Function | Note |
|---|---|
| `COUNT(*)` | Counts rows, including NULLs |
| `COUNT(col)` | Counts non-NULL values |
| `COUNT(DISTINCT col)` | Counts distinct non-NULL values |
| `SUM`, `AVG`, `MIN`, `MAX` | Ignore NULLs; `SUM` of no rows is NULL |
| `STRING_AGG` / `GROUP_CONCAT` | Joins values into one string |

`AVG(col)` ignores NULLs, so the average of 10, NULL, 20 is 15, not 10. Use `COALESCE(col, 0)` if a missing value means zero.

### WHERE versus HAVING

```sql
SELECT dept_id, COUNT(*) AS staff, AVG(salary) AS avg_salary
FROM employees
WHERE active = true            -- rows
GROUP BY dept_id
HAVING COUNT(*) > 5            -- groups
ORDER BY avg_salary DESC;
```

Filter rows in `WHERE` whenever you can: fewer rows are grouped, and indexes apply.

### Every selected column must be grouped or aggregated

`SELECT dept_id, name, COUNT(*) ... GROUP BY dept_id` is an error in PostgreSQL and standard SQL (which `name`?). Old MySQL modes picked an arbitrary row; `ONLY_FULL_GROUP_BY` (the default since 5.7) rejects it.

### Conditional aggregation

One pass, many counts:

```sql
SELECT
  DATE(created_at)                                     AS day,
  COUNT(*)                                             AS orders,
  SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled,
  SUM(total) FILTER (WHERE status = 'paid')            AS revenue   -- PostgreSQL
FROM orders
GROUP BY DATE(created_at);
```

This is also how you **pivot** rows into columns.

### Including empty groups

Grouping only shows values that exist. To show departments with zero staff, start from `departments` and `LEFT JOIN employees`, then `COUNT(e.id)` (not `COUNT(*)`, which would count the NULL row as 1).

### ROLLUP and GROUPING SETS

`GROUP BY ROLLUP (country, city)` adds subtotals per country and a grand total. `GROUPING SETS` lets you pick exactly which groupings to compute in one query.
#pit
COUNT(*) after a LEFT JOIN :: Counts the NULL row as 1 for groups with no match. Use COUNT(child.id).
Filtering an aggregate in WHERE :: WHERE COUNT(*) > 5 is an error. Aggregates are filtered in HAVING.
AVG over NULLs :: NULLs are skipped, not treated as zero. COALESCE first if missing means zero.
Grouping by a formatted string :: GROUP BY TO_CHAR(date) can't use an index and sorts as text. Group by the date or date_trunc.
#iq
What is the difference between WHERE and HAVING? :: WHERE filters rows before grouping and can't use aggregates. HAVING filters groups after aggregation, so it can use COUNT, SUM and the like.
In what order does SQL evaluate a SELECT statement? :: FROM and joins, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, then LIMIT. That's why SELECT aliases aren't available in WHERE.
What is the difference between COUNT(*), COUNT(column) and COUNT(DISTINCT column)? :: COUNT(*) counts rows. COUNT(column) counts rows where the column isn't NULL. COUNT(DISTINCT column) counts distinct non-NULL values.
How do aggregate functions treat NULL? :: SUM, AVG, MIN, MAX and COUNT(column) ignore NULLs. SUM or AVG over no rows returns NULL, so wrap it in COALESCE when you need zero.
How do you count several conditions in one query? :: Conditional aggregation: SUM(CASE WHEN condition THEN 1 ELSE 0 END) for each condition, or COUNT(*) FILTER (WHERE condition) in PostgreSQL. It also pivots rows into columns.
How do you show groups with a count of zero? :: Start from the table that lists every group and LEFT JOIN the detail table, then count a column from the detail side, such as COUNT(e.id), so unmatched groups count as 0.
Why can't I select a column that isn't in GROUP BY? :: Each output row is one group, and that column could have many values in the group, so the database can't pick one. Group by it, aggregate it, or use a window function instead.
#take
- FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.
- WHERE filters rows; HAVING filters groups.
- COUNT(col) skips NULLs; COUNT(*) doesn't.
- Conditional aggregation pivots in one pass.
- LEFT JOIN plus COUNT(child.id) for zero groups.
#check
Which clause can filter on COUNT(*)? || WHERE || *HAVING || ON || FROM :: Aggregates exist only after grouping.
salary values 10, NULL, 20. What is AVG(salary)? || 10 || *15 || NULL || 30 :: NULLs are ignored.
departments LEFT JOIN employees, then COUNT(*). An empty department shows? || 0 || *1 || NULL || It is missing :: The joined row with NULLs is still a row. Use COUNT(e.id).
#cards
WHERE vs HAVING :: Rows before grouping vs groups after
COUNT(col) :: Non-NULL values only
Pivot in SQL :: SUM(CASE WHEN ... THEN 1 ELSE 0 END)
Zero-count groups :: LEFT JOIN and COUNT(child.id)

@@ sx-window | Window functions: ranking, running totals and LAG | viz=dbwindow
#why
Window functions are the most common "hard" SQL question: top 3 per department, running totals, day-over-day change, removing duplicates. Data and backend interviews in 2026 expect them, and they replace many awkward self joins.
#model
A window function is GROUP BY **that doesn't squash the rows**. Each row keeps its place, and looks through a **window** at its neighbours: everyone in its partition, or the rows just before it. It can then write a rank, a running sum or the previous value next to itself.
#body
### Syntax

```sql
function() OVER (
  PARTITION BY dept_id        -- separate windows per department
  ORDER BY salary DESC        -- order inside each window
  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW   -- frame (optional)
)
```

### Ranking: ROW_NUMBER, RANK, DENSE_RANK

Salaries 90, 90, 80:

| Function | Result | Use |
|---|---|---|
| `ROW_NUMBER()` | 1, 2, 3 | One row per group, de-duplication |
| `RANK()` | 1, 1, 3 | Competition ranking, gaps after ties |
| `DENSE_RANK()` | 1, 1, 2 | "Nth highest salary" with ties |
| `NTILE(4)` | Quartiles | Bucketing |

### Top N per group

```sql
SELECT * FROM (
  SELECT e.*, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees e
) t
WHERE rnk <= 3;
```

Window functions run after `WHERE`, so you filter on them in an outer query or a CTE. (Some databases add `QUALIFY`.)

### Running totals and moving averages

```sql
SELECT day, revenue,
  SUM(revenue) OVER (ORDER BY day) AS running_total,
  AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS avg_7d
FROM daily_sales;
```

With `ORDER BY` and no frame, the default frame is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`: rows with the **same** `day` are summed together. Use `ROWS` when you want strictly row by row.

### LAG and LEAD

```sql
SELECT day, revenue,
  revenue - LAG(revenue) OVER (ORDER BY day)                          AS change,
  ROUND(100.0 * revenue / LAG(revenue) OVER (ORDER BY day) - 100, 1)  AS pct_change
FROM daily_sales;
```

`LAG(col, n, default)` looks n rows back; `LEAD` looks ahead. `FIRST_VALUE` and `LAST_VALUE` read the ends of the frame (set the frame to the whole partition for `LAST_VALUE`).

### Removing duplicates

```sql
DELETE FROM users WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY created_at) AS rn
    FROM users
  ) t WHERE rn > 1
);
```

### Gaps and islands

Consecutive login days per user: subtract a `ROW_NUMBER()` from the date. Consecutive dates share the same difference, so `GROUP BY user_id, day - rn` gives each streak.

### Share of total

`salary * 100.0 / SUM(salary) OVER (PARTITION BY dept_id)` gives each employee's share of their department's pay, without a join.
#pit
Filtering on a window function in WHERE :: WHERE runs before window functions. Wrap the query and filter outside, or use QUALIFY where it exists.
RANK when you meant DENSE_RANK :: RANK skips numbers after ties, so "third highest" may not exist. DENSE_RANK has no gaps.
Default RANGE frame with ties :: Running totals jump for rows with the same ORDER BY value. Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.
LAST_VALUE returning the current row :: The default frame ends at the current row. Set ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.
#iq
What is a window function? :: A function computed over a set of rows related to the current row, defined by OVER with PARTITION BY, ORDER BY and an optional frame. Unlike GROUP BY it keeps every row.
What is the difference between ROW_NUMBER, RANK and DENSE_RANK? :: For values 90, 90, 80: ROW_NUMBER gives 1, 2, 3; RANK gives 1, 1, 3, leaving a gap after ties; DENSE_RANK gives 1, 1, 2 with no gap.
How do you get the top 3 salaries in each department? :: Compute DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) in a subquery or CTE, then keep rows where the rank is 3 or less.
How do you calculate a running total? :: SUM(amount) OVER (ORDER BY date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), with PARTITION BY if each group needs its own total.
What do LAG and LEAD do? :: They read a value from a previous or following row in the window's order, for example revenue - LAG(revenue) OVER (ORDER BY day) for day-over-day change.
What is the difference between PARTITION BY and GROUP BY? :: GROUP BY collapses each group to one row. PARTITION BY splits rows into windows for a window function but keeps every row.
How do you delete duplicate rows but keep one? :: Number rows with ROW_NUMBER() OVER (PARTITION BY the duplicate columns ORDER BY a tie-breaker), then delete the rows whose number is greater than 1.
What is the difference between ROWS and RANGE in a window frame? :: ROWS counts physical rows. RANGE groups rows by value, so rows with the same ORDER BY value are all in the frame together. The default with ORDER BY is RANGE, which affects running totals with ties.
How would you find users who logged in on three consecutive days? :: Remove duplicates per user and day, compute day minus ROW_NUMBER() over each user's days ordered by date, group by user and that difference, and keep groups with a count of 3 or more. Or compare with LAG twice.
#take
- OVER (PARTITION BY ... ORDER BY ... frame).
- ROW_NUMBER, RANK (gaps), DENSE_RANK (no gaps).
- Top N per group: rank in a subquery, filter outside.
- Running totals with ROWS frames; change with LAG.
- De-duplicate with ROW_NUMBER > 1.
#check
Salaries 100, 100, 90. What does RANK() give the 90? || 2 || *3 || 1 || NULL :: RANK leaves a gap after the tie.
Why can't you write WHERE ROW_NUMBER() OVER (...) = 1? || Syntax only || *Window functions run after WHERE || It works in all databases || ROW_NUMBER needs GROUP BY :: Filter in an outer query.
Which gives each row the previous day's revenue? || LEAD(revenue) || *LAG(revenue) OVER (ORDER BY day) || FIRST_VALUE(revenue) || SUM(revenue) :: LAG looks back.
#cards
Nth highest with ties :: DENSE_RANK
One row per group :: ROW_NUMBER() ... WHERE rn = 1
Running total :: SUM() OVER (ORDER BY ... ROWS UNBOUNDED PRECEDING)
Day-over-day change :: value - LAG(value) OVER (ORDER BY day)

@@ sx-cte | CTEs, recursive queries and subqueries
#why
Interviewers judge readability as much as correctness. CTEs turn a nested query into steps you can explain, and recursive CTEs answer the classic "find everyone under this manager" and "build the category tree" questions.
#model
A CTE is a **named scratch table** that lives for one query: "first, take this; then, from that, take this". A recursive CTE is a **chain letter**: start with one person, then repeatedly add whoever the last round points to, until nobody new is added.
#body
### Subqueries

| Kind | Example |
|---|---|
| Scalar | `WHERE salary > (SELECT AVG(salary) FROM employees)` |
| IN / EXISTS | `WHERE dept_id IN (SELECT id FROM departments WHERE city = 'Pune')` |
| Derived table | `FROM (SELECT ...) AS t` |
| Correlated | Refers to the outer row; runs logically once per row |

```sql
-- Correlated: employees paid above their department's average
SELECT e.name FROM employees e
WHERE e.salary > (SELECT AVG(salary) FROM employees x WHERE x.dept_id = e.dept_id);
```

The planner often rewrites correlated subqueries as joins, but a window function (`AVG(salary) OVER (PARTITION BY dept_id)`) is usually clearer and faster.

### Common table expressions

```sql
WITH monthly AS (
  SELECT user_id, date_trunc('month', created_at) AS month, SUM(total) AS spend
  FROM orders GROUP BY 1, 2
),
ranked AS (
  SELECT *, RANK() OVER (PARTITION BY month ORDER BY spend DESC) AS rnk
  FROM monthly
)
SELECT * FROM ranked WHERE rnk <= 10;
```

- Each step has a name and can be checked on its own.
- A CTE can be referenced several times.
- PostgreSQL 12+ inlines CTEs into the main query unless you write `AS MATERIALIZED`; older versions always materialised them, which sometimes blocked index use.

### Recursive CTEs

```sql
-- Everyone under manager 1, with their depth
WITH RECURSIVE reports AS (
  SELECT id, name, manager_id, 1 AS depth
  FROM employees WHERE manager_id = 1          -- anchor
  UNION ALL
  SELECT e.id, e.name, e.manager_id, r.depth + 1
  FROM employees e JOIN reports r ON e.manager_id = r.id   -- recursive step
)
SELECT * FROM reports ORDER BY depth, name;
```

The anchor runs once; the recursive part runs again on the **rows added in the last round** until it adds none. Guard against cycles with a depth limit or a path array (`WHERE NOT e.id = ANY(r.path)`).

Other uses: generating a date series to fill gaps in a report, walking a bill of materials, a category breadcrumb, graph reachability.

### Set operations

| Operator | Result |
|---|---|
| `UNION` | Rows from both, duplicates removed (sorts or hashes) |
| `UNION ALL` | Rows from both, duplicates kept (faster) |
| `INTERSECT` | Rows in both |
| `EXCEPT` / `MINUS` | Rows in the first but not the second |

Columns must match in number and compatible types. Use `UNION ALL` unless you need de-duplication.

### Views and materialised views

A **view** is a saved query. A **materialised view** stores the result and must be refreshed (`REFRESH MATERIALIZED VIEW CONCURRENTLY`), trading freshness for speed on heavy reports.
#pit
UNION when UNION ALL would do :: UNION removes duplicates with an extra sort or hash. Use UNION ALL unless you need distinct rows.
Recursive CTE without a stop :: A cycle in the data recurses until the database stops it. Add a depth limit or track the path.
Correlated subqueries on large tables :: They can run once per outer row. Rewrite as a join or a window function and check the plan.
Assuming a CTE is always materialised :: Since PostgreSQL 12 it is usually inlined. Use MATERIALIZED or NOT MATERIALIZED when it matters.
#iq
What is a CTE and why use one? :: A common table expression is a named subquery defined with WITH for one statement. It breaks a complex query into readable steps, can be referenced more than once, and enables recursion.
What is a correlated subquery? :: A subquery that refers to columns of the outer query, so it is logically evaluated once per outer row, for example comparing each employee with their own department's average.
How does a recursive CTE work? :: An anchor query produces the first rows, then the recursive part joins the table to the rows from the previous round, again and again, until no new rows appear. The results are combined with UNION ALL.
How would you fetch an entire org chart below a manager? :: A recursive CTE: the anchor selects the manager's direct reports, the recursive part joins employees whose manager_id is in the previous round, and a depth column or path array tracks levels and prevents cycles.
What is the difference between UNION and UNION ALL? :: UNION removes duplicate rows, which costs a sort or hash. UNION ALL keeps every row and is faster.
What is the difference between a view and a materialised view? :: A view stores only the query and runs it each time. A materialised view stores the result, so reads are fast, but it is stale until refreshed.
Subquery, CTE or join: which is faster? :: Often the same: modern planners rewrite them into similar plans. Choose the clearest, then check EXPLAIN. Correlated subqueries and old materialised CTEs are the cases where a rewrite can matter.
#take
- CTEs name each step; recursive CTEs walk trees.
- Anchor plus recursive part, until no new rows.
- Guard recursion against cycles.
- UNION ALL unless you need distinct rows.
- Materialised views trade freshness for speed.
#check
What stops a recursive CTE? || A LIMIT clause only || *The recursive part returning no new rows || The anchor finishing || ORDER BY :: Each round runs on the rows from the previous round.
Which set operator keeps duplicates? || UNION || *UNION ALL || INTERSECT || EXCEPT :: UNION ALL is also cheaper.
A report needs the same aggregate twice in one query. What helps readability most? || A view per query || *A CTE referenced twice || A cross join || A temporary index :: Name it once, use it twice.
#cards
Recursive CTE parts :: Anchor UNION ALL recursive step
Correlated subquery :: Refers to the outer row
UNION vs UNION ALL :: Removes duplicates vs keeps them
Materialised view :: Stored result, refresh to update

@@ sx-nulls | NULLs, CASE, dates and SQL traps
#why
Many SQL interview answers are wrong for one reason: NULL. Interviewers love the edge cases: NULL in NOT IN, NULL in comparisons, integer division, dates at midnight and string sorting. Knowing them makes your queries correct the first time.
#model
NULL means **"I don't know"**, not zero or empty. Ask "is an unknown number equal to 5?" and the honest answer is "unknown", which WHERE treats as **not true**. Every trap in this lesson follows from SQL being honest about what it doesn't know.
#body
### Three-valued logic

| Expression | Result |
|---|---|
| `NULL = NULL` | NULL (unknown) |
| `NULL <> 1` | NULL |
| `NULL AND false` | false |
| `NULL OR true` | true |
| `NOT NULL` | NULL |

`WHERE` keeps only rows where the condition is **true**. So `WHERE status <> 'paid'` silently drops rows where status is NULL.

```sql
WHERE status IS NULL
WHERE status IS DISTINCT FROM 'paid'   -- NULL-safe: true for NULL (PostgreSQL)
WHERE status <=> 'paid'                -- NULL-safe equality (MySQL)
```

### NULL helpers

- `COALESCE(a, b, c)`: the first non-NULL value.
- `NULLIF(a, b)`: NULL if a = b, which avoids division by zero: `revenue / NULLIF(orders, 0)`.
- `UNIQUE` allows many NULLs in PostgreSQL and MySQL (PostgreSQL 15 adds `NULLS NOT DISTINCT`).
- `ORDER BY` puts NULLs last in ascending order in PostgreSQL and first in MySQL; use `NULLS FIRST/LAST` where supported.

### CASE

```sql
SELECT name,
  CASE
    WHEN salary >= 100000 THEN 'high'
    WHEN salary >= 50000  THEN 'mid'
    ELSE 'low'                     -- without ELSE, the result is NULL
  END AS band
FROM employees;
```

Conditions are checked in order; the first true one wins.

### Numbers

- `5 / 2` is **2** in PostgreSQL and SQL Server (integer division), 2.5000 in MySQL. Write `5 * 1.0 / 2` or cast.
- Use `NUMERIC`/`DECIMAL` for money, never `FLOAT`.
- `ROUND(2.5)` behaviour differs between databases.

### Dates and times

```sql
-- Wrong: misses everything after midnight on the 31st
WHERE created_at BETWEEN '2026-12-01' AND '2026-12-31'
-- Right: half-open range, uses the index
WHERE created_at >= '2026-12-01' AND created_at < '2027-01-01'
```

- Store timestamps in UTC (`timestamptz` in PostgreSQL); convert for display.
- `date_trunc('month', ts)` (PostgreSQL), `DATE_FORMAT` (MySQL) for grouping.
- `generate_series` fills missing days in a report so zero days still appear.

### Strings

- Comparison may be case-sensitive (PostgreSQL) or not (MySQL's default collations).
- `'10' < '9'` as text. Store numbers as numbers.
- `LIKE '%term%'` can't use a B-tree; use full-text search or a trigram index.
- `CHAR` pads with spaces; prefer `VARCHAR`/`TEXT`.

### DELETE, TRUNCATE and DROP

| Command | Removes | Rollback | Triggers |
|---|---|---|---|
| `DELETE` | Chosen rows | Yes | Yes |
| `TRUNCATE` | All rows, fast | In PostgreSQL yes, in MySQL no | No |
| `DROP` | The table itself | In PostgreSQL yes (in a transaction) | No |
#pit
WHERE col <> 'x' expecting NULL rows :: NULL <> 'x' is unknown, so those rows vanish. Add OR col IS NULL, or use IS DISTINCT FROM.
BETWEEN on timestamps :: The end date means midnight at its start. Use a half-open range with < the next day.
Integer division :: 1 / 3 = 0 in PostgreSQL. Multiply by 1.0 or cast to numeric.
FLOAT for money :: Binary floats can't store 0.10 exactly. Use DECIMAL or integer paise.
#iq
What is NULL in SQL? :: A marker for a missing or unknown value. It isn't zero or an empty string, and comparing anything to NULL with = or <> gives unknown, not true or false.
Why does WHERE column = NULL return nothing? :: Comparing with NULL gives unknown, and WHERE keeps only true rows. Use IS NULL or IS NOT NULL.
What do COALESCE and NULLIF do? :: COALESCE returns its first non-NULL argument, for defaults. NULLIF returns NULL when its two arguments are equal, often used to avoid division by zero.
How do you safely filter a date range on a timestamp column? :: Use a half-open range: column >= start AND column < the day after the end. It includes the whole last day and still uses an index, unlike BETWEEN or wrapping the column in DATE().
What is the difference between DELETE, TRUNCATE and DROP? :: DELETE removes selected rows, fires triggers and can be rolled back. TRUNCATE removes all rows quickly without row triggers. DROP removes the table and its definition.
Why shouldn't you store money as FLOAT? :: Binary floating point can't represent most decimal fractions exactly, so sums drift by tiny amounts. Use DECIMAL with fixed scale, or store integer minor units such as paise.
How does a UNIQUE constraint treat NULLs? :: In PostgreSQL, MySQL and the standard, NULLs aren't equal to each other, so many rows can have NULL in a unique column. PostgreSQL 15 can change this with NULLS NOT DISTINCT.
#take
- NULL is unknown; WHERE keeps only true.
- IS NULL, COALESCE, NULLIF, IS DISTINCT FROM.
- Half-open date ranges.
- Watch integer division; DECIMAL for money.
#check
status values: 'paid', 'new', NULL. How many rows does WHERE status <> 'paid' return? || 3 || 2 || *1 || 0 :: The NULL row is unknown, so it's dropped.
What is SELECT 7 / 2 in PostgreSQL? || 3.5 || *3 || 4 || NULL :: Integer divided by integer is integer.
Which filter includes all of 31 December? || BETWEEN '2026-12-01' AND '2026-12-31' || *>= '2026-12-01' AND < '2027-01-01' || = '2026-12-31' || LIKE '2026-12%' :: The half-open range covers the whole last day.
#cards
NULL = NULL :: Unknown, not true
Safe division :: x / NULLIF(y, 0)
Date range :: >= start AND < next day
Money type :: DECIMAL, never FLOAT

@@ sx-drills | SQL interview drills: write the query
#why
Live SQL rounds reuse a small set of patterns: Nth highest, top N per group, duplicates, running totals, retention and streaks. Practise saying the pattern out loud, then writing it, and you'll recognise most questions in the first minute.
#model
Treat each question like a **recipe card**. Read it, name the pattern ("this is top N per group"), state the edge cases (ties, NULLs, empty groups), then write the query in steps with CTEs. Interviewers grade the thinking as much as the SQL.
#body
### How to answer a live SQL question

1. Restate the output: which columns, one row per what?
2. Ask about ties, NULLs, duplicates and empty groups.
3. Name the pattern.
4. Build it in CTE steps and check each step on the sample.
5. Mention the index that would make it fast.

### Drill 1: second highest salary

Return the second highest distinct salary, or NULL if there isn't one.

?> `SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);` The scalar MAX returns NULL when there's no second value. For the Nth, use `DENSE_RANK() OVER (ORDER BY salary DESC)` and keep rank N.

### Drill 2: top 2 earners per department

?> `WITH r AS (SELECT e.*, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk FROM employees e) SELECT * FROM r WHERE rnk <= 2;` Ask whether ties count as one place (DENSE_RANK) or should be cut to exactly 2 rows (ROW_NUMBER).

### Drill 3: duplicate emails

?> `SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;` Mention normalising case first with LOWER(email) and adding a unique index afterwards.

### Drill 4: customers who never ordered

?> `SELECT c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);` Say why you avoid NOT IN: a NULL customer_id empties the result.

### Drill 5: month-over-month revenue growth

?> `WITH m AS (SELECT date_trunc('month', created_at) AS month, SUM(total) AS revenue FROM orders GROUP BY 1) SELECT month, revenue, ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 1) AS growth_pct FROM m;` NULLIF guards the first month and zero months.

### Drill 6: running total per user

?> `SELECT user_id, created_at, total, SUM(total) OVER (PARTITION BY user_id ORDER BY created_at ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running FROM orders;` Use ROWS so two orders at the same timestamp don't jump together.

### Drill 7: day-1 retention

Share of users who came back the day after signing up.

?> `SELECT ROUND(100.0 * COUNT(DISTINCT a.user_id) / COUNT(DISTINCT u.id), 1) AS d1_retention FROM users u LEFT JOIN activity a ON a.user_id = u.id AND a.day = u.signup_date + 1;` The LEFT JOIN keeps users who never returned in the denominator.

### Drill 8: longest login streak per user

?> `WITH d AS (SELECT DISTINCT user_id, login_date FROM logins), g AS (SELECT user_id, login_date, login_date - CAST(ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS int) AS grp FROM d) SELECT user_id, MAX(cnt) AS longest FROM (SELECT user_id, grp, COUNT(*) AS cnt FROM g GROUP BY user_id, grp) s GROUP BY user_id;` Consecutive dates minus their row number give the same value: gaps and islands.

### Drill 9: median salary

?> `SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary) FROM employees;` In MySQL, number the rows with ROW_NUMBER and COUNT(*) OVER () and average the middle one or two.

### Drill 10: swap pivot

Show each student's maths and science scores in one row from `scores(student, subject, score)`.

?> `SELECT student, MAX(CASE WHEN subject = 'maths' THEN score END) AS maths, MAX(CASE WHEN subject = 'science' THEN score END) AS science FROM scores GROUP BY student;` Conditional aggregation is the portable pivot.
#pit
Writing before asking about ties :: "Top 2" with ties can mean 2 rows or every row in the top 2 values. Ask, then choose ROW_NUMBER or DENSE_RANK.
One giant nested query :: Hard to debug live. Build CTE steps and run each one.
Ignoring empty results :: Many questions want NULL or 0, not "no rows". Wrap in a scalar subquery or use LEFT JOIN with COALESCE.
Forgetting performance :: Finish by naming the index you'd add, for example (dept_id, salary DESC).
#iq
How do you find the Nth highest salary? :: Use DENSE_RANK() OVER (ORDER BY salary DESC) in a subquery and keep rank N, so ties count once. For the second highest, MAX(salary) WHERE salary < (SELECT MAX(salary)) also works and returns NULL if there's none.
How would you calculate month-over-month growth? :: Aggregate revenue per month in a CTE, then compare each month with LAG(revenue) OVER (ORDER BY month), dividing by NULLIF of the previous value to avoid dividing by zero.
How do you pivot rows into columns? :: Group by the row key and use conditional aggregation, for example MAX(CASE WHEN subject = 'maths' THEN score END) AS maths. Some databases also have PIVOT or crosstab.
How do you compute a median in SQL? :: PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY value) in PostgreSQL, Oracle and SQL Server. Elsewhere, number the rows and average the middle one or two.
How would you calculate day-1 retention? :: Start from users, LEFT JOIN activity on the same user and the day after signup, then divide the count of distinct returning users by the count of all users.
How do you approach a SQL question in an interview? :: Restate the output, ask about ties, NULLs and empty groups, name the pattern, build it in CTE steps checked on sample data, then mention the index that would make it fast.
#take
- Restate, ask about edge cases, name the pattern.
- Nth highest and top N per group: DENSE_RANK.
- Growth: LAG with NULLIF.
- Streaks: date minus ROW_NUMBER.
- Pivot: MAX(CASE ...) with GROUP BY.
#check
"Top 3 per department, and ties share a place". Which function? || ROW_NUMBER || RANK || *DENSE_RANK || NTILE :: DENSE_RANK keeps tied salaries together without gaps.
Day-1 retention: why LEFT JOIN users to activity? || It's faster || *Users who never returned must stay in the denominator || INNER JOIN fails on dates || To remove duplicates :: An inner join would only count users who came back.
Consecutive dates minus ROW_NUMBER produce? || Unique values || *The same value for each streak || NULLs || The streak length :: That shared value groups each island.
#cards
Second highest :: MAX(x) WHERE x < (SELECT MAX(x))
Median :: PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x)
Streaks :: date - ROW_NUMBER() groups each run
Portable pivot :: MAX(CASE WHEN ... THEN v END) GROUP BY key
