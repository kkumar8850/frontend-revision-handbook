@@ pd-numpy | NumPy: arrays, broadcasting and views
#why
pandas is built on NumPy, and data-heavy Python roles ask about it directly: why arrays are faster than lists, what broadcasting does, what `axis` means, and why changing a slice can change the original array.
#model
A Python list is a **shelf of labelled boxes**, and each box can hold anything. A NumPy array is an **egg tray**: every slot is the same size and holds the same kind of thing, so a machine can process a whole tray at once.
#body
### Why arrays are fast

```
import numpy as np

prices = np.array([120, 80, 45, 300])
prices * 1.18            # GST on every item, no loop in Python
prices[prices > 100]     # array([120, 300])
```

- Every item has the **same type** (`dtype`), stored side by side in memory.
- Operations run in compiled C over the whole array. This is called **vectorisation**.
- A loop in Python over a million numbers is often 50 to 100 times slower than the same work on an array.

### Shape, dtype and axis

```
sales = np.array([[10, 20, 30],
                  [ 5, 15, 25]])     # 2 shops × 3 days
sales.shape          # (2, 3)
sales.dtype          # int64
sales.sum(axis=0)    # array([15, 35, 55])   down the rows: per day
sales.sum(axis=1)    # array([60, 45])       across the columns: per shop
```

`axis=0` collapses the rows, `axis=1` collapses the columns. Say it in an interview as "the axis you name is the one that disappears".

### Broadcasting

Arrays of different shapes can work together when, comparing shapes from the right, each pair of sizes is **equal or 1**:

```
sales               # shape (2, 3)
day_bonus = np.array([1, 2, 3])          # shape (3,)  -> works like (1, 3)
sales + day_bonus                        # added to each row

shop_factor = np.array([[1.0], [0.5]])   # shape (2, 1)
sales * shop_factor                      # each shop scaled
```

`(2, 3)` with `(2,)` fails, because 3 and 2 don't match. Reshape it to `(2, 1)`.

### Views and copies

```
a = np.arange(6)
b = a[1:4]           # a view: same memory
b[0] = 99
a                    # array([ 0, 99,  2,  3,  4,  5])

c = a[[1, 2]]        # fancy indexing: a copy
d = a[a > 2]         # boolean mask: a copy
```

Slicing gives a **view**. Indexing with a list or a mask gives a **copy**. Use `.copy()` when you mean to change something independently.

### Missing values and types

- `np.nan` is a float. An integer array can't hold it, so a missing value turns the array into floats.
- `np.nan == np.nan` is `False`. Use `np.isnan`.
- `np.nansum` and `np.nanmean` skip missing values.

### Useful functions

| Need | Function |
|---|---|
| A choice per item | `np.where(cond, a, b)` |
| Several choices | `np.select([c1, c2], [v1, v2], default)` |
| Random numbers you can repeat | `rng = np.random.default_rng(42)` |
| Join arrays | `np.concatenate`, `np.stack` |
| Sort positions | `np.argsort` |

NumPy 2 is the current version. It changed some type rules, so `np.float32(3) + 3.0` stays `float32`, and many old aliases were removed.
#pit
Looping over an array in Python :: You lose the speed. Use whole-array operations.
Changing a slice and expecting the original to stay :: Slices are views. Call `.copy()`.
Checking for missing values with `== np.nan` :: It's always false. Use `np.isnan`.
Confusing `axis=0` and `axis=1` :: Remember that the named axis disappears.
#iq
Why is a NumPy array faster than a Python list? :: All items share one type and sit side by side in memory, and operations run in compiled code over the whole array instead of a Python loop.
What is broadcasting? :: Rules that let arrays of different shapes work together. Comparing shapes from the right, each pair must be equal or one of them must be 1, and size-1 dimensions are stretched.
What's the difference between a view and a copy? :: A view shares memory with the original, so changes show in both. Slices are views. Fancy and boolean indexing return copies.
What does `axis` mean in `sum(axis=0)`? :: The axis you name is collapsed. On a 2D array, `axis=0` sums down the rows and gives one value per column.
Why does an integer array become float when a value is missing? :: `np.nan` is a float, and an array has one type for all items.
How do you replace values based on a condition without a loop? :: With `np.where(condition, value_if_true, value_if_false)`, or `np.select` for several conditions.
#take
- One type, side by side, vectorised.
- The named axis disappears.
- Broadcast when sizes match or are 1.
- Slices are views, masks are copies.
- `np.isnan`, never `== np.nan`.
#check
a has shape (4, 3). Which can be added to it directly? || shape (4,) || *shape (3,) || shape (2, 3) || shape (3, 4) :: From the right, 3 matches 3, and the missing dimension is treated as 1.
b = a[1:3]; b[0] = 0. What happens to a? || Nothing || *a changes too || An error || a becomes a copy :: A slice is a view on the same memory.
#cards
Collapse rows, one result per column :: `axis=0`
Repeatable random numbers :: `np.random.default_rng(42)`
Check for missing values :: `np.isnan(a)`

@@ pd-basics | pandas basics: Series, DataFrames, loc and iloc
#why
Most pandas questions start with selecting data: `loc` or `iloc`, what the index is for, and how to filter rows. pandas 3 changed some defaults, such as the string type, so up-to-date answers stand out.
#model
A DataFrame is a **spreadsheet with a name for every row**. The column names are along the top, the index is down the left side, and each column is a NumPy-like array of one type.
#body
### Series and DataFrame

```
import pandas as pd

orders = pd.DataFrame({
    "order_id": [101, 102, 103, 104],
    "city":     ["Pune", "Delhi", "Pune", "Chennai"],
    "amount":   [450.0, 1200.0, 99.0, 780.0],
    "status":   ["paid", "paid", "refunded", "paid"],
})
orders["amount"]          # a Series: one column with the index
orders[["city", "amount"]]  # a DataFrame
orders.shape, orders.dtypes, orders.head(), orders.info()
```

### loc and iloc

| | Selects by | End of a slice |
|---|---|---|
| `loc` | labels of rows and columns | **included** |
| `iloc` | positions, like a list | excluded |

```
orders = orders.set_index("order_id")
orders.loc[102, "amount"]             # 1200.0
orders.loc[101:103, ["city"]]         # rows 101, 102 and 103
orders.iloc[0:2, 1]                   # first two rows, second column
```

### Filtering rows

```
paid_pune = orders[(orders["city"] == "Pune") & (orders["status"] == "paid")]
big = orders.query("amount > 500 and status == 'paid'")
in_south = orders[orders["city"].isin(["Chennai", "Bengaluru"])]
```

Use `&`, `|` and `~`, with brackets around each condition. Python's `and` and `or` raise an error on a Series.

### New columns

```
orders["amount_with_gst"] = orders["amount"] * 1.18
orders["size"] = np.where(orders["amount"] > 500, "big", "small")
orders = orders.assign(discount=lambda d: d["amount"] * 0.1)
```

### Reading and writing

```
df = pd.read_csv("orders.csv", parse_dates=["created_at"], dtype={"pincode": "str"})
df.to_parquet("orders.parquet")
pd.read_sql("SELECT * FROM orders WHERE created_at > %(d)s", conn, params={"d": "2026-01-01"})
```

Read codes such as pincodes or phone numbers as strings, or leading zeros disappear. Parquet keeps the types and is much smaller and faster than CSV.

### What pandas 3 changed

pandas 3.0 came out in January 2026.

- Text columns get the new **`str` type** by default instead of `object`. Code that checks `dtype == object` must change.
- **Copy-on-Write** is the only mode. Every selection behaves like a copy, so changing it never changes the original. `SettingWithCopyWarning` is gone, and chained assignment such as `df["a"][0] = 1` no longer changes `df`.
- Many old functions that were deprecated in 2.x were removed. The advice is to fix all warnings on 2.3 first.
#pit
Using `and` / `or` in filters :: Use `&` / `|` with brackets around each condition.
Expecting `loc` slices to exclude the end :: Label slices include both ends.
Reading ids with leading zeros as numbers :: `0412` becomes `412`. Pass `dtype` as string.
Code that checks for `object` dtype on text :: In pandas 3, text columns are `str`.
#iq
What's the difference between `loc` and `iloc`? :: `loc` selects by labels and includes the end of a slice. `iloc` selects by integer position and excludes the end, like Python lists.
How do you filter rows on two conditions? :: With a boolean mask such as `df[(df.a > 1) & (df.b == "x")]`, using `&` and `|` with brackets, or with `df.query("a > 1 and b == 'x'")`.
What is the index in a DataFrame? :: The labels of the rows. It's used for `loc`, for aligning data in operations and joins, and can be set from a column with `set_index`.
What's the difference between a Series and a DataFrame? :: A Series is one column of values with an index. A DataFrame is a table of several Series that share an index.
What changed in pandas 3.0? :: Text columns use a dedicated `str` type by default, Copy-on-Write is the only mode so selections never change the original, and many deprecated functions were removed.
Why use Parquet instead of CSV? :: It stores types, compresses well, reads only the columns you need, and is much faster for large data.
#take
- `loc` by label, end included.
- `iloc` by position, end excluded.
- Filter with `&`, `|` and brackets.
- Read codes as strings.
- pandas 3: `str` type and Copy-on-Write.
#check
df.loc[101:103] on an index of 101, 102, 103, 104 returns… || 2 rows || *3 rows || 4 rows || an error :: Label slices include the end.
Which filter is correct? || df[df.a > 1 and df.b < 5] || *df[(df.a > 1) & (df.b < 5)] || df[df.a > 1 & df.b < 5] || df.filter(a > 1) :: Element-wise & with brackets around each condition.
#cards
Select by position :: `iloc`
Text column type in pandas 3 :: `str`
Fast column-based file format :: Parquet

@@ pd-clean | Cleaning data: missing values, duplicates, types and dates
#why
Real data is messy, and interviews often give you a messy table and ask what you'd do. You should know how to find and fill missing values, remove duplicates, fix types and dates, and why Copy-on-Write changed how you update data.
#model
Cleaning data is **washing vegetables before cooking**. Nobody praises it, but if you skip it, every dish tastes of mud and nobody knows why.
#body
### First look

```
df.info()                     # types and non-missing counts
df.isna().sum()               # missing values per column
df.describe(include="all")
df["city"].value_counts(dropna=False)
```

### Missing values

```
df.dropna(subset=["customer_id"])                     # rows without a customer are useless
df["discount"] = df["discount"].fillna(0)              # no discount means 0
df["city"] = df["city"].fillna("Unknown")
df["temp"] = df["temp"].interpolate()                  # sensor readings in time order
```

Decide **per column**. A missing discount means 0, a missing price may mean a broken export that you should report, not fill.

pandas has nullable types such as `Int64` (capital I), `boolean` and `str`. They hold missing values without turning integers into floats.

### Duplicates

```
df.duplicated(subset=["order_id"]).sum()
df = df.drop_duplicates(subset=["order_id"], keep="last")   # the newest version wins
```

Ask first which columns make a row unique. Two rows with the same order id but different amounts are a data problem to report, not just to drop.

### Types

```
df["amount"] = pd.to_numeric(df["amount"].str.replace(",", ""), errors="coerce")
df["created_at"] = pd.to_datetime(df["created_at"], format="%d/%m/%Y %H:%M", errors="coerce")
df["status"] = df["status"].astype("category")
```

`errors="coerce"` turns bad values into missing values, so count them afterwards instead of losing them silently.

### Text

```
df["email"] = df["email"].str.strip().str.lower()
df["phone"] = df["phone"].str.replace(r"\D", "", regex=True).str[-10:]
df[df["name"].str.contains("test", case=False, na=False)]
```

### Dates and time zones

```
df["created_at"] = df["created_at"].dt.tz_localize("UTC").dt.tz_convert("Asia/Kolkata")
df["day"] = df["created_at"].dt.date
df["month"] = df["created_at"].dt.to_period("M")
```

A date without a time zone is a guess. Store UTC and convert to local time for reports.

### Updating values with Copy-on-Write

```
# Works in every version: one step with loc
df.loc[df["status"] == "refunded", "amount"] = 0

# Does nothing in pandas 3: chained assignment
df[df["status"] == "refunded"]["amount"] = 0
```

In pandas 3 the first selection always behaves like a copy, so the second step changes that copy, not `df`. Always use one `loc` call, or assign a whole new column.

### Outliers

Before removing them, ask whether they are wrong or just rare. An order of ₹9,99,999 may be a typo, or your biggest customer. Flag them, look at them, then decide.
#pit
Filling every missing value with 0 or the mean :: You invent data. Decide per column, and report what you couldn't fix.
`errors="coerce"` without counting the results :: Thousands of rows can turn into missing values unnoticed.
Chained assignment :: In pandas 3 it never changes the original. Use one `loc`.
Dropping duplicates on all columns :: Rows that differ only in a timestamp stay. Choose the key columns.
#iq
How do you handle missing values? :: First count them per column with `isna().sum()`, then decide per column: drop rows where the value is essential, fill where there's a sensible default, interpolate ordered measurements, and report the rest.
How do you remove duplicates? :: Decide which columns identify a row, check `duplicated(subset=...)`, look at conflicting duplicates, then `drop_duplicates(subset=..., keep=...)`.
What does `errors="coerce"` do in `to_numeric`? :: Values that can't be converted become missing instead of raising an error. Count them afterwards so problems aren't hidden.
Why doesn't `df[mask]["col"] = value` work in pandas 3? :: With Copy-on-Write, the first selection behaves like a copy, so the assignment changes that temporary copy. Use `df.loc[mask, "col"] = value`.
How would you clean a column of phone numbers? :: Convert to string, remove everything but digits with a regex, keep the last ten digits for Indian numbers, and flag values that are too short.
What are nullable types? :: Types such as `Int64`, `boolean` and `str` that can hold missing values, so an integer column with gaps stays integer.
#take
- Look first: `info`, `isna().sum()`, `value_counts`.
- Decide per column what missing means.
- Choose the key before dropping duplicates.
- Count what `coerce` turned into missing.
- One `loc` call to update values.
#check
In pandas 3, df[df.a > 0]["b"] = 1 changes df… || in the matching rows || *not at all || in every row || only with inplace=True :: The first selection behaves like a copy.
Prices contain "1,200". Best conversion? || astype(int) || *pd.to_numeric(s.str.replace(",", ""), errors="coerce") || fillna(0) || s.round() :: Remove the separators, then convert.
#cards
Missing values per column :: `df.isna().sum()`
Integer type that allows missing values :: `Int64`
Turn bad values into missing during conversion :: `errors="coerce"`

@@ pd-group | groupby, aggregation, pivot tables and windows
#why
"Total sales per city", "the top product in each category", "a 7-day moving average": these are the most common pandas interview tasks. `groupby` with `agg` and `transform` answers most of them.
#model
`groupby` is **sorting receipts into envelopes**. Split the receipts by city, do something with each envelope, then put the answers back together in one table. Split, apply, combine.
#body
### Totals per group

```
orders.groupby("city")["amount"].sum()
orders.groupby(["city", "status"])["amount"].agg(["count", "sum", "mean"])
```

### Named aggregation

```
summary = orders.groupby("city").agg(
    orders=("order_id", "count"),
    revenue=("amount", "sum"),
    biggest=("amount", "max"),
    customers=("customer_id", "nunique"),
).reset_index()
```

The result has clear column names and is ready for a report.

### agg or transform?

| | Returns | Use for |
|---|---|---|
| `agg` | one row per group | summaries |
| `transform` | one value per original row | comparing each row with its group |
| `filter` | the rows of groups that pass a test | "cities with more than 100 orders" |

```
orders["city_avg"] = orders.groupby("city")["amount"].transform("mean")
orders["share_of_city"] = orders["amount"] / orders.groupby("city")["amount"].transform("sum")
busy = orders.groupby("city").filter(lambda g: len(g) > 100)
```

### Top N per group

```
top2 = (orders.sort_values("amount", ascending=False)
              .groupby("city")
              .head(2))

orders["rank_in_city"] = orders.groupby("city")["amount"].rank(method="dense", ascending=False)
```

### Pivot tables and crosstab

```
pd.pivot_table(orders, index="city", columns="status", values="amount",
               aggfunc="sum", fill_value=0, margins=True)
pd.crosstab(orders["city"], orders["status"])          # counts
```

### Windows over time

```
daily = orders.set_index("created_at").resample("D")["amount"].sum()
daily.rolling(7).mean()            # 7-day moving average
daily.cumsum()                     # running total
daily.pct_change()                 # growth from the day before
orders.groupby("customer_id")["amount"].cumsum()   # running total per customer
```

`shift(1)` gives the previous value in each row, like `LAG` in SQL.

### Careful with categories and missing keys

Rows with a missing key are dropped by `groupby` unless you pass `dropna=False`. With a `category` column, pass `observed=True` to skip categories that have no rows.
#py Split, apply, combine
import pandas as pd

orders = pd.DataFrame({
    "city":   ["Pune", "Delhi", "Pune", "Chennai", "Delhi", "Pune"],
    "amount": [450, 1200, 99, 780, 300, 650],
})

print(orders.groupby("city")["amount"].agg(["count", "sum"]))
print()

# transform keeps one value per row
orders["share_of_city"] = (orders["amount"] / orders.groupby("city")["amount"].transform("sum")).round(2)
print(orders)
print()

# the biggest order in each city
print(orders.sort_values("amount", ascending=False).groupby("city").head(1))
#pit
Using `agg` when you need a value per row :: The result has one row per group and doesn't line up. Use `transform`.
`apply` with a Python function for simple sums :: Built-in names such as `"sum"` and `"mean"` are much faster.
Forgetting `dropna=False` :: Orders without a city disappear from the totals.
`reset_index` forgotten :: The group keys stay in the index and the next merge fails.
#iq
How does `groupby` work? :: It splits rows into groups by key, applies a function to each group, and combines the results. That's called split-apply-combine.
`agg` vs `transform`? :: `agg` returns one row per group. `transform` returns a value for every original row, aligned with the original index, so you can compare rows with their group.
How do you get the top 3 orders in each city? :: Sort by amount descending, then `groupby("city").head(3)`. Or rank within each group and filter on the rank.
How do you calculate a 7-day moving average? :: Resample to one row per day, then `rolling(7).mean()`.
What does a pivot table do? :: `pd.pivot_table` groups by one key for rows and another for columns and aggregates the values, like a spreadsheet pivot table.
How do you get the previous row's value in each group? :: `df.groupby("key")["col"].shift(1)`, which works like `LAG` in SQL.
Why are some rows missing from a groupby result? :: Rows with a missing key are dropped by default. Use `dropna=False`.
#take
- Split, apply, combine.
- `agg` for summaries, `transform` for every row.
- Sort, then `head(n)` per group.
- `resample`, `rolling`, `cumsum`, `shift`.
- Built-in aggregation names beat `apply`.
#check
You need each order's share of its city's revenue. Use… || agg("sum") || *transform("sum") || filter || pivot_table :: transform returns a value for each row.
Which gives a 7-day moving average of daily sales? || daily.cumsum(7) || *daily.rolling(7).mean() || daily.shift(7) || daily.resample("7D") :: rolling moves a window of 7 rows.
#cards
One value per original row from a group :: `transform`
Previous row's value :: `shift(1)`
Count combinations of two columns :: `pd.crosstab`

@@ pd-merge | merge, join, concat and reshaping
#why
Combining tables is where silent bugs happen: a join that multiplies rows, keys of different types, or customers that disappear. Interviewers ask about `how=`, about `validate=`, and about turning wide tables into long ones.
#model
`merge` is **matching guests to their tables at a wedding**. Each guest's card has a table number. Guests without a table, tables without guests, and one guest listed twice each need a decision.
#body
### merge

```
orders.merge(customers, on="customer_id", how="left")
orders.merge(customers, left_on="cust", right_on="id", how="inner")
```

| `how` | Keeps |
|---|---|
| `inner` | only keys in both |
| `left` | all left rows, missing values where there's no match |
| `right` | all right rows |
| `outer` | everything |
| `cross` | every combination |

### Check what you expect

```
orders.merge(customers, on="customer_id", how="left",
             validate="many_to_one", indicator=True)
```

- `validate="many_to_one"` raises an error if a customer appears twice on the right. Without it, every order of that customer would appear **twice**, and all totals double.
- `indicator=True` adds a `_merge` column with `left_only`, `right_only` or `both`, so you can count what didn't match.

Always compare row counts before and after a join.

### Keys that don't match

- Different types: `101` and `"101"` don't match. Convert first.
- Extra spaces or different case: clean both sides.
- Missing keys: rows with a missing key never match.

### Find rows without a partner

```
m = customers.merge(orders, on="customer_id", how="left", indicator=True)
no_orders = m[m["_merge"] == "left_only"]
```

That's the pandas form of the SQL anti-join.

### concat

```
pd.concat([jan, feb, mar], ignore_index=True)      # stack rows
pd.concat([a, b], axis=1)                           # side by side, by index
```

Columns that exist in only some tables get missing values. Check the column names first.

### join

`df.join(other)` merges on the **index**. It's a short form of `merge` when the key is already the index.

### Wide and long

```
wide = pd.DataFrame({"city": ["Pune", "Delhi"], "jan": [10, 20], "feb": [12, 25]})
long = wide.melt(id_vars="city", var_name="month", value_name="sales")
back = long.pivot(index="city", columns="month", values="sales")
```

Long tables are easier to group and plot. Wide tables are easier to read. `pivot` raises an error on duplicate pairs, so use `pivot_table` with an aggregation when there can be several values.
#pit
Joining without `validate` :: A duplicate key on one side multiplies rows, and totals are silently too high.
Keys with different types :: Nothing matches, and a left join returns only missing values.
`concat` of tables with slightly different column names :: `Amount` and `amount` become two half-empty columns.
`pivot` with duplicate pairs :: It raises an error. Use `pivot_table`.
#iq
What are the types of joins in `merge`? :: `inner` keeps keys in both tables, `left` and `right` keep all rows of one side, `outer` keeps everything, and `cross` makes every combination.
Why can a merge increase the number of rows? :: If a key appears more than once on the other side, every match creates a row. `validate="many_to_one"` or `"one_to_one"` makes pandas raise an error instead.
How do you find customers without orders with a merge? :: A left merge from customers to orders with `indicator=True`, then keep rows where `_merge == "left_only"`.
`merge` vs `join` vs `concat`? :: `merge` combines on columns like SQL joins. `join` is a shortcut that joins on the index. `concat` stacks tables vertically or puts them side by side.
What do `melt` and `pivot` do? :: `melt` turns columns into rows, making a wide table long. `pivot` does the opposite, turning values of one column into columns.
What do you check after a join? :: Row counts before and after, unmatched rows with `indicator=True`, and duplicate keys with `validate`.
#take
- Choose `how` on purpose.
- `validate=` stops multiplied rows.
- `indicator=True` shows what didn't match.
- Same key types on both sides.
- `melt` makes long, `pivot` makes wide.
#check
1,000 orders merged with customers gives 1,050 rows. Most likely… || A bug in pandas || *Some customer ids appear twice in customers || how="inner" || Missing values :: Use validate="many_to_one" to catch it.
Which shows rows that found no match? || validate="one_to_one" || *indicator=True || suffixes || sort=True :: It adds a _merge column.
#cards
Stop a join from multiplying rows :: `validate="many_to_one"`
Make a wide table long :: `melt`
Merge on the index :: `join`

@@ pd-perf | Speed, memory and common pandas tasks
#why
"This script takes two hours, how would you speed it up?" and "the file doesn't fit in memory" are common senior questions. And many rounds end with a small task such as the second highest salary or customers active three days in a row.
#model
`iterrows` is **counting rice grain by grain**. Vectorised code is **weighing the whole bag**. Both give the number, but only one finishes before dinner.
#body
### From slowest to fastest

| Way | Speed |
|---|---|
| `for _, row in df.iterrows()` | slowest |
| `df.apply(f, axis=1)` | still a Python loop |
| `itertuples()` | better, still a loop |
| Vectorised: `df["a"] * df["b"]`, `np.where`, `.str`, `.dt` | fast |

```
# slow
df["total"] = df.apply(lambda r: r["price"] * r["qty"] * (0.9 if r["member"] else 1), axis=1)
# fast
df["total"] = df["price"] * df["qty"] * np.where(df["member"], 0.9, 1.0)
```

### Less memory

```
df.memory_usage(deep=True).sum()
df["city"] = df["city"].astype("category")          # few distinct values
df["qty"] = pd.to_numeric(df["qty"], downcast="integer")
pd.read_csv("big.csv", usecols=["order_id", "amount", "city"])
```

### Bigger than memory

```
totals = {}
for chunk in pd.read_csv("orders.csv", chunksize=500_000, usecols=["city", "amount"]):
    for city, s in chunk.groupby("city")["amount"].sum().items():
        totals[city] = totals.get(city, 0) + s
```

Other options: Parquet with only the needed columns, **DuckDB** to run SQL directly on Parquet or CSV files, or **Polars**, a fast DataFrame library with lazy queries. For truly big data, Spark.

### Common tasks

```
# Second highest salary
salaries["salary"].drop_duplicates().nlargest(2).iloc[-1]

# Highest paid employee in each department
emp.loc[emp.groupby("dept")["salary"].idxmax()]

# Customers who ordered on 3 days in a row
d = orders[["customer_id", "day"]].drop_duplicates().sort_values(["customer_id", "day"])
d["grp"] = d["day"] - pd.to_timedelta(d.groupby("customer_id").cumcount(), unit="D")
streaks = d.groupby(["customer_id", "grp"]).size()
three_in_a_row = streaks[streaks >= 3].index.get_level_values(0).unique()

# Month-on-month growth
monthly = orders.groupby(orders["created_at"].dt.to_period("M"))["amount"].sum()
monthly.pct_change().mul(100).round(1)

# Running total per customer
orders["running"] = orders.sort_values("created_at").groupby("customer_id")["amount"].cumsum()
```

The streak trick: subtracting the row number from the date gives the same value for days in a row.

### How to answer a pandas task in an interview

1. Say what the input looks like and what one output row means.
2. Ask about duplicates, missing values and ties.
3. Write it in steps with good names, not one long chain.
4. Check the shape and a few rows after each step.
#pit
`apply(axis=1)` for simple arithmetic :: It's a Python loop. Use column operations.
Loading every column of a huge CSV :: Use `usecols` and the right types, or Parquet.
`nlargest(2)` without removing duplicates :: Two people with the top salary make the "second highest" equal to the highest.
Long method chains in interviews :: One mistake and nobody can follow. Use steps with names.
#iq
How would you speed up slow pandas code? :: Replace `iterrows` and `apply` with vectorised operations, use `np.where` and the `.str` and `.dt` methods, reduce memory with categories and smaller types, and read only the needed columns.
How do you process a file larger than memory? :: Read it in chunks with `chunksize` and combine partial results, or convert to Parquet and use DuckDB or Polars, which handle larger-than-memory queries.
How do you reduce a DataFrame's memory? :: Measure with `memory_usage(deep=True)`, turn repeated text into `category`, downcast numbers, and load only needed columns.
Find the second highest salary in pandas. :: `s.drop_duplicates().nlargest(2).iloc[-1]`, so equal top salaries don't count twice.
How do you find the highest paid employee per department? :: `emp.loc[emp.groupby("dept")["salary"].idxmax()]`, or sort and `groupby().head(1)`.
When would you use pandas, Polars or DuckDB? :: pandas is the standard with the widest ecosystem. Polars is a faster DataFrame library with lazy queries and multiple threads. DuckDB runs SQL on files and DataFrames very quickly. They work well together.
How do you find customers active on three consecutive days? :: Keep one row per customer and day, subtract each row's position from its date within the customer, and group by that value. Groups of three or more are streaks.
#take
- Vectorise, don't loop.
- Categories and `usecols` save memory.
- Chunks, Parquet, DuckDB or Polars for big data.
- Remove duplicates before "second highest".
- Steps with names in interviews.
#check
Which is fastest for price × qty on 10 million rows? || iterrows || apply(axis=1) || itertuples || *df["price"] * df["qty"] :: One vectorised operation.
Salaries are 900, 900, 800. The second highest salary should be… || 900 || *800 || 1700 || None :: Remove duplicates first.
#cards
Read a CSV in pieces :: `chunksize=`
Row of the max value per group :: `groupby(...)[col].idxmax()`
SQL engine that queries Parquet files directly :: DuckDB
