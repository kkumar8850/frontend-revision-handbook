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
