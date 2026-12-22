@@ sq-select | SQL for testers: select, filter, group
#why
Nearly every testing round has SQL questions. You check whether what the page shows is really in the database. The tasks are always similar, and you can learn them.
#model
A query is an **order in a restaurant**: from which kitchen (FROM), only vegetarian (WHERE), per table (GROUP BY), only tables with more than three people (HAVING), cheapest first (ORDER BY).
#body
### The tables used here

`customers(id, name, city)` and `orders(id, customer_id, status, total, created_at)`

### The basic form

```
SELECT status, COUNT(*) AS orders, SUM(total) AS revenue
FROM orders
WHERE created_at >= '2026-12-01'
GROUP BY status
HAVING COUNT(*) > 10
ORDER BY revenue DESC
LIMIT 5;
```

It's **executed** in a different order than it's written: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. That's why `WHERE` doesn't know the name `revenue`, but `ORDER BY` does.

**WHERE** filters rows before grouping, **HAVING** filters groups afterwards.

### NULL is special

NULL means "unknown". `city = NULL` is never true. Use `IS NULL`.

```
SELECT COUNT(*) AS all_rows, COUNT(city) AS with_city FROM customers;
```

`COUNT(*)` counts rows, and `COUNT(city)` only rows where the city is known.

### Find duplicates

```
SELECT name, city, COUNT(*) AS how_often
FROM customers
GROUP BY name, city
HAVING COUNT(*) > 1;
```

### The second highest value

```
SELECT MAX(total) AS second_highest
FROM orders
WHERE total < (SELECT MAX(total) FROM orders);
```

In general for number n, with equal places:

```
SELECT DISTINCT total
FROM (
  SELECT total, DENSE_RANK() OVER (ORDER BY total DESC) AS place
  FROM orders
) AS ranked
WHERE place = 2;
```

### Other helpful things

| Task | SQL |
|---|---|
| Begins with A | `name LIKE 'A%'` |
| Several values | `status IN ('new', 'paid')` |
| Range, including both ends | `total BETWEEN 100 AND 500` |
| Case distinction | `CASE WHEN total >= 500 THEN 'free' ELSE 'paid' END` |
| Replace NULL | `COALESCE(city, 'unknown')` |

### DELETE, TRUNCATE, DROP

`DELETE` removes rows, also with `WHERE`. `TRUNCATE` empties the whole table quickly. `DROP` removes the table itself.
#pit
`WHERE city = NULL` :: Returns nothing, without an error. Use `IS NULL`.
`NOT IN` with a subquery that contains NULL :: The result is empty. Use `NOT EXISTS`.
`UPDATE` or `DELETE` without `WHERE` :: All rows are affected. First write it as a SELECT, then change it.
`BETWEEN` with date and time :: `'2026-12-31'` means midnight, so the last day is missing. Use `>=` and `<`.
#iq
WHERE vs HAVING? :: WHERE filters single rows before grouping. HAVING filters groups and can use COUNT or SUM.
How do you find duplicates? :: GROUP BY the columns that should be unique, with `HAVING COUNT(*) > 1`.
How do you find the second highest salary? :: The maximum of all values below the maximum, or DENSE_RANK and place 2.
DELETE vs TRUNCATE vs DROP? :: DELETE removes rows with a condition, TRUNCATE empties the table, DROP removes the table with its structure.
COUNT(*) vs COUNT(column)? :: The first counts all rows, the second only those where the column isn't NULL.
In which order is a SELECT executed? :: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.
#take
- WHERE for rows, HAVING for groups.
- NULL only with `IS NULL`.
- Duplicates: group and count.
- Write a SELECT before every DELETE.
#check
You want cities with more than 100 customers. Where does the condition go? || WHERE COUNT(*) > 100 || *HAVING COUNT(*) > 100 || ORDER BY || LIMIT 100 :: Groups exist only after GROUP BY.
What does `COUNT(city)` count? || All rows || Different cities || *Rows where city isn't NULL || Rows with NULL :: For different ones: COUNT(DISTINCT city).
#cards
Find rows without a value :: `IS NULL`
Replace NULL with another value :: `COALESCE(city, 'unknown')`
Ranking where equal values share a place without gaps :: `DENSE_RANK()`
#py Run SQL without a database
# A very small SQL engine in plain Python, to see the order of execution.
from collections import defaultdict

orders = [
    {"id": 1, "city": "Pune",  "status": "paid", "total": 700},
    {"id": 2, "city": "Pune",  "status": "paid", "total": 300},
    {"id": 3, "city": "Delhi", "status": "new",  "total": 900},
    {"id": 4, "city": "Delhi", "status": "paid", "total": 100},
    {"id": 5, "city": None,    "status": "paid", "total": 250},
    {"id": 6, "city": "Pune",  "status": "paid", "total": 700},
]

print("FROM      ", len(orders), "rows")
rows = [r for r in orders if r["status"] == "paid"]
print("WHERE     ", len(rows), "rows      status = 'paid'")
groups = defaultdict(list)
for r in rows:
    groups[r["city"]].append(r)
print("GROUP BY  ", len(groups), "groups    city")
groups = {city: g for city, g in groups.items() if sum(r["total"] for r in g) > 200}
print("HAVING    ", len(groups), "groups    SUM(total) > 200")
result = [(city, len(g), sum(r["total"] for r in g)) for city, g in groups.items()]
result.sort(key=lambda x: x[2], reverse=True)
print("ORDER BY   SUM(total) DESC")
for line in result:
    print("   ", line)

totals = sorted({r["total"] for r in orders}, reverse=True)
print("second highest total:", totals[1])
print("COUNT(*) =", len(orders), "  COUNT(city) =", sum(r["city"] is not None for r in orders))

@@ sq-joins | Joins and subqueries
#why
"Customers without an order" is probably the most frequent SQL question for testers. With one picture for INNER and LEFT you can solve nearly every join.
#model
**INNER JOIN** is a dance where only couples may stay on the floor. With **LEFT JOIN** everyone on the left side may stay, and whoever has no partner dances with NULL.
#body
### The kinds

| Join | Result |
|---|---|
| `INNER JOIN` | Only rows with a match on both sides |
| `LEFT JOIN` | All on the left, with NULL if nothing fits |
| `RIGHT JOIN` | The same the other way round, rarely used |
| `FULL JOIN` | All of both sides |
| `CROSS JOIN` | Each with each |
| Self join | A table with itself, such as employee and manager |

### Orders with names

```
SELECT o.id, c.name, o.total
FROM orders AS o
INNER JOIN customers AS c ON c.id = o.customer_id
WHERE o.status = 'paid';
```

### Customers without an order

```
SELECT c.id, c.name
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

Or the same with `NOT EXISTS`:

```
SELECT c.id, c.name
FROM customers AS c
WHERE NOT EXISTS (SELECT 1 FROM orders AS o WHERE o.customer_id = c.id);
```

### Every customer, with the number of orders

```
SELECT c.name, COUNT(o.id) AS orders
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY orders DESC;
```

`COUNT(o.id)` and not `COUNT(*)`: otherwise, customers without an order get a 1.

### ON or WHERE?

In a LEFT JOIN that's an important difference. "All customers with their **paid** orders":

```
SELECT c.name, o.id
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id AND o.status = 'paid';
```

If `o.status = 'paid'` were in the WHERE, all customers without an order would disappear, and it would be an INNER JOIN again.

### The newest order of each customer

```
SELECT customer_id, id, created_at
FROM (
  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC, id DESC) AS rn
  FROM orders AS o
) AS numbered
WHERE rn = 1;
```

### UNION

`UNION` puts results below each other and removes duplicates. `UNION ALL` keeps them and is faster.
#pit
Forgetting the join condition :: Each row is combined with each. 1,000 × 1,000 is a million.
Sum too high after a join :: An order with three items appears three times, and its total is counted three times. Sum first, then join.
Condition on the right table in the WHERE of a LEFT JOIN :: It turns into an INNER JOIN.
Assuming an order without ORDER BY :: The database may give the rows in any order. A test must not rely on it.
#iq
INNER vs LEFT JOIN? :: INNER only gives rows with a match. LEFT gives all rows on the left, with NULL where nothing fits.
How do you find customers without orders? :: LEFT JOIN with `WHERE o.id IS NULL`, or `NOT EXISTS`.
What is a self join? :: A table joined with itself, for example to show each employee with the name of their manager.
UNION vs UNION ALL? :: UNION removes duplicates, UNION ALL keeps all rows and is faster.
How do you get the newest order for each customer? :: With ROW_NUMBER, partitioned by customer and sorted by date descending, and then number 1.
Primary key vs foreign key? :: The primary key identifies a row uniquely. A foreign key refers to the primary key of another table and prevents orphaned rows.
#take
- LEFT JOIN plus IS NULL finds what's missing.
- Count the column of the right table.
- Conditions for the right side go into ON.
- No ORDER BY, no order.
#check
Every customer should appear, even without orders. Which join? || INNER || *LEFT, starting from customers || CROSS || LEFT, starting from orders :: The table whose rows must all stay is on the left.
After a join with order items, the revenue is three times too high. Why? || A wrong currency || *Orders appear once for each item || A missing index || NULL values :: Sum before joining.
#cards
What's missing on the right side :: `LEFT JOIN … WHERE o.id IS NULL`
Newest row of each group :: `ROW_NUMBER() OVER (PARTITION BY …)`
Put results together with duplicates :: `UNION ALL`

@@ sq-checks | Testing data: what to check in the database
#why
"The page says 'saved'. How do you know it's true?" Database and ETL testing is a job of its own in banks and insurance companies, and useful everywhere.
#model
The page is the **receipt**, and the database is the **till**. Auditors don't count receipts, they count the till.
#body
### After an action on the page

```
SELECT o.id, o.status, o.total, o.created_at, c.name
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
WHERE o.id = 981;
```

Check: is the row there exactly **once**? Do amounts, status, time (time zone!) and user match? Were stock and history changed too? After an error: was **nothing** left half done?

### Rules that should always hold

Such queries should find **no** rows. You can run them every night:

```
-- orders without a customer
SELECT o.id FROM orders AS o
LEFT JOIN customers AS c ON c.id = o.customer_id
WHERE c.id IS NULL;
```

```
-- total doesn't match the items
SELECT o.id, o.total, SUM(i.quantity * i.price) AS calculated
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
GROUP BY o.id, o.total
HAVING o.total <> SUM(i.quantity * i.price);
```

### Constraints

Try to break them: an empty required field, the same email twice, a customer that doesn't exist, a negative price. The **database** should refuse, not only the page.

### Transactions: ACID

| Letter | Meaning | Test |
|---|---|---|
| **Atomicity** | All or nothing | Cause an error in the middle |
| **Consistency** | Rules hold | Break a constraint |
| **Isolation** | Parallel actions don't disturb each other | Two people buy the last piece |
| **Durability** | Saved is saved | Restart directly afterwards |

### ETL: data from A to B

1. **Number**: same number of rows, minus those deliberately filtered out
2. **Sums**: total amounts the same
3. **Content**: compare samples or everything

```
SELECT id, total FROM source_orders
EXCEPT
SELECT id, total FROM target_orders;
```

Then the other way round. (In Oracle it's called `MINUS`.)

4. **Transformation**: dates, currencies, rounding, special characters
5. **Repeat**: if the job runs twice, nothing may be double

### Views, procedures, triggers, index

A **view** is a saved query. A **procedure** is a program in the database. A **trigger** runs by itself when data changes. An **index** makes reading faster and writing a little slower.

### Rules of behaviour

Read-only access for tests. Never change data by hand in production. If you change data in the test environment to prepare something, do it through the app or the API if possible, so that all rules apply.
#pit
Changing data directly with UPDATE for a test :: You skip rules and caches, and test a state that can't exist.
Only comparing the number of rows :: 1,000 rows can be 1,000 wrong ones.
Comparing money in FLOAT columns :: Rounding errors. Amounts belong in DECIMAL. Report that as a bug.
Forgetting time zones :: The database saves UTC, the page shows local time. 23:30 becomes another day.
#iq
What do you check in the database after saving? :: One row, right values and types, relations, time, changed neighbours such as stock, and no leftovers after errors.
What is ACID? :: Atomicity, consistency, isolation and durability: the guarantees of a transaction.
How do you test an ETL job? :: Compare number and sums, then content with EXCEPT in both directions, check transformations and bad data, and run it twice.
What is an index, and what does it cost? :: A sorted structure that speeds up searching. It needs space and makes writing a little slower.
How do you test that two people can't buy the last piece? :: Send two requests at the same time and check that one wins, stock is 0 and not −1, and there's one order.
View vs table? :: A view is a saved query without its own data. A materialised view stores the result.
#take
- "Saved" is only true in the database.
- Queries that must find nothing.
- Number, sums, content.
- Read-only for testers.
#check
Source and target both have 5,000 rows. Is the ETL job correct? || Yes || *Not proven, compare the contents too || Only if it was fast || Only with an index :: The number says nothing about the values.
#cards
Rows in A that aren't in B :: `EXCEPT` (Oracle: `MINUS`)
All or nothing :: Atomicity
Data type for money :: `DECIMAL`

@@ sq-window | Window functions: rank, running totals and the previous row
#why
Window functions turn hard questions into short queries: rank customers, compute running totals, compare each month with the one before. Testing rounds ask about them more and more, especially the difference between `ROW_NUMBER`, `RANK` and `DENSE_RANK`.
#model
A window function is **a teacher writing each student's rank on their own answer sheet**. Every sheet stays on the desk, nothing is grouped together, and each one gets an extra number based on the others.
#body
### GROUP BY vs window

```
-- one row per customer
SELECT customer_id, SUM(total) FROM orders GROUP BY customer_id;

-- every order stays, with the customer's total next to it
SELECT id, customer_id, total,
       SUM(total) OVER (PARTITION BY customer_id) AS customer_total
FROM orders;
```

`PARTITION BY` is like `GROUP BY`, but the rows aren't collapsed.

### ROW_NUMBER, RANK, DENSE_RANK

For totals 900, 900, 800:

| total | ROW_NUMBER | RANK | DENSE_RANK |
|---|---|---|---|
| 900 | 1 | 1 | 1 |
| 900 | 2 | 1 | 1 |
| 800 | 3 | **3** | **2** |

- `ROW_NUMBER`: always unique, ties get an arbitrary order unless you add a tie-breaker.
- `RANK`: ties share, then a gap.
- `DENSE_RANK`: ties share, no gap. Use it for "the second highest value".

### Top 3 orders per city

```
SELECT *
FROM (
  SELECT o.id, c.city, o.total,
         DENSE_RANK() OVER (PARTITION BY c.city ORDER BY o.total DESC) AS place
  FROM orders o JOIN customers c ON c.id = o.customer_id
) ranked
WHERE place <= 3;
```

Window functions can't be used in `WHERE` directly, so wrap them in a subquery or a CTE.

### Running totals and moving averages

```
SELECT created_at::date AS day,
       SUM(total) AS sales,
       SUM(SUM(total)) OVER (ORDER BY created_at::date) AS running_total,
       AVG(SUM(total)) OVER (ORDER BY created_at::date
                             ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS avg_7_days
FROM orders
GROUP BY created_at::date;
```

The `ROWS BETWEEN` part is the **frame**: which rows around the current one are used.

### The previous and next row: LAG and LEAD

```
SELECT month, sales,
       LAG(sales) OVER (ORDER BY month) AS last_month,
       ROUND(100.0 * (sales - LAG(sales) OVER (ORDER BY month))
             / LAG(sales) OVER (ORDER BY month), 1) AS growth_pct
FROM monthly_sales;
```

The first month has no previous row, so `LAG` gives `NULL`.

### Share of the total

```
SELECT city, SUM(total) AS sales,
       ROUND(100.0 * SUM(total) / SUM(SUM(total)) OVER (), 1) AS pct
FROM orders o JOIN customers c ON c.id = o.customer_id
GROUP BY city;
```

`OVER ()` with nothing inside means "all rows".

### Testing with window functions

- Find the latest row per key, to check that an update created a new version.
- Find gaps in sequences: `id - LAG(id) OVER (ORDER BY id) > 1`.
- Compare each day's count with the previous day's to spot a load that's missing data.

Window functions work in PostgreSQL, MySQL 8, SQL Server, Oracle and SQLite.
#pit
`ROW_NUMBER` when ties matter :: Two equal values get different numbers, and one of them is dropped.
Using a window function in `WHERE` :: It's not allowed. Filter in an outer query.
Forgetting `ORDER BY` in the window :: Running totals and `LAG` need an order, or the result is undefined.
Integer division for percentages :: `100 * 1 / 3` is 33 in some databases. Multiply by `100.0`.
#iq
What is a window function? :: A function that computes a value over a set of rows related to the current row, without collapsing them like `GROUP BY`. It uses `OVER`, with optional `PARTITION BY`, `ORDER BY` and a frame.
ROW_NUMBER vs RANK vs DENSE_RANK? :: `ROW_NUMBER` gives unique numbers. `RANK` gives ties the same number and leaves gaps. `DENSE_RANK` gives ties the same number without gaps.
How do you get the top 3 per group? :: Rank within each group with `DENSE_RANK() OVER (PARTITION BY group ORDER BY value DESC)` in a subquery, and keep rows with rank 3 or less.
How do you calculate a running total? :: `SUM(value) OVER (ORDER BY date)`, optionally with `PARTITION BY` for one total per group.
What do LAG and LEAD do? :: They return a value from the previous or next row in the window order, for comparisons such as month-on-month growth.
Why can't you filter on a window function in WHERE? :: `WHERE` is applied before window functions are calculated. Use a subquery or CTE, or `QUALIFY` where the database supports it.
#take
- `PARTITION BY` keeps the rows.
- Ties: `RANK` leaves gaps, `DENSE_RANK` doesn't.
- `SUM() OVER (ORDER BY ...)` is a running total.
- `LAG` for the previous row.
- Filter on window results in an outer query.
#check
Totals 500, 400, 400, 300. DENSE_RANK of 300 is… || 4 || *3 || 2 || 1 :: Ties share 2, and there's no gap.
Which gives each order's customer total while keeping every order? || GROUP BY customer_id || *SUM(total) OVER (PARTITION BY customer_id) || HAVING || DISTINCT :: The window doesn't collapse rows.
#cards
Ranking without gaps :: `DENSE_RANK()`
Previous row's value :: `LAG(col) OVER (ORDER BY ...)`
Share of all rows :: `SUM(x) OVER ()`

@@ sq-change | Changing data safely: inserts, updates, transactions and CTEs
#why
Testers create test data, fix test environments and sometimes run updates. Interviewers ask how you'd do that without damaging data: transactions, checking before changing, inserting test data, and CTEs to keep long queries readable.
#model
Changing data is **surgery**. You check the patient first (SELECT), you work under anaesthesia that can be reversed (a transaction), and you count the instruments before closing (check the number of changed rows).
#body
### SELECT before UPDATE

```
-- first: which rows would change?
SELECT id, status FROM orders WHERE status = 'pending' AND created_at < now() - interval '30 days';

-- then the same WHERE
UPDATE orders SET status = 'expired'
WHERE status = 'pending' AND created_at < now() - interval '30 days';
```

The most common accident is an `UPDATE` or `DELETE` without `WHERE`, which changes every row.

### Transactions

```
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
-- check: the total is unchanged, two rows were updated
COMMIT;      -- or ROLLBACK;
```

Inside a transaction you can check the result and undo it with `ROLLBACK`. Many database tools commit automatically after each statement unless you start a transaction yourself.

### Test data

```
INSERT INTO customers (name, city) VALUES ('Test Asha', 'Pune'), ('Test Ravi', 'Delhi');

INSERT INTO orders (customer_id, status, total, created_at)
SELECT id, 'paid', 999, now() FROM customers WHERE name LIKE 'Test %';

-- PostgreSQL: many rows at once
INSERT INTO orders (customer_id, status, total, created_at)
SELECT 1, 'paid', (random() * 5000)::int, now() - (g || ' days')::interval
FROM generate_series(1, 1000) AS g;
```

Mark test data clearly, for example with a name prefix or a flag, so it's easy to find and remove.

### Insert or update: upsert

```
-- PostgreSQL
INSERT INTO stock (sku, qty) VALUES ('PEN-01', 50)
ON CONFLICT (sku) DO UPDATE SET qty = EXCLUDED.qty;

-- MySQL
INSERT INTO stock (sku, qty) VALUES ('PEN-01', 50)
ON DUPLICATE KEY UPDATE qty = VALUES(qty);
```

Standard SQL, SQL Server and Oracle use `MERGE`.

### Delete duplicates, keep one

```
DELETE FROM customers
WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS rn
    FROM customers
  ) d
  WHERE rn > 1
);
```

Run the inner `SELECT` first to see what would go.

### CTEs: queries in steps

```
WITH paid AS (
  SELECT customer_id, SUM(total) AS spent
  FROM orders WHERE status = 'paid'
  GROUP BY customer_id
),
top AS (
  SELECT customer_id FROM paid WHERE spent > 10000
)
SELECT c.name, p.spent
FROM top t JOIN paid p USING (customer_id) JOIN customers c ON c.id = t.customer_id;
```

A CTE (`WITH`) names a step, so a long query reads top to bottom. A **recursive** CTE can walk a tree, such as categories or managers.

### Isolation, briefly

Two transactions at the same time can see each other's changes in different ways, depending on the isolation level. When testing double payments or stock, two sessions running the same update at once show whether the app locks rows correctly.
#pit
UPDATE or DELETE without WHERE :: Every row changes. Run the SELECT with the same WHERE first.
Forgetting that the tool commits automatically :: There's nothing to roll back. Start a transaction.
Test data that looks like real data :: Nobody dares delete it later. Mark it clearly.
Running changes on production "just once" :: Use the agreed process and a reviewed script, never ad-hoc queries.
#iq
How do you update data safely? :: Run a SELECT with the same WHERE first, start a transaction, run the update, check the number of rows and the result, then commit or roll back.
What is a transaction? :: A group of statements that succeed or fail together. `COMMIT` saves them, `ROLLBACK` undoes them, and other sessions don't see uncommitted changes.
How do you create a lot of test data with SQL? :: `INSERT ... SELECT` from existing rows, or a generated series in PostgreSQL, with clear markers so the data can be removed later.
What is an upsert? :: Insert a row, or update it if the key already exists: `ON CONFLICT ... DO UPDATE` in PostgreSQL, `ON DUPLICATE KEY UPDATE` in MySQL, `MERGE` elsewhere.
How do you delete duplicates and keep one row? :: Number the rows per duplicate key with `ROW_NUMBER` and delete those with a number above 1, after checking them with a SELECT.
What is a CTE? :: A named subquery written with `WITH`, which makes long queries readable step by step. Recursive CTEs can walk hierarchies.
#take
- SELECT with the same WHERE first.
- Change inside a transaction, then check.
- Mark test data.
- Upsert with `ON CONFLICT` or `MERGE`.
- CTEs for queries in steps.
#check
You ran DELETE in a tool with auto-commit on. Can you ROLLBACK? || Yes || *No, it's already committed || Only for 5 minutes || Only in MySQL :: Start a transaction with BEGIN first.
Which keeps one row per email and deletes the rest? || DISTINCT || *ROW_NUMBER() OVER (PARTITION BY email ORDER BY id), delete rn > 1 || GROUP BY email || TRUNCATE :: Number the copies and remove all but the first.
#cards
Undo changes in a transaction :: `ROLLBACK`
Insert or update in PostgreSQL :: `ON CONFLICT ... DO UPDATE`
Named step in a query :: CTE (`WITH`)

@@ sq-practice | Practice queries that interviews ask
#why
These queries come up again and again in testing interviews: employees earning more than their manager, customers who bought two specific products, days in a row, a pivot with CASE. Practice with them makes the real round feel familiar.
#model
These queries are **standard moves in chess**. Once you've seen the knight fork a few times, you spot it in a new game at once.
#body
Tables: `employees(id, name, salary, dept_id, manager_id)`, `departments(id, name)`, plus `customers`, `orders` and `order_items(order_id, product, qty, price)`.

### 1. Employees who earn more than their manager

```
SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.salary > m.salary;
```

A **self join**: the same table twice, with two aliases.

### 2. Highest salary in each department

```
SELECT d.name, e.name, e.salary
FROM employees e
JOIN departments d ON d.id = e.dept_id
WHERE e.salary = (SELECT MAX(salary) FROM employees WHERE dept_id = e.dept_id);
```

Ties return several people, which is usually right.

### 3. Departments with no employees

```
SELECT d.name
FROM departments d
WHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.id);
```

### 4. Customers who bought both pens and notebooks

```
SELECT o.customer_id
FROM orders o
JOIN order_items i ON i.order_id = o.id
WHERE i.product IN ('pen', 'notebook')
GROUP BY o.customer_id
HAVING COUNT(DISTINCT i.product) = 2;
```

### 5. Orders per status, as columns

```
SELECT customer_id,
       COUNT(*) FILTER (WHERE status = 'paid')     AS paid,
       SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END) AS refunded
FROM orders
GROUP BY customer_id;
```

`CASE` inside `SUM` works everywhere. `FILTER` is shorter but only in some databases, such as PostgreSQL.

### 6. Customers who ordered on 3 days in a row

```
WITH days AS (
  SELECT DISTINCT customer_id, created_at::date AS d FROM orders
),
grouped AS (
  SELECT customer_id, d,
         d - (ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY d))::int AS grp
  FROM days
)
SELECT DISTINCT customer_id
FROM grouped
GROUP BY customer_id, grp
HAVING COUNT(*) >= 3;
```

Subtracting the row number from the date gives the same value for days in a row. This is called the **gaps and islands** pattern.

### 7. First order date of each customer, and orders since

```
SELECT customer_id,
       MIN(created_at) AS first_order,
       COUNT(*) FILTER (WHERE created_at >= now() - interval '90 days') AS last_90_days
FROM orders
GROUP BY customer_id;
```

### 8. The nth highest salary

```
SELECT DISTINCT salary
FROM (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r FROM employees) x
WHERE r = 3;
```

Without window functions: `ORDER BY salary DESC LIMIT 1 OFFSET 2` on the distinct salaries.

### 9. Check a total against its items

```
SELECT o.id, o.total, SUM(i.qty * i.price) AS items_total
FROM orders o
JOIN order_items i ON i.order_id = o.id
GROUP BY o.id, o.total
HAVING o.total <> SUM(i.qty * i.price);
```

A typical tester's query: every row returned is a defect.

### 10. Employees with their manager's manager

```
SELECT e.name, m.name AS manager, mm.name AS managers_manager
FROM employees e
LEFT JOIN employees m  ON m.id = e.manager_id
LEFT JOIN employees mm ON mm.id = m.manager_id;
```

`LEFT JOIN` keeps the top boss, who has no manager.
#pit
Inner join for a hierarchy :: The person without a manager disappears. Use `LEFT JOIN`.
`COUNT(product) = 2` instead of `COUNT(DISTINCT product)` :: Two pens count as two products.
`LIMIT ... OFFSET` without `DISTINCT` :: Equal salaries take two places.
Writing the whole query at once :: Build it in steps and run each one.
#iq
Find employees who earn more than their manager. :: Self join `employees e` to `employees m ON m.id = e.manager_id` and filter `e.salary > m.salary`.
Find the highest-paid employee in each department. :: A correlated subquery comparing each salary with the department's maximum, or `RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) = 1`.
Find customers who bought both product A and product B. :: Filter items to A and B, group by customer, and keep groups with `COUNT(DISTINCT product) = 2`.
How do you turn rows into columns in SQL? :: With conditional aggregation: `SUM(CASE WHEN status = 'x' THEN 1 ELSE 0 END)` per value, or `FILTER`, or a database's `PIVOT`.
How do you find consecutive days? :: The gaps and islands pattern: subtract a row number from the date per customer. Consecutive days get the same result, so group by it and count.
How would you check that order totals match their items? :: Join orders to their items, group by order, and return orders where the stored total differs from the sum of quantity × price.
#take
- Self join for managers.
- `HAVING COUNT(DISTINCT ...)` for "both".
- `CASE` inside `SUM` for pivots.
- Gaps and islands for days in a row.
- Return the bad rows: each one is a defect.
#check
Which finds departments without employees? || INNER JOIN employees || *NOT EXISTS (SELECT 1 FROM employees WHERE dept_id = d.id) || GROUP BY dept_id || COUNT(*) = 0 in WHERE :: NOT EXISTS keeps departments with no match.
"Bought both pen and notebook": the HAVING clause is… || COUNT(*) = 2 || *COUNT(DISTINCT product) = 2 || SUM(qty) = 2 || MAX(product) = 'pen' :: Each product must appear at least once.
#cards
The same table joined to itself :: Self join
Rows to columns without PIVOT :: `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`
Pattern for consecutive days :: Gaps and islands
