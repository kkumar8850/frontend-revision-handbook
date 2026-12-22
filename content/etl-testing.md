@@ et-basics | Data and ETL testing: what it is and what you check
#why
Banks, insurers, retailers and analytics teams hire data testers, and the questions are different from web testing: what ETL means, what a data warehouse is, what a mapping document is, and what kinds of checks you run. A clear overview gets you through the first round.
#model
An ETL pipeline is a **water treatment plant**. Water comes from many rivers (sources), is filtered and treated (transformed), and flows into the city's tanks (the warehouse). A data tester checks that no water is lost, nothing dirty gets through, and the treatment did what it promised.
#body
### ETL and ELT

| | ETL | ELT |
|---|---|---|
| Steps | Extract, **transform**, then load | Extract, load, then **transform inside** the warehouse |
| Where the work happens | An ETL tool or server | The warehouse itself |
| Typical tools | Informatica, Talend, SSIS, Azure Data Factory | Snowflake, BigQuery, Databricks with dbt |

Most new projects use ELT, but testers check the same things in both.

### The layers

| Layer | Holds |
|---|---|
| Source | Application databases, files, APIs |
| Staging (raw) | A copy of the source, little changed |
| Clean or integration layer | Cleaned, joined, standard types |
| Warehouse or marts | Facts and dimensions for reports |
| Reports | Dashboards in Power BI, Tableau and others |

Data can go wrong at every arrow between layers.

### Facts and dimensions

A **star schema** has a fact table in the middle and dimension tables around it.

- **Fact**: measurements of events, such as order lines with quantity and amount, plus keys to dimensions.
- **Dimension**: descriptions, such as customer, product, date, store.

### Slowly changing dimensions (SCD)

What happens when a customer moves from Pune to Delhi?

| Type | Behaviour | Test |
|---|---|---|
| SCD 1 | Overwrite the old value | Only one row, with Delhi |
| SCD 2 | Keep history: close the old row, add a new one | Old row has an end date and `is_current = 0`, new row is current, exactly one current row |
| SCD 3 | Keep the previous value in a column | `city = Delhi`, `previous_city = Pune` |

SCD 2 is asked about most, because it's easy to break.

### The mapping document

The source-to-target mapping says, for each target column: where the data comes from, the transformation, and the rules. It's the tester's main test basis.

| Target column | Source | Rule |
|---|---|---|
| `customer_name` | `crm.customers.first_name`, `last_name` | Trim, join with a space, title case |
| `order_amount_inr` | `orders.amount`, `orders.currency` | Convert to INR with the day's rate, 2 decimals |
| `order_date_key` | `orders.created_at` | Date in IST as `yyyymmdd` |

### What data testers check

| Check | Question |
|---|---|
| Completeness | Did every expected row arrive? |
| Accuracy | Are the values right after the transformation? |
| Consistency | Do totals agree between layers and systems? |
| Validity | Types, formats, allowed values |
| Uniqueness | No duplicate keys |
| Referential integrity | Every fact points to an existing dimension row |
| Timeliness | Did the load finish on time? |
| Reports | Does the dashboard show what the warehouse holds? |

### Full and incremental loads

A **full load** replaces everything. An **incremental load** brings only new and changed rows, using a timestamp or change data capture (CDC). Incremental loads need extra tests: late-arriving rows, updates, deletes, and running the same load twice.
#pit
Testing only row counts :: Counts can match while every amount is wrong. Check values and totals too.
Testing the report and not the layers :: When the number is wrong, you don't know where it went wrong.
Ignoring the mapping document :: Without it you test what you think the rule is.
Only testing full loads :: Production runs incremental loads, with updates and deletes.
#iq
What is ETL? :: Extract, transform, load: data is taken from sources, cleaned and changed by rules, and loaded into a target such as a data warehouse.
ETL vs ELT? :: In ETL the transformation happens before loading, in a separate tool. In ELT raw data is loaded first and transformed inside the warehouse, often with dbt.
What is a fact table and a dimension table? :: A fact table stores measurements of events with keys to dimensions. Dimension tables describe the who, what, where and when, such as customers or products.
Explain SCD Type 2. :: When a tracked attribute changes, the current row is closed with an end date and a new row is added with the new value, so history is kept. Exactly one row per key should be current.
What is a source-to-target mapping document? :: A specification that lists each target column, its source columns and the transformation rules. It's the main basis for ETL test cases.
What do you check in ETL testing? :: Completeness, accuracy of transformations, consistency between layers, validity of types and formats, uniqueness, referential integrity, timeliness and the final reports.
Full vs incremental load? :: A full load reloads all data. An incremental load processes only new and changed records, which needs tests for updates, deletes, late data and reruns.
#take
- Know the layers, test at each arrow.
- Facts measure, dimensions describe.
- SCD 2 keeps history, one current row per key.
- The mapping document is the test basis.
- Counts, values, totals, keys and timeliness.
#check
A customer's city changes, and the warehouse keeps both rows with dates. Which SCD type? || Type 1 || *Type 2 || Type 3 || Type 0 :: Type 2 adds a new row and closes the old one.
Row counts match between source and target. Is the load correct? || Yes || *Not necessarily, values may still be wrong || Only for SCD 1 || Only for full loads :: Counts don't prove the transformation.
#cards
Transform inside the warehouse :: ELT
Table of measurements in a star schema :: Fact table
Loading only changed rows :: Incremental load (CDC)

@@ et-checks | ETL checks with SQL: counts, reconciliation, duplicates and keys
#why
Data testing interviews are mostly SQL: compare source and target, find duplicates, find orphan rows, check a transformation. These queries are the core of the job, and interviewers often ask you to write them on the spot.
#model
Reconciliation is **counting cash at the end of a shift**. The number of notes, the total amount, and the amount for each denomination must all match the register. One check alone can hide a mistake that another reveals.
#body
### Counts

```
SELECT COUNT(*) FROM src.orders WHERE order_date = DATE '2026-12-20';
SELECT COUNT(*) FROM dw.fact_orders WHERE order_date_key = 20261220;
```

If they differ, find which rows are missing before anything else. Rows rejected on purpose must be in a reject table, so: source = target + rejected.

### Rows missing or extra: EXCEPT / MINUS

```
-- in the source but not in the target
SELECT order_id FROM src.orders WHERE order_date = DATE '2026-12-20'
EXCEPT
SELECT order_id FROM dw.fact_orders WHERE order_date_key = 20261220;
```

Swap the two queries for rows that are in the target only. Oracle calls it `MINUS`. A `LEFT JOIN ... WHERE t.id IS NULL` does the same and works everywhere.

### Values: compare after the rule

```
SELECT s.order_id, s.amount * r.rate_to_inr AS expected, t.order_amount_inr AS actual
FROM src.orders s
JOIN src.fx_rates r ON r.currency = s.currency AND r.rate_date = s.order_date
JOIN dw.fact_orders t ON t.order_id = s.order_id
WHERE ROUND(s.amount * r.rate_to_inr, 2) <> t.order_amount_inr;
```

Apply the mapping rule to the source in SQL and compare with the target. Any row returned is a defect.

### Totals and checksums

```
SELECT store_id, SUM(amount), COUNT(*) FROM src.orders GROUP BY store_id;
SELECT store_id, SUM(order_amount), COUNT(*) FROM dw.fact_orders GROUP BY store_id;
```

Totals by group show **where** a difference is. For big tables, compare a hash of each row or of each group between the two systems.

### Duplicates

```
SELECT order_id, COUNT(*)
FROM dw.fact_orders
GROUP BY order_id
HAVING COUNT(*) > 1;
```

### Orphans: referential integrity

```
SELECT f.order_id, f.customer_key
FROM dw.fact_orders f
LEFT JOIN dw.dim_customer c ON c.customer_key = f.customer_key
WHERE c.customer_key IS NULL;
```

Many warehouses don't enforce foreign keys, so this check matters. A common design uses a special "unknown" customer row (key `-1`) instead of missing keys, and you check that it's used, not ignored.

### Nulls, formats and ranges

```
SELECT COUNT(*) FROM dw.dim_customer WHERE email IS NULL OR email NOT LIKE '%_@_%._%';
SELECT COUNT(*) FROM dw.fact_orders WHERE order_amount_inr < 0;
SELECT MIN(order_date_key), MAX(order_date_key) FROM dw.fact_orders;
```

### SCD 2 checks

```
-- more than one current row for a customer
SELECT customer_id FROM dw.dim_customer WHERE is_current = 1
GROUP BY customer_id HAVING COUNT(*) > 1;

-- overlapping date ranges
SELECT a.customer_id
FROM dw.dim_customer a
JOIN dw.dim_customer b
  ON a.customer_id = b.customer_id AND a.customer_key < b.customer_key
 AND a.valid_from < b.valid_to AND b.valid_from < a.valid_to;
```

### Truncation and types

Compare the longest values: `MAX(LENGTH(name))` in source and target. A 120-character name loaded into a `VARCHAR(100)` column may be cut silently. Also check decimals (rounding), dates (time zones) and special characters (encoding).
#pit
Only comparing totals :: A +100 and a −100 error cancel out. Also compare by group and by row.
Using `NOT IN` with a column that has nulls :: It returns no rows at all. Use `NOT EXISTS` or a left join.
Ignoring rejected rows :: Source and target differ on purpose. Check that source = target + rejected.
Forgetting time zones in date keys :: Orders at 11:30 p.m. IST fall on the next day in UTC.
#iq
How do you check that all source rows reached the target? :: Compare counts, then find the actual missing rows with `EXCEPT`, `MINUS` or a left join with `IS NULL`, and account for rejected rows.
How do you test a transformation rule? :: Apply the rule from the mapping document to the source data in SQL, join with the target on the key, and return rows where the expected and actual values differ.
How do you find duplicates in a target table? :: `GROUP BY` the business key with `HAVING COUNT(*) > 1`.
How do you check referential integrity in a warehouse? :: Left join the fact table to each dimension on its key and look for rows where the dimension key is null. Also check the use of an "unknown" member.
How do you test an SCD 2 dimension? :: Check exactly one current row per key, no overlapping or gapped date ranges, the old row closed when an attribute changes, and no new row when nothing changed.
What is data reconciliation? :: Comparing data between source and target by counts, totals by group, and row-level values or hashes, to show they agree after the load.
Why is `NOT IN` risky in these queries? :: If the subquery returns any null, `NOT IN` returns no rows, which hides missing data. `NOT EXISTS` or a left join is safe.
#take
- Counts first, then the missing rows themselves.
- Apply the rule to the source and compare.
- Totals by group show where.
- Duplicates with `HAVING`, orphans with a left join.
- Check SCD 2 for one current row and no overlaps.
#check
Which finds orders in the fact table whose customer doesn't exist? || INNER JOIN dim_customer || *LEFT JOIN dim_customer ... WHERE c.customer_key IS NULL || GROUP BY customer_key || UNION :: Rows without a match have null dimension columns.
Source has 1,000 rows, target 985, reject table 15. The load is… || Missing 15 rows || *Complete, if the 15 rejects are valid rejections || Has duplicates || Incremental :: Source = target + rejected.
#cards
Rows in A not in B (Oracle) :: `MINUS`
Find duplicate keys :: `GROUP BY key HAVING COUNT(*) > 1`
Safe alternative to NOT IN :: `NOT EXISTS`

@@ et-migration | Testing data migrations and reports
#why
Moving to a new system, a new database or the cloud is a big project, and the data must arrive complete and correct. Interviewers ask how you'd plan migration testing, how you compare millions of rows, and how you check that a dashboard shows the right numbers.
#model
A data migration is **moving house**. You make a list of everything, pack it carefully, count the boxes at both ends, open some boxes to check nothing broke, and keep the old house until you're sure you have everything.
#body
### A migration test plan

1. **Understand** the source and target models and the mapping, including what's dropped or merged.
2. **Profile** the source data: counts, nulls, formats, odd values. Old systems hold surprises, such as dates in 1900 or phone numbers in name fields.
3. **Rehearse**: run the full migration in a test environment, more than once.
4. **Reconcile**: counts, totals and values between old and new.
5. **Test the application** on the migrated data: real users' flows, reports, searches.
6. **Measure** how long it takes, to plan the cut-over window.
7. **Test the rollback**: can you go back if it fails?

### Comparing everything or a sample?

| Approach | When |
|---|---|
| Full comparison of every row | Money, balances, legal data. Compare hashes if the tables are big. |
| Totals by group | Quick check for all data, shows where differences are |
| Sample of rows | Large, less critical data, with the sample chosen by risk |

A useful mix: totals and counts for everything, full comparison for critical tables, and a sample with tricky cases: very old records, special characters, nulls, the longest values.

### Things that often break

- Character encoding: names like "Ré" or Hindi text turn into `?` or odd symbols
- Decimal precision and rounding
- Dates and time zones, and dates far in the past or future
- Leading zeros in codes
- Default values filled where the source had nulls
- Relationships between records when ids change: keep a mapping table from old to new ids

### Cut-over

On the day: freeze changes in the old system, run the final migration, reconcile, run smoke tests, then open the new system. Agree **go / no-go** criteria in advance, such as "all balances match to the paisa".

### Testing reports and dashboards

- Compare report numbers with a SQL query on the warehouse for the same filters.
- Check filters, totals, drill-downs and date ranges, especially month and year boundaries.
- Check that the report's definition matches the business: is "revenue" with or without tax and refunds?
- Row-level security: a regional manager sees only their region.
- Refresh: does the dashboard show today's data after the nightly load?

### After going live

Keep reconciliation reports running for a while, and keep the old system readable, so questions like "what did this account show before?" can be answered.
#pit
Migrating once, right before go-live :: The first full run always finds problems. Rehearse several times.
No rollback plan :: If the new system fails on day one, nobody knows how to go back.
Checking only that the data arrived :: Users must also be able to work with it in the new application.
Comparing a random sample only :: The rare, old, odd records are where migrations fail. Sample by risk.
#iq
How do you test a data migration? :: Understand the mapping, profile the source, rehearse the full migration, reconcile counts, totals and values, test the application with migrated data, time the run, and test rollback.
How do you compare very large tables? :: Counts and totals by group for everything, row-level comparison by hash for critical tables, and risk-based samples for the rest.
What problems are common in migrations? :: Encoding of special characters, precision, dates and time zones, leading zeros, wrong defaults for nulls, and broken relationships when ids change.
What are go / no-go criteria? :: Agreed conditions for switching to the new system, such as all balances matching and smoke tests passing, decided before the cut-over.
How do you test a BI dashboard? :: Compare its numbers with SQL on the warehouse for the same filters, test filters and date boundaries, check definitions with the business, row-level security and data refresh.
Why rehearse a migration? :: To find data problems early, measure the run time for the cut-over window, and practice the steps, including rollback.
#take
- Profile, rehearse, reconcile, then test the app.
- Full comparison for money, totals for all.
- Sample the odd and old records.
- Go / no-go criteria and rollback before the day.
- Dashboards: compare with SQL and check definitions.
#check
Customer names with accented letters show as "?" after migration. Most likely cause? || Duplicates || *Character encoding || SCD 2 || Truncation :: The text was read or written in the wrong encoding.
Which data needs a full row-by-row comparison? || Old log files || *Account balances || Product images || Session data :: Money and legal data can't rely on samples.
#cards
Conditions agreed for switching systems :: Go / no-go criteria
Compare big tables quickly :: Hashes per row or group
Check before migrating :: Data profiling

@@ et-auto | Automating data tests: Python, dbt and data quality tools
#why
Running the same SQL checks by hand every night doesn't scale. Interviewers ask how you'd automate data testing, which tools you know, how data quality checks fit into a pipeline, and what a data contract is.
#model
Automated data checks are **smoke detectors in every room**. You don't stand in each room watching for fire. The detectors are always on, and they shout when something's wrong.
#body
### SQL checks with pytest

```
import pytest

CHECKS = {
    "no duplicate orders": "SELECT COUNT(*) FROM (SELECT order_id FROM dw.fact_orders GROUP BY order_id HAVING COUNT(*) > 1) d",
    "no orphan customers": "SELECT COUNT(*) FROM dw.fact_orders f LEFT JOIN dw.dim_customer c ON c.customer_key = f.customer_key WHERE c.customer_key IS NULL",
    "no negative amounts": "SELECT COUNT(*) FROM dw.fact_orders WHERE order_amount_inr < 0",
}

@pytest.mark.parametrize("name, sql", CHECKS.items(), ids=list(CHECKS))
def test_warehouse(name, sql, warehouse):
    bad = warehouse.execute(sql).scalar()
    assert bad == 0, f"{name}: {bad} rows"
```

Each check returns the number of bad rows, and zero means it passed. The checks live in Git, are reviewed, and run in CI.

### Comparing with pandas

```
src = pd.read_sql("SELECT order_id, amount FROM orders WHERE day = %(d)s", source_db, params={"d": day})
tgt = pd.read_sql("SELECT order_id, amount FROM fact_orders WHERE day = %(d)s", warehouse, params={"d": day})
m = src.merge(tgt, on="order_id", how="outer", suffixes=("_src", "_tgt"), indicator=True)
missing = m[m["_merge"] == "left_only"]
extra = m[m["_merge"] == "right_only"]
diff = m[(m["_merge"] == "both") & ((m["amount_src"] - m["amount_tgt"]).abs() > 0.01)]
```

Good for comparing two different databases. For very large tables, compare totals by group or hashes in each database instead of loading all rows.

### dbt tests

In ELT projects, dbt defines tests next to the models:

```
models:
  - name: fact_orders
    columns:
      - name: order_id
        tests: [unique, not_null]
      - name: customer_key
        tests:
          - relationships:
              to: ref('dim_customer')
              field: customer_key
      - name: status
        tests:
          - accepted_values:
              values: ["paid", "refunded", "cancelled"]
```

`dbt test` runs them after each build. Custom tests are SQL queries that return bad rows. dbt also has **unit tests** for a model's logic with small fixed inputs.

### Data quality tools

| Tool | Approach |
|---|---|
| Great Expectations | "Expectations" in Python, with reports |
| Soda | Checks written in a simple YAML language |
| dbt tests | Tests next to dbt models |
| Cloud tools | Built into warehouses and pipeline services |

### Where checks run

- **Before loading**: check the incoming file. Is it complete, are the columns right, is it today's file?
- **After each step**: stop the pipeline if a critical check fails, so bad data doesn't reach reports.
- **On a schedule**: freshness ("the table was updated in the last 24 hours") and volume ("today's row count is within 30% of the usual").

Orchestrators such as Airflow run the steps and the checks, and alert on failure.

### Data contracts

A data contract is an agreement between the team that produces data and the teams that use it: the schema, types, allowed values, freshness and who owns it. Breaking changes, such as renaming a column, are checked in CI before they reach the pipeline.
#pit
Checks that only print results :: Nobody reads them. Fail the pipeline or alert.
Loading two huge tables into pandas :: Memory runs out. Compare totals or hashes inside the databases.
Testing only after the final layer :: The error may have entered three steps earlier. Check at each step.
Fixed thresholds for volume :: Sales double during Diwali. Compare with the same day last week or a moving average.
#iq
How would you automate ETL testing? :: Write each check as SQL that returns bad rows, keep them in Git, run them with pytest or the pipeline's test framework after each step, and fail or alert when a critical check finds rows.
What is dbt, and how does it test data? :: A tool for transforming data in the warehouse with SQL models. Tests such as unique, not_null, relationships and accepted_values are declared in YAML and run with `dbt test`.
What do Great Expectations and Soda do? :: They let you define data quality checks, such as allowed values, ranges and freshness, run them against data, and report or fail when checks don't pass.
Where in a pipeline do data checks belong? :: On incoming files before loading, after each transformation step to stop bad data early, and on a schedule for freshness and volume.
What is a data contract? :: An agreement between data producers and consumers about schema, types, allowed values, freshness and ownership, checked automatically so breaking changes are caught early.
How do you compare data between two different databases? :: Compare counts and totals by group in each, then row-level values or hashes for critical tables, using Python with pandas for manageable sizes.
#take
- Every check is SQL that returns bad rows.
- Keep checks in Git and run them in the pipeline.
- dbt tests next to the models.
- Check at each step, not only at the end.
- Freshness and volume on a schedule.
#check
A dbt test that fails when a fact's customer_key isn't in dim_customer is… || unique || not_null || *relationships || accepted_values :: It checks referential integrity.
Today's file has 40% fewer rows than usual. Which check catches it? || A uniqueness check || *A volume check || A schema check || A not_null check :: Volume checks compare with normal counts.
#cards
Run dbt's data tests :: `dbt test`
Data quality checks in YAML :: Soda
Check that data was updated recently :: Freshness check

@@ et-cases | Data testing situations: what would you do?
#why
Senior data testing rounds are mostly situations: the numbers don't match, a job ran twice, the CFO's dashboard is wrong on the first of the month. They test whether you can narrow down a problem layer by layer and communicate clearly.
#model
Finding a data error is **following a leak back up a pipe**. Check the water at each joint. Where it's still clean, the leak is further down. Where it turns dirty, you've found the joint.
#body
### "Counts match, but the total amount doesn't."

1. Compare totals **by group** (store, day, currency) to find where the difference is.
2. In that group, compare row by row.
3. Typical causes: currency conversion on the wrong date, rounding at a different step, refunds counted as sales, duplicate rows balanced by missing ones.

### "The nightly job ran twice, and sales doubled."

The load isn't **idempotent**. Short term: remove the duplicate batch using the load id or timestamp, and recheck totals. Long term: loads should replace a partition (`DELETE` then `INSERT` for that date, or `MERGE` on the key) so a rerun gives the same result. Add a duplicate check that runs after every load.

### "Revenue on the dashboard is lower than in the finance system."

Find out first whether both mean the same thing: with or without tax, refunds, cancelled orders, which date (order date or payment date), which time zone. Many "wrong numbers" are different definitions. Then reconcile layer by layer: source → staging → warehouse → report.

### "Orders placed just after midnight show up on the previous day."

A classic time zone bug. Times are stored in UTC, and the job takes the date from the UTC time. An order at 2:00 a.m. IST on 21 December is 8:30 p.m. UTC on 20 December, so it's counted on the 20th. Every order between midnight and 5:30 a.m. IST lands on the wrong day. The fix: convert to IST before taking the date. Test with orders just before and after midnight, in both time zones.

### "Some customers appear twice in the dimension."

Check the SCD 2 logic: two current rows mean the old row wasn't closed. Also check the key: the same customer from two sources with different ids, or ids with different spaces or case.

### "The source file was late, and the load ran on yesterday's file."

The pipeline should check the file before loading: its date in the name or header, its row count, a control total. Without those checks, it loaded old data and nobody noticed. Add the checks and an alert.

### "A column was renamed in the source, and three reports broke."

A schema change reached the pipeline unannounced. Add schema checks at the start of the pipeline, and agree a data contract so the source team announces changes.

### How to report a data defect

- The query that shows it, and the number of affected rows
- Examples of 3 to 5 keys with expected and actual values
- The layer where it first appears
- The impact: which reports and decisions are affected
- Whether historical data needs fixing too
#pit
Fixing the report when the error is upstream :: The next report shows the same wrong number.
Deleting duplicate rows by hand without a fix :: The next rerun duplicates them again.
Arguing about numbers before agreeing definitions :: Many differences are about what's counted, not errors.
Reporting "data is wrong" without a query :: The developer has to repeat your investigation.
#iq
Counts match between source and target, but totals don't. What do you do? :: Compare totals by group to find where the difference is, then compare rows in that group, and check conversion, rounding, refunds and duplicates hidden by missing rows.
A load ran twice and doubled the data. How do you fix and prevent it? :: Remove the duplicate batch by its load id and recheck totals. Prevent it by making loads idempotent, replacing a partition or merging on keys, and adding a duplicate check after every load.
The dashboard and the finance system show different revenue. Where do you start? :: Agree on the definition first: tax, refunds, cancellations, which date and time zone. Then reconcile layer by layer to find where the numbers diverge.
How do time zones cause data defects? :: A job that selects a day in UTC for a business that works in IST misses or double-counts orders near midnight. Test with records near midnight in both time zones.
How do you protect a pipeline from late or wrong source files? :: Check the file's date, row count, control totals and schema before loading, and alert instead of loading when a check fails.
How do you report a data defect? :: With the query, the number of rows affected, a few examples with expected and actual values, the layer where it starts, the business impact and whether history needs fixing.
#take
- Narrow down by group, then by row.
- Make loads idempotent.
- Agree definitions before arguing numbers.
- Test records near midnight.
- Report with the query and examples.
#check
A nightly job reran and sales doubled. The real fix is… || Delete duplicates every morning || *Make the load idempotent, replacing or merging per partition || Run the job less often || Add more indexes :: Then a rerun gives the same result.
Finance and the dashboard disagree on revenue. First step? || Rewrite the ETL || *Agree on what revenue includes and which date is used || Reload everything || Check the server's CPU :: Many differences are definitions.
#cards
Same result when a load is rerun :: Idempotent load
Update or insert by key :: `MERGE`
First question for a wrong dashboard number :: Is the definition the same?
