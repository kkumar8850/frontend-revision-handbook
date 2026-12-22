@@ pc-output | What does this print? More Python puzzles
#why
Output questions test whether you can follow what Python really does, not what it looks like it does. These ten are asked often and are different from the puzzles in the Python topic, so together they cover nearly every classic.
#model
Read each puzzle like a **detective following names**. Ask for every line: which object does this name point to now, and did that object change or was a new one made?
#body
Cover the answer, decide, then open it.

### 1. is and ==

```
a = [1, 2]
b = [1, 2]
print(a == b, a is b)
```

?> `True False`. `==` compares values, `is` checks whether both names point to the same object. Two separate lists are equal but not the same.

### 2. A generator used twice

```
squares = (n * n for n in range(3))
print(sum(squares), sum(squares))
```

?> `5 0`. A generator can be used only once. The second `sum` finds it empty.

### 3. Chained comparison

```
print(1 < 3 > 2, 3 > 2 == True)
```

?> `True False`. `a < b > c` means `a < b and b > c`. So the second is `3 > 2 and 2 == True`, and 2 isn't equal to `True`, which is 1.

### 4. Changing a dict while looping

```
d = {"a": 1, "b": 2}
for k in d:
    d[k + "!"] = 0
```

?> `RuntimeError: dictionary changed size during iteration`. Loop over `list(d)` if you need to add keys.

### 5. Shallow copy

```
import copy
grid = [[0, 0], [0, 0]]
a = copy.copy(grid)
b = copy.deepcopy(grid)
grid[0][0] = 9
print(a[0][0], b[0][0])
```

?> `9 0`. A shallow copy makes a new outer list holding the **same** inner lists. `deepcopy` copies them too.

### 6. Closures in a comprehension

```
funcs = [lambda: i for i in range(3)]
print([f() for f in funcs])
```

?> `[2, 2, 2]`. Each lambda looks up `i` when it's called, and by then the loop ended at 2. Fix: `lambda i=i: i`.

### 7. A string can't change

```
s = "pune"
s.upper()
t = s.replace("p", "P")
print(s, t)
```

?> `pune Pune`. String methods return new strings. `s.upper()` was thrown away.

### 8. Sorting is stable

```
people = [("Ravi", 30), ("Asha", 25), ("Neel", 30), ("Mira", 25)]
print([n for n, _ in sorted(people, key=lambda p: p[1])])
```

?> `['Asha', 'Mira', 'Ravi', 'Neel']`. Equal keys keep their original order, so you can sort in several steps.

### 9. Integer division and rounding

```
print(-7 // 2, -7 % 2, round(2.5), round(3.5))
```

?> `-4 1 2 4`. `//` rounds down, towards minus infinity, and `%` follows it. `round` rounds halves to the even number.

### 10. else on a loop

```
for n in [3, 5, 7]:
    if n % 2 == 0:
        break
else:
    print("no even number")
```

?> `no even number`. A loop's `else` runs when the loop finished **without** `break`.

### 11. Unpacking

```
first, *middle, last = [1, 2, 3, 4, 5]
print(middle)
```

?> `[2, 3, 4]`. The starred name collects the rest as a list.

### 12. Mutable dict keys

```
d = {}
d[[1, 2]] = "x"
```

?> `TypeError: unhashable type: 'list'`. Keys must be hashable. Use a tuple.
#pit
Using `is` to compare values :: It checks identity. Small numbers and short strings are sometimes the same object, which makes the bug appear only now and then.
Reading a generator twice :: The second time it's empty. Make a list, or create the generator again.
Expecting `-7 // 2` to be `-3` :: Python rounds down, not towards zero.
Forgetting that string methods return new strings :: Assign the result.
#iq
`is` vs `==`? :: `==` compares values through `__eq__`. `is` checks whether two names point to the same object. Use `is` only for `None` and other singletons.
Why does a generator return nothing the second time? :: A generator produces each value once and is then exhausted. Store the values in a list or create a new generator.
What does `1 < x < 10` mean in Python? :: It's a chained comparison: `1 < x and x < 10`, with `x` evaluated once.
Shallow vs deep copy? :: A shallow copy makes a new outer container that shares the inner objects. A deep copy copies the inner objects recursively, so changes don't affect the original.
Why do lambdas created in a loop all return the last value? :: They look up the loop variable when called, after the loop ended. Bind it at creation with a default argument such as `lambda i=i: i`.
What does `else` on a `for` loop do? :: It runs when the loop ended normally, without `break`. It's useful for "searched and didn't find".
How does Python round 2.5? :: To 2. `round` uses banker's rounding, sending halves to the nearest even number.
#take
- `==` values, `is` identity.
- Generators run once.
- Shallow copies share the insides.
- Lambdas look up names late.
- `//` rounds down, `round` goes to even.
#check
print(-9 // 4) shows… || -2 || *-3 || 2 || -2.25 :: Floor division rounds down, towards minus infinity.
g = (x for x in [1, 2]); list(g); print(list(g)) shows… || [1, 2] || *[] || an error || None :: The generator was used up.
#cards
Copy nested lists fully :: `copy.deepcopy`
When a for loop's else runs :: When the loop ends without `break`
round(2.5) in Python :: `2`

@@ pc-strings | Coding tasks with strings, lists and dicts
#why
Python rounds for backend and testing roles often start with a short task on strings or lists: anagrams, the first unique character, word counts. The interviewer watches whether you use Python's tools well, keep it O(n), and test edge cases.
#model
Most of these tasks are **tallying votes**. Walk through once, put a tick next to each name in a notebook (a dict), then read the result from the notebook.
#body
### The tools that make it short

| Tool | Does |
|---|---|
| `collections.Counter` | Counts things, has `most_common` |
| `collections.defaultdict(list)` | Groups without checking if a key exists |
| `set` | "Have I seen this?" in O(1) |
| `enumerate`, `zip` | Positions and pairs without index juggling |
| `sorted(..., key=)` | Sort by anything |
| `str.join` | Builds a string in one go |

### First character that appears once

```
from collections import Counter

def first_unique(s: str) -> int:
    counts = Counter(s)
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1
```

Two passes, still O(n).

### Group anagrams

```
from collections import defaultdict

def group_anagrams(words: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for w in words:
        groups["".join(sorted(w))].append(w)
    return list(groups.values())
```

### The k most common words

```
import re
def top_words(text: str, k: int) -> list[tuple[str, int]]:
    words = re.findall(r"[a-z']+", text.lower())
    return Counter(words).most_common(k)
```

Ask about case, punctuation and ties before writing.

### Valid brackets

```
def balanced(s: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack
```

### Compress a string

```
from itertools import groupby

def compress(s: str) -> str:
    out = "".join(f"{ch}{len(list(g))}" for ch, g in groupby(s))
    return out if len(out) < len(s) else s      # aabcccccaaa -> a2b1c5a3
```

### Two numbers that add up to a target

```
def two_sum(nums: list[int], target: int) -> tuple[int, int] | None:
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return seen[target - n], i
        seen[n] = i
    return None
```

### Flatten a nested list

```
def flatten(items):
    for x in items:
        if isinstance(x, list):
            yield from flatten(x)
        else:
            yield x
```

### Edge cases to say out loud

Empty input, one item, all the same, upper and lower case, spaces and punctuation, Unicode such as `é`, very long input. Run at least the empty case before you say you're done.
#pit
Building a string with `+=` in a loop :: It can copy the string each time. Collect parts in a list and `"".join` them.
`list.count` inside a loop :: That's O(n²). Count once with `Counter`.
Using `sorted(Counter(...))` to find the most common :: It sorts keys, not counts. Use `most_common`.
Not asking about case and punctuation :: "Word count" has a different answer for "Pune," and "pune".
#iq
How do you find the first non-repeating character? :: Count all characters with `Counter`, then walk the string again and return the first one with count 1. O(n) time.
How do you group anagrams? :: Use the sorted letters of each word as a key in a `defaultdict(list)`. Words with the same key are anagrams.
How do you check balanced brackets? :: Push opening brackets on a stack. For a closing bracket, the stack must not be empty and the top must be its partner. At the end the stack must be empty.
Why is `"".join(parts)` better than `+=` in a loop? :: Strings can't change, so `+=` may create a new string each time, which is O(n²) in the worst case. `join` builds the result once.
How do you count word frequency in Python? :: Lowercase the text, extract words with a regex, and use `Counter(words).most_common(k)`.
Which edge cases do you test for string tasks? :: Empty string, one character, all the same, case differences, spaces and punctuation, Unicode and very long input.
#take
- `Counter`, `defaultdict`, `set` first.
- One or two passes, O(n).
- `"".join`, not `+=`.
- Ask about case, punctuation and ties.
- Test the empty case.
#check
Fastest way to count every word in a list? || list.count for each word || *collections.Counter(words) || sorted(words) || a nested loop :: One pass instead of one per word.
Group anagrams with a dict. The key for "listen" is… || len("listen") || *"eilnst" || set("listen") || "listen" :: Sorted letters are equal for all anagrams.
#cards
Most frequent items :: `Counter(items).most_common(k)`
Group values without checking keys :: `defaultdict(list)`
Run-length groups of equal items :: `itertools.groupby`

@@ pc-files | Backend tasks: logs, CSV, JSON and APIs
#why
Instead of puzzles, many backend and automation rounds give you a realistic file: a log, a CSV export or a JSON response, and ask for a summary. They want clean, readable code that doesn't load a 5 GB file into memory, and that handles bad lines.
#model
Process a big file like a **conveyor belt in a sorting office**. Each parcel passes once, you note what you need, and the belt keeps moving. Nobody piles all the parcels on the floor first.
#body
### Read line by line

```
from pathlib import Path

def error_count(path: Path) -> int:
    count = 0
    with path.open(encoding="utf-8") as f:
        for line in f:                 # one line at a time, any file size
            if " ERROR " in line:
                count += 1
    return count
```

### Parse lines with a regex

```
import re
from collections import Counter, defaultdict

LINE = re.compile(r'(?P<ip>\S+) .* "(?P<method>[A-Z]+) (?P<path>\S+) [^"]*" (?P<status>\d{3}) (?P<ms>\d+)')

def summarise(lines):
    status = Counter()
    slow = defaultdict(list)
    bad = 0
    for line in lines:
        m = LINE.search(line)
        if not m:
            bad += 1                   # count, don't crash
            continue
        status[m["status"]] += 1
        slow[m["path"]].append(int(m["ms"]))
    p95 = {p: sorted(t)[int(len(t) * 0.95) - 1] for p, t in slow.items() if len(t) >= 20}
    return status, p95, bad
```

Passing `lines` instead of a file name makes the function easy to test with a short list.

### CSV

```
import csv

with open("orders.csv", newline="", encoding="utf-8") as f:
    total = 0
    for row in csv.DictReader(f):
        try:
            total += float(row["amount"])
        except (KeyError, ValueError):
            continue
```

Use the `csv` module, not `line.split(",")`. Values like `"Pune, MH"` contain commas inside quotes.

### JSON: nested data

```
def flatten(d: dict, prefix: str = "") -> dict:
    out = {}
    for k, v in d.items():
        key = f"{prefix}.{k}" if prefix else k
        if isinstance(v, dict):
            out.update(flatten(v, key))
        else:
            out[key] = v
    return out

flatten({"user": {"id": 7, "address": {"city": "Pune"}}})
# {'user.id': 7, 'user.address.city': 'Pune'}
```

`.get("key", default)` avoids `KeyError` for optional fields. For large JSON Lines files, read one line at a time and call `json.loads` on each.

### All pages of an API

```
import httpx

def all_orders(client: httpx.Client) -> list[dict]:
    items, url = [], "/orders?limit=100"
    while url:
        r = client.get(url, timeout=10)
        r.raise_for_status()
        body = r.json()
        items.extend(body["data"])
        url = body.get("next")
    return items
```

Say what you'd add for real use: retries with backoff on 429 and 5xx, a limit on pages, and a generator if the result is large.

### Merge two sources

```
def changed_prices(old: list[dict], new: list[dict]) -> list[tuple]:
    before = {p["sku"]: p["price"] for p in old}
    return [(p["sku"], before[p["sku"]], p["price"])
            for p in new if p["sku"] in before and before[p["sku"]] != p["price"]]
```

Turning one list into a dict keyed by id makes the comparison O(n) instead of O(n²).
#pit
`f.read()` or `readlines()` on a huge file :: It loads everything into memory. Loop over the file.
Splitting CSV lines on commas :: Quoted values with commas break. Use the `csv` module.
Crashing on the first bad line :: Count and report bad lines, keep going.
Comparing two lists with nested loops :: O(n²). Index one of them in a dict.
#iq
How do you process a log file that doesn't fit in memory? :: Open it with `with` and loop over the file object, so one line is in memory at a time, and keep only counters or totals.
Why use the `csv` module instead of `split(",")`? :: It handles quoted values with commas, escaped quotes and different line endings correctly.
How do you flatten nested JSON? :: Walk it recursively and join keys with a dot for nested dicts. Decide whether lists become indexed keys or separate rows.
How do you read all pages of a paginated API? :: Loop while there's a next link or cursor, collect or yield items, use timeouts, retry on 429 and 5xx with backoff, and stop at a page limit.
How do you compare two large lists of records? :: Build a dict keyed by id from one of them, then loop over the other and look up each id. That's O(n).
How do you make file-processing code easy to test? :: Separate reading from processing. A function that takes an iterable of lines can be tested with a short list.
#take
- Loop over files, don't read them whole.
- `csv` and `json` modules, not string splitting.
- Count bad lines instead of crashing.
- Dicts turn comparisons into O(n).
- Functions that take lines are easy to test.
#check
A 10 GB log must be summarised. Best start? || data = f.read() || lines = f.readlines() || *for line in f: || json.load(f) :: Iterating keeps one line in memory.
Why not row.split(",") for CSV? || It's slow || *Quoted values can contain commas || Python forbids it || It skips headers :: The csv module handles quoting.
#cards
Rows as dicts from a CSV :: `csv.DictReader`
Raise an error for 4xx and 5xx in httpx :: `r.raise_for_status()`
Read JSON Lines safely :: `json.loads` on each line

@@ pc-design | Small design tasks: LRU cache, rate limiter and classes
#why
Mid-level and senior Python rounds often ask you to build a small component in 30 minutes: an LRU cache, a rate limiter, a retry decorator, or a class for a bank account. They test data structures, clean classes and Python features like decorators and context managers.
#model
These tasks are **building a small machine with a clear front panel**. Decide the buttons first, the public methods and what they promise. Then pick the parts inside, the data structures, that make each button fast.
#body
### LRU cache

```
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.data: OrderedDict[str, object] = OrderedDict()

    def get(self, key: str):
        if key not in self.data:
            return None
        self.data.move_to_end(key)          # now the most recent
        return self.data[key]

    def put(self, key: str, value) -> None:
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)    # remove the least recent
```

Both methods are O(1). Mention `functools.lru_cache` for caching a function, and that a real cache shared between processes would be Redis.

### Rate limiter: a token bucket

```
import time

class TokenBucket:
    def __init__(self, rate: float, capacity: int):
        self.rate, self.capacity = rate, capacity        # tokens per second, max burst
        self.tokens = capacity
        self.last = time.monotonic()

    def allow(self) -> bool:
        now = time.monotonic()
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False
```

Use `time.monotonic()`, which never jumps back when the clock is changed. Say how you'd make it per user (a dict of buckets), thread-safe (a lock) and shared across servers (Redis).

### Retry decorator

```
import functools, random, time

def retry(times=3, on=(ConnectionError,), base=0.5):
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(times):
                try:
                    return fn(*args, **kwargs)
                except on:
                    if attempt == times - 1:
                        raise
                    time.sleep(base * 2 ** attempt + random.random() * 0.1)
        return wrapper
    return deco
```

### A context manager that measures time

```
from contextlib import contextmanager

@contextmanager
def timer(name: str):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{name}: {time.perf_counter() - start:.3f}s")
```

### A class with rules

```
from dataclasses import dataclass, field
from decimal import Decimal

class InsufficientFunds(Exception):
    pass

@dataclass
class Account:
    owner: str
    balance: Decimal = Decimal("0")
    history: list[tuple[str, Decimal]] = field(default_factory=list)

    def deposit(self, amount: Decimal) -> None:
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.balance += amount
        self.history.append(("deposit", amount))

    def withdraw(self, amount: Decimal) -> None:
        if amount > self.balance:
            raise InsufficientFunds(f"balance is {self.balance}")
        self.balance -= amount
        self.history.append(("withdraw", amount))
```

Points to mention: `Decimal`, not float, for money, `default_factory` instead of a shared default list, your own exception type, and rules checked inside the class.

### An iterator class

```
class Countdown:
    def __init__(self, start: int):
        self.n = start
    def __iter__(self):
        return self
    def __next__(self):
        if self.n <= 0:
            raise StopIteration
        self.n -= 1
        return self.n + 1
```

A generator function does the same in three lines. Explain both if asked about the protocol.
#pit
An LRU cache with a list :: Moving an item is O(n). Use `OrderedDict` or a dict plus a doubly linked list.
`time.time()` in a rate limiter :: The clock can jump. Use `time.monotonic()`.
Float for money :: `0.1 + 0.2` isn't `0.3`. Use `Decimal` or whole paise.
A decorator without `functools.wraps` :: The function loses its name and docstring, which confuses logs and tools.
#iq
How would you implement an LRU cache in Python? :: With an `OrderedDict`: `get` moves the key to the end, `put` adds it at the end and removes the first item when over capacity. Both are O(1).
How does a token bucket rate limiter work? :: Tokens are added at a fixed rate up to a maximum. Each request takes one token, and a request with no tokens left is refused. The maximum allows short bursts.
How would you scale a rate limiter to many servers? :: Keep the counters in a shared store such as Redis, with an atomic update per request, for example a Lua script or a fixed-window counter with expiry.
Write a retry decorator. What do you include? :: Configurable attempts and exception types, exponential backoff with jitter, re-raising after the last attempt, and `functools.wraps`.
Why use `Decimal` for money? :: Floats store binary fractions, so many decimal amounts are inexact and errors add up. `Decimal` or integer paise are exact.
What does a class need to be an iterator? :: `__iter__` returning itself and `__next__` returning the next value or raising `StopIteration`.
What's the difference between `@contextmanager` and a class with `__enter__` and `__exit__`? :: Both make context managers. `@contextmanager` turns a generator into one, with setup before `yield` and cleanup after it. A class is better when the object has more state or methods.
#take
- Decide the public methods first.
- `OrderedDict` for an O(1) LRU.
- `time.monotonic()` for timing.
- `Decimal` for money.
- `functools.wraps` in every decorator.
#check
Which structure gives an LRU cache O(1) get and put? || A list || A set || *An OrderedDict || A heap :: move_to_end and popitem are O(1).
A rate limiter should use which clock? || time.time() || datetime.now() || *time.monotonic() || time.sleep() :: It never jumps back when the system clock changes.
#cards
Mark a key as most recently used :: `OrderedDict.move_to_end(key)`
Keep a function's name in a decorator :: `functools.wraps`
Exact type for money :: `Decimal`

@@ pc-debug | The debugging round: find and fix the bug
#why
Some companies hand you working-looking code and a bug report instead of a blank editor. They watch how you read a traceback, form a guess, check it, and fix the cause without breaking anything else. Speaking your reasoning matters as much as the fix.
#model
Debugging is **a doctor's visit, not a guessing game**. Listen to the symptoms, examine, form a diagnosis you can test, then treat. Changing random lines is like trying medicines until one works.
#body
### A routine

1. **Reproduce** it with the smallest input you can.
2. **Read the traceback from the bottom**: the last line is the error, the lines above show the path to it.
3. **Form one guess** and check it with a print, an assert or the debugger.
4. **Fix the cause**, not the symptom.
5. **Add a test** that failed before the fix.

### Reading a traceback

```
Traceback (most recent call last):
  File "report.py", line 31, in <module>
    print(build(rows))
  File "report.py", line 22, in build
    avg = total / len(paid)
ZeroDivisionError: division by zero
```

The error happened on line 22, called from line 31. The question isn't "how do I avoid dividing", it's "what should the report say when nothing was paid?"

### Find the bug: 1

```
def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags
```

?> The default list is created once and shared by every call. Use `tags=None` and create a new list inside.

### Find the bug: 2

```
def average_price(items):
    total = 0
    for item in items:
        total =+ item["price"]
    return total / len(items)
```

?> `=+` assigns a positive price instead of adding, so the total is only the last price. It should be `+=`. Also an empty list divides by zero.

### Find the bug: 3

```
def unique_emails(users):
    seen = []
    result = []
    for u in users:
        if u["email"] not in seen:
            seen.append(u["email"])
            result.append(u)
    return result
```

?> It works but is O(n²), because `in` on a list scans it. With 200,000 users it takes minutes. Use a set for `seen`. Also emails should be compared in lowercase.

### Find the bug: 4

```
import datetime

def is_expired(token):
    return token["expires_at"] < datetime.datetime.now()
```

?> If `expires_at` is a time-zone-aware UTC time, comparing it with a naive local time raises `TypeError`. If both are naive, the server's local time zone shifts the result. Use `datetime.now(datetime.UTC)`.

### Find the bug: 5

```
try:
    send_email(user)
except:
    pass
```

?> A bare `except` swallows every error, even `KeyboardInterrupt`, and hides why emails don't arrive. Catch specific exceptions and log them with `logger.exception`.

### Tools

| Tool | Use |
|---|---|
| `breakpoint()` | Stops and opens `pdb`: `n` next line, `s` step in, `c` continue, `p x` print |
| `logging` with levels | Evidence from production |
| `python -X dev` | Extra warnings, such as unclosed files |
| `cProfile`, `py-spy` | "It's slow": find where time goes |
| `tracemalloc` | "It uses too much memory" |

### What to say while you work

"I can reproduce it with an empty list. My guess is the division on line 22. I'll check what `paid` is... It's empty, so the fix depends on what the report should show. I'd return `None` and show 'no paid orders', and add a test for the empty case."
#pit
Changing code before reproducing the bug :: You can't tell whether your change fixed it.
Wrapping the failing line in `try/except` :: The symptom disappears, the cause stays, and the next bug is harder to find.
Reading the traceback from the top :: The real error is at the bottom.
Fixing silently :: The interviewer wants to hear your reasoning. Say each guess and how you check it.
#iq
How do you approach a bug you've never seen? :: Reproduce it with a small input, read the error and traceback, form one guess, check it with prints, asserts or a debugger, fix the cause, and add a test that would have caught it.
How do you read a Python traceback? :: From the bottom: the last line is the exception and message, and the lines above show the calls that led there, the most recent last.
What's wrong with a bare `except:`? :: It catches everything, including `KeyboardInterrupt` and `SystemExit`, and hides real errors. Catch specific exceptions and log them.
How do you find why Python code is slow? :: Measure with `cProfile` or `py-spy`, look for the functions with the most time, and check for O(n²) patterns such as `in` on lists inside loops.
How do you use the debugger in Python? :: Put `breakpoint()` in the code, then step with `n` and `s`, print with `p`, and continue with `c`. IDEs offer the same with breakpoints.
Why is comparing `datetime.now()` with a stored time risky? :: `now()` is naive local time. Comparing it with an aware UTC time raises `TypeError`, and comparing naive times from different zones gives wrong results. Use aware UTC times.
#take
- Reproduce first.
- Read tracebacks from the bottom.
- One guess at a time, checked.
- Fix the cause and add a test.
- Say your reasoning out loud.
#check
Where is the actual error in a Python traceback? || The first line || *The last line || The middle || In the log only :: The last line names the exception.
seen is a list and the code checks "if x not in seen" for 100,000 items. The problem? || A wrong result || *O(n²) time || A memory leak || A syntax error :: Use a set.
#cards
Stop in the debugger :: `breakpoint()`
Find slow functions :: `cProfile` or `py-spy`
Current UTC time, time-zone aware :: `datetime.now(datetime.UTC)`
