@@ py-basics | Names, objects and mutability | viz=pynames
#why
Most Python surprises in interviews come from one idea: a variable is a name for an object, not a box with a value. Once you have it, `is`, copying and the famous default argument bug all make sense.
#model
Variables are **name tags tied to objects with string**. `b = a` ties a second tag to the same balloon. Paint the balloon, and both tags show the new colour. Tie one tag to another balloon, and the first doesn't notice.
#body
```
a = [1, 2]
b = a          # the same list, a second name
b.append(3)
print(a)       # [1, 2, 3]

b = b + [4]    # a new list, b now points to it
print(a)       # [1, 2, 3]
```

### Mutable and immutable

| Immutable | Mutable |
|---|---|
| `int`, `float`, `bool`, `str`, `bytes` | `list`, `dict`, `set` |
| `tuple`, `frozenset`, `None` | Most of your own classes |

Changing an immutable value always creates a new object. A tuple can't be changed, but a list **inside** it can.

### == and is

`==` compares values, `is` asks whether it's the **same object**. Use `is` only for `None`, `True`, `False` and sentinels: `if user is None`. CPython reuses small integers and some strings, so `is` sometimes seems to work for them. Don't rely on it.

### The default argument trap

```
def add(item, items=[]):      # created once, when def runs
    items.append(item)
    return items

add(1)
print(add(2))                 # [1, 2]
```

Use `None` and create the list inside: `items = [] if items is None else items`.

### How arguments are passed

Python passes **the object itself** under a new name. The function can change a mutable object you gave it, but assigning to the parameter doesn't affect the caller.

### Copies

`list(a)`, `a[:]` and `a.copy()` are **shallow**: inner lists are still shared. `copy.deepcopy(a)` copies everything.

### Truthiness

Empty things are false: `0`, `''`, `[]`, `{}`, `set()`, `None`. So `if items:` means "not empty". If 0 is a valid value, test `is not None` instead.
#py Names and objects
a = [1, 2]
b = a
c = a.copy()
b.append(3)
print("a:", a, "| b is a:", b is a, "| c:", c)

def add(item, items=[]):
    items.append(item)
    return items

print(add(1), add(2))          # what will this show?

grid = [[0] * 3] * 2           # the same inner list twice
grid[0][0] = 1
print(grid)

grid = [[0] * 3 for _ in range(2)]
grid[0][0] = 1
print(grid)
#pit
A list or dict as a default argument :: It's shared by all calls. Use `None`.
`[[0] * 3] * 3` for a grid :: All rows are the same list. Use a comprehension.
`if count:` when 0 is a valid value :: Zero is false. Write `if count is not None`.
`is` for strings and numbers :: It compares identity and works only by accident. Use `==`.
#iq
Mutable vs immutable types? :: A mutable object can change in place, like a list or dict. An immutable one can't, like a string or tuple, so each change makes a new object. Dict keys must be hashable, which usually means immutable.
`is` vs `==`? :: `==` compares values through `__eq__`. `is` checks whether both names point to the same object. I use `is` for `None`.
Is Python pass by value or pass by reference? :: Neither exactly. It passes a reference to the object by assignment. Changing a mutable argument is visible outside, assigning a new object to the name isn't.
Why is a mutable default argument a problem? :: Defaults are evaluated once, when the function is defined, so every call shares the same list. Use `None` and create a new one inside.
Shallow vs deep copy? :: A shallow copy creates a new outer container with the same inner objects. A deep copy copies all levels.
Why can a tuple contain a list, and is it still immutable? :: The tuple holds fixed references. The list behind a reference can change. Such a tuple isn't hashable, so it can't be a dict key.
#take
- Names point to objects, and assignment never copies.
- `==` for values, `is` for None.
- Never use a mutable default.
- Normal copies are shallow.
- Empty containers are false.
#check
x = (1, [2]); x[1].append(3). What happens? || TypeError || *x is (1, [2, 3]) || x is (1, [2]) || A new tuple is created :: The list inside can change.
def f(n): n += 1. After a = 1; f(a), a is… || 2 || *1 || None || An error :: The int is immutable, so n now names a new object.
#cards
When are default arguments evaluated? :: Once, when `def` runs
Test for None :: `x is None`
Copy all levels :: `copy.deepcopy()`

@@ py-collections | Lists, dicts, sets and comprehensions
#why
Choosing the right collection is half of every Python coding round. "Why is this slow?" is often answered by "you're searching in a list instead of a set".
#model
A list is a **queue of people**: to find Asha you walk along it. A dict is a **cloakroom with numbered hooks**: you go straight to the right one. A set is the same cloakroom with no coats, just the numbers.
#body
| | Ordered | Duplicates | `x in …` | Use for |
|---|---|---|---|---|
| `list` | Yes | Yes | O(n) | Sequences |
| `tuple` | Yes | Yes | O(n) | Fixed records, dict keys |
| `dict` | By insertion | Unique keys | O(1) | Lookup |
| `set` | No | No | O(1) | Membership, removing duplicates |

`append` and `pop()` at the end of a list are O(1). `insert(0, x)` and `pop(0)` are O(n), because everything moves. For a queue use `collections.deque`.

### Why keys must be hashable

A dict finds a key through its hash. If the key could change, its hash would too, and it would be lost. That's why lists can't be keys. If you define `__eq__`, define `__hash__` as well.

### Comprehensions

```
squares = [n * n for n in range(10) if n % 2 == 0]
by_id = {user["id"]: user for user in users}
domains = {email.split("@")[1] for email in emails}
total = sum(order["price"] for order in orders)      # a generator: no list in memory
```

If it needs two loops and two conditions, a normal loop is easier to read.

### Useful tools

```
from collections import Counter, defaultdict, deque

Counter("banana").most_common(1)        # [('a', 3)]

groups = defaultdict(list)
for word in words:
    groups[len(word)].append(word)
```

`dict.get(key, default)`, `zip(names, ages, strict=True)`, `enumerate(items, start=1)`, and `sorted(users, key=lambda u: (u["city"], -u["age"]))`.

### Slicing and unpacking

`a[1:4]`, `a[::-1]` for reversed, `a[-3:]` for the last three. `first, *rest = items`. Merge dicts with `defaults | options`, where the right side wins.

### Sorting

`list.sort()` changes the list and returns `None`. `sorted()` returns a new one. Both are O(n log n) and **stable**: equal items keep their order.
#py Why a set beats a list
import time
from collections import Counter

data = list(range(20_000))
as_set = set(data)
wanted = range(19_000, 19_300)

for name, where in (("list", data), ("set", as_set)):
    start = time.perf_counter()
    found = sum(1 for n in wanted if n in where)
    print(f"{name:5} found {found} in {(time.perf_counter() - start) * 1000:.2f} ms")

print(Counter("mississippi").most_common(2))

people = [("Asha", 31), ("Ravi", 25), ("Meera", 31)]
print(sorted(people, key=lambda p: (-p[1], p[0])))

first, *rest = [1, 2, 3]
print(first, rest, {"a": 1, "b": 1} | {"b": 2})
#pit
Changing a list while looping over it :: Items are skipped. Build a new list, or loop over a copy.
`if x in big_list` inside a loop :: It's O(n²). Turn the list into a set first.
`result = items.sort()` :: `result` is `None`. Use `sorted`.
`{}` for an empty set :: That's a dict. Write `set()`.
#iq
List vs tuple? :: A list is mutable and holds a variable number of similar items. A tuple is immutable, can be a dict key if its items are hashable, and suits fixed records.
How does a dict work? :: It's a hash table. The hash of the key decides the place, and `==` confirms the match. Lookup is O(1) on average. Since Python 3.7 it keeps insertion order.
What can be a dictionary key? :: Anything hashable: strings, numbers, tuples of hashables, frozensets. Not lists, dicts or sets.
How do you remove duplicates but keep the order? :: `list(dict.fromkeys(items))`, because dict keys are unique and ordered.
List comprehension vs generator expression? :: A comprehension builds the whole list. A generator expression gives one item at a time and needs almost no memory, but can be used only once.
How do you sort by two keys in different directions? :: With a tuple key and a minus for numbers: `key=lambda u: (-u.age, u.name)`. Otherwise sort twice, since sorting is stable.
#take
- Sets and dicts for lookup, lists for order.
- `deque` for queues.
- Keys must be hashable.
- Use generators for large sums.
- `sort()` returns None.
#check
The fastest way to check 10,000 ids against a list of a million? || A loop with in || Sort both || *Put the million in a set || Use a tuple :: Each lookup is then O(1).
What does list(dict.fromkeys([3, 1, 3, 2])) give? || [1, 2, 3] || *[3, 1, 2] || [3, 1, 3, 2] || {3, 1, 2} :: Unique, in the first order seen.
#cards
Queue with fast operations at both ends :: `collections.deque`
Count items :: `Counter(items)`
Merge two dicts :: `a | b`, the right side wins

@@ py-functions | Functions, scope and closures
#why
`*args` and `**kwargs`, scope rules and the late-binding closure are standard questions, and they prepare the ground for decorators.
#model
A closure is a **backpack**. When an inner function leaves home, it takes the variables it needs with it. It carries the variable itself, not a photo of its value.
#body
### Parameters

```
def create(name, /, role="member", *tags, active=True, **extra):
    return name, role, tags, active, extra

create("Asha", "admin", "x", "y", active=False, city="Pune")
# ('Asha', 'admin', ('x', 'y'), False, {'city': 'Pune'})
```

- `*args` collects extra positional arguments in a tuple, `**kwargs` extra named ones in a dict.
- Parameters before `/` can only be given by position. Those after `*` only by name.
- When calling, `f(*values, **options)` does the opposite and spreads them out.

### Scope: LEGB

Python looks for a name in this order: **L**ocal, **E**nclosing functions, **G**lobal (the module), **B**uilt-in.

Assigning to a name makes it local for the **whole** function. That causes this error:

```
count = 0

def increase():
    count += 1      # UnboundLocalError
```

`global count` or, for an enclosing function, `nonlocal count` fixes it. Usually returning a value or using an object is better.

### Closures

```
def counter():
    n = 0
    def step():
        nonlocal n
        n += 1
        return n
    return step

tick = counter()
tick(), tick()      # (1, 2)
```

### Late binding

```
fs = [lambda: i for i in range(3)]
[f() for f in fs]               # [2, 2, 2]

fs = [lambda i=i: i for i in range(3)]
[f() for f in fs]               # [0, 1, 2]
```

All three functions look up `i` **when they're called**, and by then the loop has ended. A default argument stores the value at definition time.

### Functions are objects

You can store, pass and return them. `functools.partial(send, channel="email")` fixes some arguments in advance. `lambda` is for a single short expression, usually as a sort key.
#py Scope and closures
def counter():
    n = 0
    def step():
        nonlocal n
        n += 1
        return n
    return step

a, b = counter(), counter()
print(a(), a(), a(), "| separate counter:", b())

late = [lambda: i for i in range(3)]
now = [lambda i=i: i for i in range(3)]
print([f() for f in late], [f() for f in now])

def create(name, /, role="member", *tags, active=True, **extra):
    return name, role, tags, active, extra

print(create("Asha", "admin", "x", "y", active=False, city="Pune"))

total = 0
def add():
    total += 1        # assigning makes it local
try:
    add()
except UnboundLocalError as e:
    print(type(e).__name__, "-", e)
#pit
Functions created in a loop :: They all see the last value. Bind it with a default argument or `partial`.
Expecting `if` or `for` to create a scope :: They don't. The loop variable still exists afterwards.
Names such as `list`, `id` or `type` for variables :: You hide the built-in function.
Global state changed from functions :: It makes code hard to test. Pass values in and return results.
#iq
What are `*args` and `**kwargs`? :: They collect extra positional arguments in a tuple and extra keyword arguments in a dict. They're used in wrappers that pass everything on.
Explain the LEGB rule. :: Names are looked up in the local scope, then enclosing functions, then the module, then built-ins. Assigning makes a name local unless it's declared `global` or `nonlocal`.
What is a closure? :: A function that remembers variables from the function it was created in, even after that function has returned. It's the basis of decorators.
Why do lambdas in a loop all return the same value? :: They look up the variable when they're called, not when they're created. Use `lambda i=i: i` to store the current value.
`global` vs `nonlocal`? :: `global` refers to the module's variable, `nonlocal` to the nearest enclosing function's.
Are functions first-class objects in Python? :: Yes. They can be assigned, passed, returned and have attributes. That's what makes callbacks, decorators and key functions possible.
#take
- `/` and `*` control how arguments are passed.
- Lookup goes local, enclosing, global, built-in.
- Assignment makes a name local.
- Closures keep variables, not values.
- Bind loop values with a default argument.
#check
A function reads config and later has config = {}. The read fails with UnboundLocalError. Why? || config is a keyword || *The assignment makes config local in the whole function || Dicts can't be global || Missing import :: Python decides the scope at compile time.
Which call matches def f(a, *, b)? || f(1, 2) || *f(1, b=2) || f(b=2) || f(a=1, 2) :: b comes after the star, so it needs its name.
#cards
Change a variable of the enclosing function :: `nonlocal`
Fix arguments in advance :: `functools.partial`
Only-by-name parameters come after… :: `*`

@@ py-oop | Classes, inheritance and dataclasses
#why
Expect a design task ("model a parking lot") and questions about `self`, dunder methods and the method resolution order. Interviewers notice when a plain function or a dataclass would have been enough.
#model
A class is a **cookie cutter**, an instance is a cookie. A class attribute is written on the cutter, so every cookie shows it. An instance attribute is icing on one cookie.
#body
```
from dataclasses import dataclass, field

@dataclass
class Order:
    id: int
    items: list[str] = field(default_factory=list)
    paid: bool = False

    @property
    def count(self) -> int:
        return len(self.items)

    @classmethod
    def from_row(cls, row: dict) -> "Order":
        return cls(id=row["id"], items=row["items"].split(","))

    @staticmethod
    def is_valid_id(value: int) -> bool:
        return value > 0
```

`@dataclass` writes `__init__`, `__repr__` and `__eq__` for you. `frozen=True` makes instances immutable and hashable, and `slots=True` saves memory.

### Three kinds of methods

| | Gets | Use for |
|---|---|---|
| Instance method | `self` | Working with one object |
| `@classmethod` | `cls` | Other ways to create objects |
| `@staticmethod` | Nothing | A helper that belongs to the class |

### Class and instance attributes

`class Dog: tricks = []` is **one list for all dogs**. Create it in `__init__`, or with `default_factory` in a dataclass.

### Dunder methods

They connect your class to Python's syntax:

| You write | Python calls |
|---|---|
| `len(x)`, `x[key]`, `k in x` | `__len__`, `__getitem__`, `__contains__` |
| `x == y`, `x < y`, `x + y` | `__eq__`, `__lt__`, `__add__` |
| `for a in x`, `with x:` | `__iter__`, `__enter__` and `__exit__` |
| `print(x)`, the console | `__str__`, `__repr__` |

`__new__` creates the object, and `__init__` fills it.

### Inheritance and the MRO

With several parents, Python looks for a method in a fixed order, the **method resolution order**: `D.__mro__`. `super()` means the **next class in that order**, not simply the parent. That way each class in a diamond runs once.

### Composition, ABC and Protocol

Prefer composition: an `Order` **has** a `PaymentGateway`. To describe what something must be able to do:

- An **abstract base class** requires subclasses to inherit and implement its methods, checked when an object is created.
- A **`Protocol`** fits anything with the right methods, with no inheritance. Type checkers verify it.

### Private by convention

`_name` means "internal, please don't use". `__name` is renamed to `_Class__name` to avoid clashes in subclasses. Neither really blocks access.
#py Attributes and the MRO
class Dog:
    tricks = []                 # shared by all
    def __init__(self, name):
        self.name = name

a, b = Dog("Rex"), Dog("Bo")
a.tricks.append("sit")
print(b.name, "knows", b.tricks)

class Base:
    def run(self): print("Base")
class Left(Base):
    def run(self): print("Left"); super().run()
class Right(Base):
    def run(self): print("Right"); super().run()
class Both(Left, Right):
    def run(self): print("Both"); super().run()

Both().run()                    # each class once
print([c.__name__ for c in Both.__mro__])

from dataclasses import dataclass

@dataclass(frozen=True, order=True)
class Version:
    major: int
    minor: int = 0

print(max(Version(1, 9), Version(1, 10)), Version(2) == Version(2, 0))
#pit
A list as a class attribute :: All instances share it. Create it per instance.
`__eq__` without `__hash__` :: The objects can't be used in sets or as dict keys any more.
Deep inheritance :: Small changes break distant classes. Use composition.
Getters and setters as in Java :: Use plain attributes, and `@property` when you need logic later.
#iq
`@classmethod` vs `@staticmethod`? :: A class method receives the class and is used for alternative constructors, so subclasses work too. A static method receives nothing and is only grouped with the class.
What is the MRO? :: The order in which Python searches classes for a method, calculated with C3 linearisation. `super()` follows it, so every class in a diamond is called once.
What are dunder methods? :: Special methods such as `__len__` or `__eq__` that Python calls for built-in syntax and functions. They make your objects behave like built-in types.
`__str__` vs `__repr__`? :: `__repr__` is for developers: unambiguous, ideally valid code. `__str__` is for users. Without `__str__`, Python uses `__repr__`.
When would you use a dataclass? :: For classes that mainly hold data. It removes boilerplate and supports defaults, ordering and immutability. For checking data from outside I'd use Pydantic.
ABC vs Protocol? :: An ABC requires inheritance and fails when a method is missing at instantiation. A Protocol describes a shape that any class can fit, checked by the type checker.
What is duck typing? :: Using an object by what it can do, not by its type. If it has `read()`, it can be used like a file.
#take
- Dataclasses for data, classes for behaviour.
- Mutable class attributes are shared.
- `super()` follows the MRO.
- Prefer composition.
- Define `__hash__` if you define `__eq__`.
#check
class A: items = []. A().items.append(1); print(A().items) shows… || [] || *[1] || An error || None :: The list belongs to the class.
Which fits an alternative constructor such as User.from_json()? || staticmethod || *classmethod || property || __new__ :: It receives the class and works for subclasses.
#cards
Default list in a dataclass :: `field(default_factory=list)`
Structural typing in Python :: `typing.Protocol`
Creates the object before __init__ :: `__new__`

@@ py-decorators | Decorators | viz=pydeco
#why
"Write a decorator that measures time" or "that retries" is asked in most Python interviews. The version **with arguments** is the one that separates candidates.
#model
A decorator is **gift wrapping**. The present inside is the same, but something happens when you open it. A decorator with arguments is a **shop** where you first choose the paper and then get the wrapping.
#body
`@log` above a function is short for `greet = log(greet)`.

```
import functools
import time

def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            print(f"{func.__name__}: {time.perf_counter() - start:.3f} s")
    return wrapper

@timed
def load(n):
    """Load n rows."""
    return list(range(n))
```

`functools.wraps` keeps the name, docstring and signature of the original. Without it, `load.__name__` would be `"wrapper"`, which confuses logs, debuggers and frameworks.

### With arguments

One more level: a function that **returns** the decorator.

```
def retry(times=3, on=(Exception,)):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except on:
                    if attempt == times:
                        raise
        return wrapper
    return decorator

@retry(times=5, on=(TimeoutError,))
def fetch(): ...
```

Read it from outside in: `retry(...)` runs first and returns `decorator`, which receives the function and returns `wrapper`.

### Several decorators

```
@a
@b
def f(): ...        # f = a(b(f))
```

They're applied from bottom to top, and run from top to bottom.

### Async functions

The wrapper must be `async` too and `await` the function. Otherwise you measure only how long it takes to create the coroutine.

### The ones you already use

`@property`, `@staticmethod`, `@classmethod`, `@dataclass`, `@functools.cache` and `@lru_cache(maxsize=256)`, `@contextmanager`, and in frameworks `@app.get("/")` and `@pytest.fixture`.
#py Write a retry decorator
import functools

def retry(times=3, on=(Exception,)):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except on as e:
                    print(f"  attempt {attempt}: {e}")
                    if attempt == times:
                        raise
        return wrapper
    return decorator

calls = 0

@retry(times=4, on=(ConnectionError,))
def fetch():
    """Fetch the data."""
    global calls
    calls += 1
    if calls < 3:
        raise ConnectionError("no answer")
    return "data"

print(fetch())
print(fetch.__name__, "|", fetch.__doc__)

@functools.cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80), fib.cache_info())
#pit
Forgetting to return the result :: The decorated function returns `None`.
No `functools.wraps` :: Names and docstrings are lost.
`@lru_cache` on methods :: The cache holds `self`, so objects are never freed. Use `cached_property` or a cache outside.
Work in the decorator body :: It runs at import, not at the call. Put it in the wrapper.
#iq
What is a decorator? :: A function that takes a function and returns a new one, usually adding behaviour before or after the call. The `@` syntax is short for assigning the result to the same name.
Why use `functools.wraps`? :: It copies the name, docstring and other metadata to the wrapper, and sets `__wrapped__`. Documentation, debugging and frameworks that read signatures need it.
How do you write a decorator with arguments? :: With three levels: the outer function takes the arguments and returns the decorator, which takes the function and returns the wrapper.
In what order do stacked decorators run? :: They're applied from the bottom up, so the top one is outermost and its code runs first.
Can a class be a decorator? :: Yes, if it has `__call__`. It suits decorators with state, such as a call counter. Decorators can also be applied to classes, like `@dataclass`.
What does `lru_cache` do? :: It stores results by arguments, so repeated calls return at once. The arguments must be hashable, and `maxsize` limits the memory.
#take
- `@d` means `f = d(f)`.
- Always use `functools.wraps` and return the result.
- Arguments need a third level.
- Applied bottom to top.
- Async functions need an async wrapper.
#check
A decorated function suddenly returns None. The likely cause? || Missing wraps || *The wrapper doesn't return func's result || Wrong order || Too many arguments :: Write return func(*args, **kwargs).
@a above @b above def f means… || b(a(f)) || *a(b(f)) || a(f) and b(f) || It depends :: The one closest to the function is applied first.
#cards
Keeps the name and docstring :: `functools.wraps(func)`
Cache results by arguments :: `@functools.cache` or `@lru_cache`
When does the body of a decorator run? :: When the function is defined

@@ py-iter | Iterators and generators | viz=pygen
#why
"Read a 50 GB log file on a laptop" is a generator question. So is "what's the difference between an iterable and an iterator?", which many people can't answer cleanly.
#model
A list is a **cooked buffet**: everything is on the table. A generator is a **cook who makes one dish at a time** when you ask, and remembers where he stopped.
#body
### Two words

- An **iterable** can give you an iterator: it has `__iter__`. Lists, strings, files and dicts.
- An **iterator** gives the next item: it has `__next__` and raises `StopIteration` at the end. It can be used **once**.

`for x in things` calls `iter(things)`, then `next()` until `StopIteration`.

### Generators

A function with `yield` returns a generator. Nothing in it runs until the first `next()`.

```
def read_errors(path):
    with open(path, encoding="utf-8") as file:
        for line in file:
            if " 500 " in line:
                yield line.rstrip()

def batches(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch

for group in batches(read_errors("access.log"), 1000):
    save(group)
```

Only one batch is in memory, whatever the size of the file. Generators connect like pipes, each pulling from the one before.

### yield from and itertools

`yield from other()` passes on everything from another generator, which is handy for trees. `itertools` has the building blocks: `islice`, `chain`, `groupby`, `batched`, `count`.

`groupby` only groups **neighbours**, so sort by the same key first.

### List or generator

| List | Generator |
|---|---|
| Small data | Large or endless data |
| Used several times | Used once |
| Needs `len` or an index | Only one pass |

### Your own iterable

Write `__iter__` as a generator. Then every loop gets a fresh iterator:

```
class Tree:
    def __init__(self, value, children=()):
        self.value, self.children = value, children
    def __iter__(self):
        yield self.value
        for child in self.children:
            yield from child
```
#py Lazy by design
import sys
from itertools import groupby, islice

def numbers():
    n = 1
    while True:
        print("  making", n)
        yield n
        n += 1

g = numbers()
print("nothing has run yet")
print(list(islice(g, 3)))

squares = (n * n for n in range(5))
print(sum(squares), "then", sum(squares))      # used up

print(sys.getsizeof([n for n in range(100_000)]), "bytes for the list")
print(sys.getsizeof(n for n in range(100_000)), "bytes for the generator")

words = ["bee", "ant", "bat", "ape"]
print({k: list(v) for k, v in groupby(sorted(words), key=lambda w: w[0])})
#pit
Using a generator twice :: The second time it's empty. Create it again, or make a list.
`len(generator)` :: It has no length. Count with `sum(1 for _ in g)`, which uses it up.
`list(file)` for large files :: You load everything. Loop over the file.
`groupby` without sorting :: The same key appears in several groups.
#iq
Iterable vs iterator? :: An iterable can be looped over and returns a new iterator from `__iter__`. An iterator gives one item at a time with `__next__`, remembers its place and is used up after one pass.
What is a generator? :: A function with `yield`. Calling it returns an iterator. It runs to the next `yield`, hands out a value and pauses with its variables intact.
Why use generators? :: They use almost no memory, start giving results at once and can describe endless sequences. Pipelines of them are easy to read.
`yield` vs `return`? :: `return` ends the function. `yield` gives a value and pauses, and the function continues at the next request. A `return` in a generator ends the iteration.
How would you process a file larger than memory? :: Loop over the file object, which reads line by line, filter with generators and write in batches.
What does `yield from` do? :: It passes on all values of another iterable. It replaces a loop with `yield` and is common in recursive code such as walking a tree.
#take
- Iterables create iterators, and iterators are used once.
- Generators run only when asked.
- They keep memory flat.
- Loop over files directly.
- Sort before `groupby`.
#check
g = (x for x in [1, 2, 3]); list(g); sum(g) gives… || 6 || *0 || An error || None :: The generator was used up by list().
When does the code in a generator function start? || When it's defined || When it's called || *At the first next() || At the first yield :: Calling only creates the generator.
#cards
Signal that an iterator is finished :: `StopIteration`
First n items of an iterator :: `itertools.islice(it, n)`
Split into groups of n (3.12+) :: `itertools.batched(items, n)`

@@ py-errors | Exceptions and context managers
#why
How you handle errors shows how you'd behave in production. Interviewers look for narrow `except` blocks, no swallowed errors, and whether you know what `with` really does.
#model
`with` is a **hotel minibar key you must return at checkout**. Whatever happens during your stay, the key goes back. A bare `except` is a smoke alarm with the battery taken out.
#body
### The four parts

```
try:
    order = load(order_id)
except OrderNotFound:
    return None
except DatabaseError as err:
    raise ServiceError("could not load the order") from err
else:
    track(order)          # only if nothing was raised
finally:
    release_lock()        # always
```

- Keep the `try` short, so you know which line can fail.
- `raise … from err` keeps the cause in the traceback.
- A plain `raise` passes on the current error unchanged.

### What to catch

`except Exception` catches nearly every error. A bare `except:` also catches `KeyboardInterrupt` and `SystemExit`, so you can't stop the program. Catch what you can **handle**, and let the rest go up to one place that logs it.

### EAFP

Python prefers "easier to ask forgiveness than permission":

```
try:
    value = config["port"]
except KeyError:
    value = 8000
```

Checking first can go wrong if something changes between the check and the use, for example with files. For a dict, `config.get("port", 8000)` is simpler.

### Your own exceptions

One base class per package lets callers catch all of them: `class ShopError(Exception)`, then `class OutOfStock(ShopError)`.

### Context managers

`with open(path) as f:` closes the file even if an error happens. You can write your own:

```
from contextlib import contextmanager

@contextmanager
def transaction(conn):
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
```

The class form has `__enter__` and `__exit__`. If `__exit__` returns a true value, the error is **suppressed**. `contextlib.suppress(FileNotFoundError)` does that on purpose.

### Several errors at once

`ExceptionGroup` holds several errors, for example from parallel tasks. `except*` handles them by type.
#py What runs, and when
from contextlib import contextmanager

def f(x):
    try:
        print("try")
        return 10 / x
    except ZeroDivisionError:
        print("except")
        return None
    else:
        print("else")
    finally:
        print("finally")

print("->", f(2))
print("->", f(0))

@contextmanager
def step(name):
    print("start", name)
    try:
        yield
        print("commit", name)
    except Exception as e:
        print("rollback", name, "because of", repr(e))
        raise
    finally:
        print("close", name)

try:
    with step("order"):
        raise ValueError("bad price")
except ValueError as e:
    try:
        raise RuntimeError("could not save") from e
    except RuntimeError as outer:
        print(repr(outer), "| cause:", repr(outer.__cause__))
#pit
`except: pass` :: Bugs disappear without a trace. At least log, and catch a narrow type.
`return` in `finally` :: It replaces the result and hides the error.
A huge `try` block :: You catch errors from lines you didn't think about.
`raise err` inside `except` :: Use a plain `raise`, or `raise New(…) from err`.
#iq
What do `else` and `finally` do in a try statement? :: `else` runs when no exception happened. `finally` always runs, even after a `return` or another error, so it's for cleanup.
What does `with` do? :: It calls `__enter__` at the start and `__exit__` at the end, also when there's an error. Files, locks and transactions are cleaned up reliably.
How do you write a context manager? :: As a class with `__enter__` and `__exit__`, or as a generator with `@contextmanager`, with a `try` and `finally` around `yield`.
Why is a bare `except` bad? :: It also catches Ctrl+C and system exit and hides programming errors. Catch specific exceptions, or `Exception` at the outermost level with logging.
What is EAFP? :: Try the operation and handle the failure instead of checking first. It avoids the gap between check and use and is usual in Python.
`raise` vs `raise X from err`? :: A plain `raise` passes on the same exception. `raise X from err` raises a new one that keeps the original as its cause.
#take
- Catch narrowly, and log what you don't handle.
- Keep `try` blocks short.
- `with` for everything that must be closed.
- Keep the cause with `from`.
- Never return from `finally`.
#check
try: return 1; finally: print("x"). What happens? || Only 1 is returned || *x is printed, then 1 is returned || x is never printed || An error :: finally runs before the function really leaves.
A __exit__ method returns True. The exception in the block… || is raised twice || is logged || *is suppressed || ends the program :: A true value means it was handled.
#cards
Runs only without an exception :: `else`
Ignore one kind of error on purpose :: `contextlib.suppress(...)`
Keep the original error :: `raise New() from err`

@@ py-typing | Type hints and Pydantic
#why
Modern Python teams use type hints everywhere, and FastAPI is built on them. You'll be asked what they do at runtime, which is almost nothing, and how to check real data.
#model
Type hints are **road signs**. They help drivers and the police, but they don't stop the car. Pydantic is the **barrier**: it checks everyone who comes in from outside.
#body
```
from collections.abc import Callable, Iterable
from typing import Literal, Protocol, TypedDict

type UserId = int

class Row(TypedDict):
    id: int
    name: str

class Sender(Protocol):
    def send(self, to: str, text: str) -> None: ...

def find(rows: Iterable[Row], user_id: UserId) -> Row | None:
    return next((row for row in rows if row["id"] == user_id), None)

def first[T](items: list[T], default: T) -> T:
    return items[0] if items else default

def notify(sender: Sender, level: Literal["info", "error"], text: str) -> None:
    sender.send("ops", f"{level}: {text}")
```

Python **ignores** these at runtime: `find("abc", None)` fails only when the code breaks. Checkers such as mypy or Pyright find the mistake before. Run one in CI with strict settings.

### Good habits

- `X | None` for something that may be missing. The checker then makes you handle it.
- Accept general types (`Iterable`, `Mapping`), return exact ones (`list`, `dict`).
- `object` for "anything, but check first". `Any` turns checking off.
- `Protocol` for "has these methods", without inheritance.

### Data from outside

```
from pydantic import BaseModel, EmailStr, Field, field_validator

class SignUp(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    age: int = Field(ge=18)

    @field_validator("name")
    @classmethod
    def tidy(cls, value: str) -> str:
        return value.strip()

SignUp.model_validate({"name": " Asha ", "email": "asha@example.com", "age": "31"})
# name='Asha' email='asha@example.com' age=31
```

Pydantic **converts** where it's safe, `"31"` to `31`, and reports all errors together. Use strict mode if you don't want conversion.

### Which tool?

| | Runtime check | Use for |
|---|---|---|
| `TypedDict` | No | Describing existing dicts |
| `dataclass` | No | Objects inside your program |
| `pydantic.BaseModel` | Yes | Requests, config, files: the edges |
#py Hints don't check anything
from dataclasses import dataclass, fields

def double(n: int) -> int:
    return n * 2

print(double("ab"))            # wrong type, no error
print(double.__annotations__)

@dataclass
class User:
    name: str
    age: int

u = User(name=42, age="old")   # a dataclass doesn't check either
print(u)

# A tiny version of what Pydantic does
def validate(cls, data):
    errors, clean = {}, {}
    for f in fields(cls):
        try:
            clean[f.name] = f.type(data[f.name])
        except KeyError:
            errors[f.name] = "missing"
        except (TypeError, ValueError):
            errors[f.name] = f"not a valid {f.type.__name__}"
    if errors:
        raise ValueError(errors)
    return cls(**clean)

print(validate(User, {"name": "Asha", "age": "31"}))
try:
    validate(User, {"age": "old"})
except ValueError as e:
    print("errors:", e)
#pit
Believing that hints are enforced :: They aren't. Check outside data with a library.
`Any` to silence the checker :: It spreads through the code. Use `object` or a Protocol.
`def f(x: int = None)` :: Write `int | None`.
Pydantic models for everything inside the program :: They cost time. Validate at the edge, and then use plain objects.
#iq
Do type hints affect runtime? :: No. Python stores them and doesn't check. Tools such as mypy check them before the program runs, and libraries such as Pydantic and FastAPI read them.
Dataclass vs Pydantic model? :: A dataclass only stores data. Pydantic checks and converts it. I use Pydantic for input and configuration, and dataclasses inside.
What is a Protocol? :: A description of the methods an object must have. Any class with them fits, without inheriting. It's duck typing that a checker can verify.
`Any` vs `object`? :: `Any` is compatible with everything and switches checking off. `object` accepts everything too, but you must narrow the type before using it.
How do you add types to an old codebase? :: Start at the edges and the most used modules, run the checker in CI with loose settings, and make it stricter module by module.
What are generics for? :: They connect input and output types. `def first[T](items: list[T]) -> T` tells the checker that a list of strings gives a string.
#take
- Hints are for tools and people, not for the runtime.
- Run a type checker in CI.
- Pydantic at the edges, dataclasses inside.
- Avoid `Any`.
- Handle `None` explicitly.
#check
def f(x: int): … is called with f("a"). Python… || raises TypeError || converts it || *runs it as usual || warns :: Hints aren't enforced.
Where does Pydantic fit best? || In a tight loop || *Where request data enters || Between two internal functions || For constants :: Validate at the boundary.
#cards
Optional value :: `str | None`
Type checkers :: mypy, Pyright
Create a Pydantic model from a dict :: `Model.model_validate(data)`

@@ py-memory | How Python runs: bytecode, memory and speed
#why
"How does Python manage memory?" and "why is Python slow, and what do you do about it?" are standard senior questions. You need reference counting, the cycle collector, and a sensible way to make code faster.
#model
Every object has a **counter on its collar** showing how many names hold on to it. At zero it's removed immediately. Two dogs holding each other's leads never reach zero, so a warden comes round now and then: the garbage collector.
#body
### From file to result

1. Python compiles the source to **bytecode**, stored in `__pycache__`.
2. The interpreter runs the bytecode.
3. Since 3.11 it **specialises** instructions that often see the same types. An optional JIT compiler goes further and is still experimental.

"Interpreted or compiled?" Both: compiled to bytecode, then interpreted. CPython is the standard implementation, and PyPy is an alternative with a strong JIT.

### Memory

- **Reference counting** frees an object as soon as nothing points to it.
- The **cyclic garbage collector** finds groups of objects that point only to each other.
- `del x` removes a **name**, not the object.
- `weakref` lets you refer to something without keeping it alive, for example in caches.

### Where leaks come from

Global lists and dicts that only grow, `lru_cache` without a limit or on methods, closures, and objects kept by a long-lived list of callbacks. Find them with `tracemalloc`: take two snapshots and compare.

### Saving memory

`__slots__`, or `@dataclass(slots=True)`, removes the dict of each instance, which helps with millions of objects. Generators avoid large lists. NumPy arrays store numbers without an object for each.

### Making code faster

1. **Measure:** `cProfile` for functions, `timeit` for small snippets, a sampling profiler such as py-spy for a running program.
2. **Better algorithm or data structure:** a set instead of a list is often 100 times faster.
3. **Let C do the work:** built-ins, `"".join(parts)`, NumPy, Polars.
4. **Cache** repeated results.
5. **Parallel:** processes for calculations, async or threads for waiting.
6. A C or Rust extension for what's left.

Adding strings in a loop may copy everything each time. Collect the parts and join them.
#py Counting references
import gc, sys, weakref

class Node:
    def __init__(self, name): self.name = name; self.other = None
    def __del__(self): print("  freed", self.name)

a = Node("a")
print("references:", sys.getrefcount(a) - 1)   # the call itself adds one
b = a
print("references:", sys.getrefcount(a) - 1)
del b
print("del a"); del a                            # counter reaches 0

gc.disable()
x, y = Node("x"), Node("y")
x.other, y.other = y, x                          # a cycle
watch = weakref.ref(x)
del x, y
print("names are gone, still alive:", watch() is not None)
print("collector runs"); gc.collect()
print("still alive:", watch() is not None)
gc.enable()
#pit
Calling `gc.collect()` regularly :: It hides the cause and costs time.
Depending on `__del__` for cleanup :: You don't know when it runs. Use `with`.
Optimising without a profile :: The slow part is rarely where you expect.
Building long strings with `+=` in a loop :: Use `"".join()`.
#iq
How does Python manage memory? :: Mainly by reference counting: an object is freed when its count reaches zero. A cyclic garbage collector handles objects that refer to each other.
Is Python compiled or interpreted? :: Both. Source is compiled to bytecode, which the virtual machine runs. Recent versions also specialise bytecode and have an experimental JIT.
How can a Python program leak memory? :: By keeping references it doesn't need: growing global dicts, unlimited caches, callbacks. I compare `tracemalloc` snapshots to find where the memory was allocated.
What does `__slots__` do? :: It replaces the per-instance dict with fixed fields. It saves memory and is slightly faster, but you can't add new attributes.
How would you speed up a slow Python script? :: Profile it, fix the algorithm or data structure, use built-ins or NumPy for loops over numbers, cache results, and then think about several processes.
What does `del` do? :: It removes a name or an item and lowers the object's reference count. The object is freed only if nothing else refers to it.
#take
- Reference counting plus a cycle collector.
- `del` removes names.
- Leaks are references you forgot.
- Profile before you optimise.
- The right data structure beats small tricks.
#check
Two objects refer only to each other. Who frees them? || Reference counting || *The cyclic garbage collector || del || Nobody :: Their counters never reach zero.
A script checks membership in a list 100,000 times. First improvement? || Threads || PyPy || *Use a set || __slots__ :: O(1) instead of O(n).
#cards
Find where memory is allocated :: `tracemalloc`
Profile functions :: `cProfile`
Refer to an object without keeping it alive :: `weakref.ref(obj)`

@@ py-gil | The GIL, threads and processes | viz=pygil
#why
The GIL is the most famous Python interview topic, and since it became optional, many old answers are out of date. The practical part is choosing between threads, processes and async.
#model
The GIL is a **single microphone** in a meeting. Many people are in the room, but only the one holding it may speak Python. If someone has to wait for a phone call (I/O), they pass the microphone on.
#body
The **global interpreter lock** allows only one thread at a time to run Python code in a process. It keeps reference counting simple and fast.

- **Calculations:** threads don't make them faster.
- **Waiting:** a thread releases the GIL while it waits for the network, a file or a database. So threads do help there.
- NumPy and other C code can release it during their calculations.

### What to choose

| Work | Use | Why |
|---|---|---|
| Thousands of connections | `asyncio` | One thread, very little memory each |
| Some blocking calls in old libraries | Threads | No rewrite needed |
| Calculations | Processes | Each has its own GIL |

```
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

def fetch(url): ...       # waits
def resize(path): ...     # calculates

if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=20) as pool:
        pages = list(pool.map(fetch, urls))

    with ProcessPoolExecutor() as pool:
        images = list(pool.map(resize, paths))
```

Processes don't share memory. Arguments and results are **pickled** and copied, so send small messages. The `__main__` check is needed because new processes import the file again.

### You still need locks

The GIL protects Python's own structures, **not your logic**. `counter += 1` is several steps, and another thread can come in between. Use a `threading.Lock`, or pass data through a `queue.Queue`.

### Python without the GIL

Since 3.13 there's a separate **free-threaded** build in which threads run Python in parallel. Since 3.14 it's officially supported, but it's still not the default. Single-threaded code is a little slower there, and C extensions must support it.

Python 3.14 also added `InterpreterPoolExecutor`: several interpreters in one process, each with its own GIL.
#pit
Threads for calculations :: With the GIL it's no faster, and often slower.
"The GIL makes my code thread-safe" :: Only single operations inside Python. Your read-change-write needs a lock.
Large data sent to processes :: Pickling can take longer than the work. Send a file name or use shared memory.
Two locks taken in different orders :: A deadlock. Always use the same order.
#iq
What is the GIL? :: A lock in CPython that lets only one thread run Python bytecode at a time. It protects reference counts. It's released during I/O and by some C extensions.
Does the GIL make threads useless? :: No. For I/O, threads wait at the same time and the total gets much shorter. For CPU work they don't help, so I use processes.
Threads vs processes vs asyncio? :: Threads for a moderate number of blocking calls, processes for calculations, asyncio for very many connections with async libraries.
Is Python removing the GIL? :: There's an official free-threaded build, supported since 3.14, but the normal build still has the GIL. Libraries are adding support, so I'd check mine before using it.
Is `x += 1` thread-safe? :: No. It reads, adds and writes in separate steps. Two threads can read the same value and lose an update. Use a lock.
What is a deadlock, and how do you avoid it? :: Two threads each hold a lock the other needs. Take locks in a fixed order, hold them briefly, use timeouts, or share data through queues.
#take
- One thread runs Python at a time in the normal build.
- Threads help with waiting, processes with calculating.
- The GIL doesn't replace locks.
- Processes copy data.
- A build without the GIL exists and is optional.
#check
Four threads each calculate primes in normal CPython. Compared with one thread it's… || four times faster || *about as fast or slower || twice as fast || impossible :: They take turns holding the GIL.
You download 200 pages with the blocking requests library. The simplest speed-up? || Processes || *A thread pool || __slots__ || A faster CPU :: Threads release the GIL while waiting.
#cards
Pool for CPU-heavy work :: `ProcessPoolExecutor`
Safe way to pass data between threads :: `queue.Queue`
Official build without a GIL :: The free-threaded build

@@ py-async | asyncio | viz=pyasync
#why
FastAPI made async Python normal, so you'll be asked how it works and what happens when somebody calls a blocking function inside it. That second part is the most common production bug.
#model
One **juggler with many balls**. While a ball is in the air (waiting), he throws the next. If he stops to tie his shoe, a blocking call, every ball falls.
#body
```
import asyncio

async def fetch(name: str, seconds: float) -> str:
    await asyncio.sleep(seconds)
    return name

async def main() -> None:
    async with asyncio.TaskGroup() as group:
        a = group.create_task(fetch("user", 0.2))
        b = group.create_task(fetch("orders", 0.3))
    print(a.result(), b.result())        # after 0.3 s, not 0.5

asyncio.run(main())
```

- Calling `fetch(...)` only creates a **coroutine**. It runs when awaited or made into a task.
- `await` gives control back to the event loop until the result is there.
- Between two `await`s, no other task runs. So many race conditions don't exist, but some do: the state can change **during** an `await`.

### One after another or together

`await a(); await b()` runs one after the other. A `TaskGroup` (3.11) or `asyncio.gather` runs them together.

| | `TaskGroup` | `gather` |
|---|---|---|
| One fails | The others are cancelled | The others go on |
| Errors | An `ExceptionGroup` | The first one, or all with `return_exceptions=True` |

### The blocking trap

`time.sleep`, `requests.get`, a normal database driver or a long calculation **stops the whole server**. Use an async library (`httpx`, `asyncpg`), or move the call to a thread:

```
result = await asyncio.to_thread(slow_function, argument)
```

### Limits and timeouts

```
limit = asyncio.Semaphore(10)

async def polite(url):
    async with limit, asyncio.timeout(5):
        return await download(url)
```

### Keep a reference to your tasks

The loop holds only a weak reference. A task you created and didn't store can disappear halfway. Use a `TaskGroup`, or keep the tasks in a set.

### Cancelling

`task.cancel()` raises `CancelledError` at the next `await`. Clean up in `finally`, and don't swallow it.
#py Together, not one by one
import asyncio, time

async def fetch(name, seconds):
    await asyncio.sleep(seconds)
    return name

async def blocking(name, seconds):
    time.sleep(seconds)              # the classic mistake
    return name

async def timed(label, make):
    start = time.perf_counter()
    await make()
    print(f"{label:22} {time.perf_counter() - start:.2f} s")

async def one_by_one():
    await fetch("a", 0.2); await fetch("b", 0.2); await fetch("c", 0.2)

async def together(job):
    async with asyncio.TaskGroup() as group:
        for name in "abc":
            group.create_task(job(name, 0.2))

async def main():
    await timed("one by one", one_by_one)
    await timed("together", lambda: together(fetch))
    await timed("together but blocking", lambda: together(blocking))

await main()     # in a normal file: asyncio.run(main())
#pit
A blocking call in an async function :: All users wait. Use an async library or `to_thread`.
Forgetting `await` :: You get "coroutine was never awaited", and nothing runs.
`create_task` without storing the result :: The task may be collected before it finishes.
Async for calculations :: It doesn't make them parallel. Use processes.
#iq
How does asyncio work? :: One thread runs an event loop. Coroutines give up control at `await`, and the loop continues whichever is ready. It's cooperative, so a coroutine that never awaits blocks all others.
Coroutine vs task? :: A coroutine is what an async function returns and doesn't run by itself. A task schedules it on the loop, so it runs alongside others.
What happens if you call `requests.get` in an async endpoint? :: The event loop stops until the answer is there, and no other request is served. Use `httpx.AsyncClient`, or run it in a thread.
`gather` vs `TaskGroup`? :: With a TaskGroup, one failure cancels the rest, and you can't leave the block with tasks still running. `gather` leaves the others running unless you handle it. I prefer TaskGroup.
How do you limit concurrent requests? :: With a `Semaphore`, or with a queue and a fixed number of workers.
Async vs threads? :: Async handles many more waiting operations with less memory and switches only at `await`, but needs async libraries. Threads work with any blocking code.
#take
- Nothing runs until it's awaited or scheduled.
- `TaskGroup` runs things together safely.
- Never block the event loop.
- Limit with a semaphore, and set timeouts.
- Keep references to tasks.
#check
An async endpoint calls time.sleep(2). Ten users call it together. The last one waits about… || 2 s || *20 s || 0 s || It fails :: The calls run one after another.
result = fetch() without await. result is… || The data || None || *A coroutine object || A task :: It hasn't started.
#cards
Run a blocking function from async code :: `await asyncio.to_thread(fn)`
Limit parallel work :: `asyncio.Semaphore(n)`
Start an async program :: `asyncio.run(main())`

@@ py-web | FastAPI, Django and Flask
#why
"Which framework would you choose?" needs reasons, not taste. After that, questions go into how a request travels through your framework and what WSGI and ASGI mean.
#model
Django is a **furnished flat**: move in today, and the sofa is already chosen. Flask is an **empty flat** with good walls. FastAPI is a **new flat with smart meters**: everything that comes in is measured and recorded.
#body
| | Django | FastAPI | Flask |
|---|---|---|---|
| Comes with | ORM, admin, auth, forms, migrations | Validation, docs, dependency injection | Routing and templates |
| Style | Conventions | Type hints | Your decision |
| Async | Yes, partly in the ORM | Yes, from the start | Limited |
| Good for | Complete products, back offices | APIs, ML services | Small services |

### FastAPI

```
from typing import Annotated
from fastapi import Depends, FastAPI, HTTPException, status
from pydantic import BaseModel, Field

app = FastAPI()
DB: dict[int, dict] = {}

class ItemIn(BaseModel):
    name: str = Field(min_length=1)
    price: int = Field(gt=0)

class ItemOut(ItemIn):
    id: int

def get_db() -> dict[int, dict]:
    return DB

Db = Annotated[dict[int, dict], Depends(get_db)]

@app.post("/items", status_code=status.HTTP_201_CREATED)
def create(item: ItemIn, db: Db) -> ItemOut:
    new = {"id": len(db) + 1, **item.model_dump()}
    db[new["id"]] = new
    return ItemOut(**new)

@app.get("/items/{item_id}")
def read(item_id: int, db: Db) -> ItemOut:
    if item_id not in db:
        raise HTTPException(404, "Item not found")
    return ItemOut(**db[item_id])
```

The hints do three jobs: they check the input (422 if it's wrong), filter the output, and create the OpenAPI documentation at `/docs`.

### def or async def in FastAPI

- `async def` runs **on the event loop**. Only use it if everything inside is async.
- `def` runs in a **thread pool**, so blocking code is fine there.

A blocking call inside `async def` is the worst combination.

### How a Django request travels

URL patterns, middleware, view, model and ORM, template or serializer, and back through the middleware. Django REST Framework adds serializers, view sets and permissions.

### WSGI and ASGI

**WSGI** is the older standard: one request, one worker until it's done. **ASGI** supports async, WebSockets and long connections. Gunicorn runs WSGI apps and Uvicorn ASGI apps, usually behind a proxy such as Nginx.
#pit
`async def` with a blocking database driver :: The whole worker stops. Use `def`, or an async driver.
Running the development server in production :: It isn't made for load or attacks. Use Uvicorn or Gunicorn with several workers.
`DEBUG = True` in production Django :: It shows code and settings to everyone.
Returning the database object directly :: Private fields get out. Declare the output model.
#iq
Django vs FastAPI vs Flask? :: Django for a complete product with admin, auth and ORM. FastAPI for APIs with typed validation and async. Flask for small services or when you want to choose everything yourself.
What does dependency injection do in FastAPI? :: `Depends` runs a function for each request and passes in its result: a database session, the current user, settings. With `yield` it also cleans up, and tests can replace it.
`def` vs `async def` in FastAPI? :: `def` functions run in a thread pool, so blocking calls are OK. `async def` runs on the event loop and must never block.
WSGI vs ASGI? :: WSGI is synchronous, with one request per worker at a time. ASGI is asynchronous and supports WebSockets and many waiting requests per worker.
What is Django middleware? :: Code that runs around each request, in order on the way in and in reverse on the way out: sessions, authentication, CSRF, security headers.
How does Django protect against CSRF? :: Forms carry a secret token that must match the one in the cookie or session. Another site can't read it. APIs with bearer tokens don't need it, because browsers don't send those by themselves.
#take
- Django for products, FastAPI for APIs, Flask for small services.
- Type hints give validation and docs in FastAPI.
- Blocking code belongs in `def`.
- ASGI for async and WebSockets.
- Never run the development server in production.
#check
A FastAPI endpoint uses the blocking psycopg2 driver. Declare it as… || async def || *def || Either || A generator :: It then runs in a thread and doesn't block the loop.
A POST body misses a required field in FastAPI. The client gets… || 400 || 500 || *422 || 404 :: The validation error lists the fields.
#cards
Async server interface :: ASGI
Inject a database session in FastAPI :: `Depends(get_db)`
Where FastAPI shows its docs :: `/docs`

@@ py-db | Databases with SQLAlchemy and the Django ORM
#why
ORM questions are really SQL questions: N+1 queries, transactions, and what happens when two people buy the last ticket. Knowing both the Python side and the SQL behind it is what's wanted.
#model
An ORM is an **interpreter between two languages**. It's very convenient, until you notice that it makes a separate phone call for every sentence. Listen in on the conversation now and then.
#body
### SQLAlchemy

```
from sqlalchemy import ForeignKey, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, selectinload

class Base(DeclarativeBase): ...

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    orders: Mapped[list["Order"]] = relationship(back_populates="user")

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(primary_key=True)
    total: Mapped[int]
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    user: Mapped[User] = relationship(back_populates="orders")

def totals(session: Session) -> dict[str, int]:
    users = session.scalars(select(User).options(selectinload(User.orders)))
    return {u.name: sum(o.total for o in u.orders) for u in users}
```

Without `selectinload`, reading `u.orders` sends **one query per user**: the N+1 problem. `selectinload` loads all orders with one second query, and `joinedload` uses a join.

### The same in Django

```
Author.objects.prefetch_related("books")        # many: a second query
Book.objects.select_related("author")           # one: a join
Book.objects.filter(price__lt=500).only("title")
Book.objects.aggregate(Avg("price"))
Product.objects.filter(id=1, stock__gt=0).update(stock=F("stock") - 1)
```

**QuerySets are lazy.** Filters only build the query. It runs when you loop, call `list()`, or use `len()`, `bool()` or an index. `.exists()` and `.count()` are cheaper than loading everything.

### The last ticket

Two requests read `stock = 1`, and both write `0`: one ticket sold twice. Ways to fix it:

- **One atomic update:** `UPDATE … SET stock = stock - 1 WHERE id = 1 AND stock > 0`, and check how many rows changed. In Django, use `F()`.
- **Lock the row:** `select_for_update()` inside a transaction.
- **A version column** for longer editing.

### Sessions and transactions

One session per request. Commit at the end, roll back on errors. Don't share a session between threads or tasks. In Django, use `with transaction.atomic():`, and send emails with `transaction.on_commit(...)`, so nobody gets a message about an order that was rolled back.

### Migrations

Alembic for SQLAlchemy, `makemigrations` and `migrate` for Django. Read the generated file before running it, and test it on a copy with real amounts of data. Adding an index can lock a large PostgreSQL table, so create it concurrently.
#py N+1, visible
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
  CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
  CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INT, total INT);
  INSERT INTO users VALUES (1,'Asha'),(2,'Ravi'),(3,'Meera');
  INSERT INTO orders (user_id,total) VALUES (1,100),(1,50),(2,70);
""")
count = 0
def trace(sql):
    global count
    count += 1
db.set_trace_callback(trace)

result = {}
for uid, name in db.execute("SELECT id, name FROM users").fetchall():
    result[name] = db.execute("SELECT COALESCE(SUM(total),0) FROM orders WHERE user_id = ?", (uid,)).fetchone()[0]
print("loop:", result, "|", count, "queries")

count = 0
rows = db.execute("""SELECT u.name, COALESCE(SUM(o.total), 0) FROM users u
                     LEFT JOIN orders o ON o.user_id = u.id GROUP BY u.id""").fetchall()
print("join:", dict(rows), "|", count, "query")

# Why parameters matter
evil = "x' OR '1'='1"
print("joined text:", len(db.execute(f"SELECT * FROM users WHERE name = '{evil}'").fetchall()), "rows")
print("parameter:  ", len(db.execute("SELECT * FROM users WHERE name = ?", (evil,)).fetchall()), "rows")
#pit
Reading a relation inside a loop :: One query each time. Load it in advance.
`if queryset:` only to check for rows :: It loads all of them. Use `.exists()`.
f-strings in raw SQL :: SQL injection. Use parameters.
Read, change, `save()` on counters :: Parallel requests overwrite each other. Use `F()` or a lock.
#iq
`select_related` vs `prefetch_related`? :: `select_related` uses a join for foreign keys and one-to-one. `prefetch_related` runs a second query and connects the results in Python, for many-to-many and reverse relations.
What is the N+1 problem in an ORM? :: One query for a list and one more per row when a lazy relation is read. I load relations in advance and check the number of queries in tests or with a debug toolbar.
When is a QuerySet evaluated? :: When the data is needed: looping, `list`, `len`, `bool`, an index or printing. Until then you can keep adding filters. After a full evaluation the results are cached in that QuerySet.
How do you prevent overselling? :: With an atomic update that checks the stock and looks at the affected rows, or with `select_for_update` in a transaction. A database constraint, stock >= 0, is the last safety net.
ORM or raw SQL? :: The ORM for most things: safety, migrations, readable code. SQL for reports, window functions or a query the ORM makes badly, always with parameters.
How do you change a large table without downtime? :: In small steps that work with old and new code: add a nullable column, fill it in batches, switch the code, then add the constraint. Build indexes concurrently.
#take
- Load relations in advance.
- QuerySets are lazy.
- Make counter changes atomic.
- One session per request.
- Read migrations before running them.
#check
Book.objects.filter(price__lt=500) on its own line runs… || one query || two queries || *no query || a transaction :: It only builds the query.
A view prints book.author.name for 100 books with 101 queries. Fix… || .count() || *select_related("author") || .only("title") || More indexes :: The join loads the authors together.
#cards
Django: update a value in the database :: `F("stock") - 1`
Lock rows in Django :: `select_for_update()` in `atomic()`
Eager loading in SQLAlchemy :: `selectinload` or `joinedload`

@@ py-testing | Testing with pytest
#why
pytest is the standard, and its fixtures look like magic until you can explain them. "Where do you patch?" is the question that catches most people.
#model
A fixture is a **prepared table in a cooking show**. You say what you need, it's there when you start, and someone clears up afterwards.
#body
```
import pytest

def price(total: int, code: str | None = None) -> int:
    if total < 0:
        raise ValueError("total must not be negative")
    return round(total * 0.9) if code == "SAVE10" else total

@pytest.mark.parametrize(
    ("total", "code", "expected"),
    [(100, None, 100), (100, "SAVE10", 90), (100, "WRONG", 100), (0, "SAVE10", 0)],
)
def test_price(total, code, expected):
    assert price(total, code) == expected

def test_negative_total():
    with pytest.raises(ValueError, match="negative"):
        price(-1)
```

A plain `assert` is enough. pytest shows both values when it fails.

### Fixtures

```
@pytest.fixture
def client():
    app.dependency_overrides[get_db] = lambda: {}
    with TestClient(app) as c:
        yield c                      # the test runs here
    app.dependency_overrides.clear()

def test_unknown_item(client):
    assert client.get("/items/99").status_code == 404
```

A test asks for a fixture by **naming it as a parameter**. Code after `yield` cleans up. `scope="session"` creates it once for all tests, which suits a database container. Shared fixtures live in `conftest.py`. Built-in ones include `tmp_path`, `monkeypatch`, `capsys` and `caplog`.

### Mocking: patch where it's used

```
# shop/orders.py
from shop.mail import send

# in the test
with patch("shop.orders.send") as fake:      # not "shop.mail.send"
    place_order()
fake.assert_called_once()
```

`from … import` creates a new name in `shop.orders`. Patching the original module doesn't change that name.

Use `autospec=True`, so the mock has the same parameters as the real function and a wrong call fails.

### What to test

Rules with many cases as unit tests, routes and queries against a real database, and only outside services faked. Coverage shows what's **not** tested. It doesn't prove that the rest is tested well.

### Good tools

`pytest -x --lf` runs the failed tests first and stops at the next failure. `pytest-xdist` runs in parallel. `hypothesis` invents inputs to break your rules. `time-machine` sets the clock.
#py A tiny pytest
import inspect

fixtures, tests = {}, []

def fixture(f): fixtures[f.__name__] = f; return f
def test(f): tests.append(f); return f

@fixture
def cart():
    print("   set up")
    yield ["pen"]
    print("   clean up")

@test
def has_one_item(cart):
    assert len(cart) == 1

@test
def total_is_wrong(cart):
    assert sum([20, 5]) == 30, "25 is not 30"

for t in tests:
    print(t.__name__)
    used = {n: fixtures[n]() for n in inspect.signature(t).parameters}   # find by name
    try:
        t(**{n: next(g) for n, g in used.items()})
        print("   passed")
    except AssertionError as e:
        print("   FAILED:", e)
    finally:
        for g in used.values():
            next(g, None)                                                # run the code after yield
#pit
Patching where something is defined :: Patch the name in the module that uses it.
Fixtures that change shared data :: Tests depend on their order. Create fresh data.
Mocks without a spec :: A typing error such as `assert_called_onec` or a wrong parameter passes unnoticed.
Testing private functions :: Every refactoring breaks the tests. Test the public behaviour.
#iq
What is a pytest fixture? :: A function that prepares something a test needs and cleans up afterwards. Tests ask for it by parameter name. Its scope decides how often it's created.
Where should you patch? :: Where the name is looked up, not where it's defined. If `orders.py` has `from mail import send`, patch `orders.send`.
`Mock` vs `MagicMock` vs `patch`? :: `Mock` is an object that accepts any call. `MagicMock` also supports special methods such as `__len__` or `with`. `patch` replaces a name with one of them for a limited time.
How do you test async code? :: With `pytest-asyncio` or the AnyIO plugin, so tests can be `async def`. `AsyncMock` replaces async functions.
How do you test a FastAPI app? :: With `TestClient` or httpx, replacing dependencies through `dependency_overrides`, and a test database that's rolled back after each test.
What does `parametrize` do? :: It runs one test with several inputs and reports each separately, so a table of cases replaces copied tests.
#take
- Plain `assert` and small tests.
- Fixtures prepare and clean up with `yield`.
- Patch where the name is used.
- Use specs for mocks.
- Coverage finds gaps, not quality.
#check
shop/orders.py has from shop.mail import send. Patch… || shop.mail.send || *shop.orders.send || smtplib || orders :: That's the name the code uses.
A database container should start once for all tests. Fixture scope… || function || class || module || *session :: It lives for the whole run.
#cards
File for shared fixtures :: `conftest.py`
Check that an error is raised :: `with pytest.raises(ValueError):`
Re-run only failed tests :: `pytest --lf`

@@ py-prod | Packaging, Celery and production
#why
"It works on my machine" is a packaging problem, and many Python teams have had it. You should know virtual environments, lockfiles, background jobs, and how to run an app with several workers.
#model
A virtual environment is a **lunch box for each project**. Without one, everybody cooks in the same pot, and one person's chilli ruins everyone's soup.
#body
### Project setup

`pyproject.toml` describes the project and its dependencies. **uv** is now the common tool: it manages Python versions, environments and lockfiles.

```
uv init shop
uv add fastapi sqlalchemy
uv add --dev pytest ruff
uv run pytest
uv sync --locked          # CI: exactly what the lockfile says
```

`venv` with `pip` does the same by hand, and Poetry is another popular choice. `ruff` checks and formats the code, and mypy or Pyright checks the types.

### Running it

One worker process uses one core. Start several:

```
uvicorn shop.main:app --host 0.0.0.0 --port 8000 --workers 4
```

In Kubernetes, teams often run one worker per container and more containers. Nothing may live only in memory, because each worker has its own.

### A small image

```
FROM python:3.14-slim
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project
COPY . .
RUN useradd app
USER app
CMD ["/app/.venv/bin/uvicorn", "shop.main:app", "--host", "0.0.0.0"]
```

Dependencies are copied **before** the code, so Docker can reuse that layer when only the code changes.

### Background work with Celery

```
@celery.task(bind=True, autoretry_for=(ConnectionError,), retry_backoff=True, max_retries=5, acks_late=True)
def send_invoice(self, order_id: int):
    order = load(order_id)
    if order.invoice_sent:       # safe to run twice
        return
    ...
```

- A **broker** (Redis or RabbitMQ) holds the messages, and **workers** process them. Celery Beat starts scheduled jobs.
- Pass **ids, not objects**. The data may have changed by the time the job runs.
- Jobs can run twice, so make them idempotent.

FastAPI's `BackgroundTasks` run in the same process and are lost when it restarts. They're fine for small things.

### Configuration and logs

Read settings from the environment with `pydantic-settings` and fail at startup if one is missing. Use the `logging` module with JSON output, not `print`. `logger.exception("…")` inside `except` adds the traceback. Never log passwords or tokens.

### Newer Python

3.14 evaluates annotations lazily and officially supports the free-threaded build. 3.15, from October 2026, adds explicit **lazy imports**, a built-in `frozendict`, and UTF-8 as the default encoding. Libraries need some time, so many teams wait a few months.
#pit
`pip install` into the system Python :: Projects break each other, and perhaps the operating system's tools.
Dependencies without a lockfile :: Every deploy may install something different.
ORM objects as Celery arguments :: They go stale or can't be serialised. Send the id.
Queuing a job before the transaction is committed :: The worker can't find the row yet. Use an after-commit hook.
#iq
Why use virtual environments? :: Each project gets its own packages and versions, so they can't conflict with each other or with the system.
What is `pyproject.toml`? :: The standard file for a project's metadata, dependencies and tool settings. Exact versions are in a separate lockfile.
How does Celery work? :: The app puts a message with the task name and arguments into a broker. Worker processes take messages, run the function and optionally store the result. Failed tasks can be retried with growing delays.
How many workers should a web app have? :: For sync workers a common start is two per core plus one, and for async about one per core. Then measure, because memory and database connections set the limit.
How do you handle secrets and settings? :: From environment variables or a secret manager, checked at startup with typed settings. Never in the repository.
How do you deploy a Python API? :: A container image built from a lockfile, several workers or replicas, health checks, migrations as a separate step before the rollout, logs and metrics collected centrally.
#take
- One environment per project, with a lockfile.
- Copy dependencies before code in Docker.
- Several workers means no state in memory.
- Pass ids to jobs, and make them repeatable.
- Check settings at startup.
#check
A Celery job for a new order sometimes says "order not found". The likely cause? || Redis is full || *It was queued before the commit || Too many workers || A missing index :: Queue it after the transaction commits.
In a Dockerfile, why copy the lockfile before the code? || Security || *Docker can reuse the dependency layer || Python needs it || To save RAM :: Code changes don't invalidate it.
#cards
Install exactly the lockfile with uv :: `uv sync --locked`
Scheduled jobs in Celery :: Celery Beat
Log an error with its traceback :: `logger.exception("…")`

@@ py-output | Predict the output: Python
#why
Written tests for Python roles are full of these. Nearly all of them are about names and objects, late binding, or code that runs once when you expect it to run every time.
#model
For each line ask two questions: **which object is this, and when does this line run?** Those two answer almost every puzzle.
#body
Say your answer aloud before you open each one.

### 1. The default list

```
def f(x, seen=[]):
    seen.append(x)
    return seen

print(f(1), f(2), f(3, []))
```

?> **Prints:** `[1, 2] [1, 2] [3]`. The first two calls return the **same list**, and it's printed after both have changed it.

### 2. Late binding

```
print([f() for f in [lambda: i * 2 for i in range(3)]])
```

?> **Prints:** `[4, 4, 4]`. Each lambda reads `i` when it's called, and by then it's 2.

### 3. One list, many rows

```
a = [[]] * 3
a[0].append(1)
print(a)
```

?> **Prints:** `[[1], [1], [1]]`. All three items are the same inner list.

### 4. += on a list

```
a = [1]
b = a
b += [2]
print(a, b)
b = b + [3]
print(a, b)
```

?> **Prints:** `[1, 2] [1, 2]`, then `[1, 2] [1, 2, 3]`. `+=` changes the list in place. `b + [3]` creates a new one.

### 5. Removing while looping

```
nums = [1, 2, 2, 3]
for n in nums:
    if n == 2:
        nums.remove(n)
print(nums)
```

?> **Prints:** `[1, 2, 3]`. After the removal everything moves one place to the left, and the second 2 is skipped.

### 6. finally wins

```
def f():
    try:
        return "try"
    finally:
        return "finally"

print(f())
```

?> **Prints:** `finally`. A `return` in `finally` replaces the first one. Python 3.14 and later also give a warning about it.

### 7. Class or instance

```
class A:
    n = 0

x, y = A(), A()
x.n += 1
print(x.n, y.n, A.n)
```

?> **Prints:** `1 0 0`. Reading finds the class attribute, and the assignment creates a new one on the instance `x`.

### 8. True is a number

```
print({1: "a", True: "b", 1.0: "c"})
print(True + True, isinstance(True, int))
```

?> **Prints:** `{1: 'c'}`, then `2 True`. The three keys are equal and have the same hash. The first key stays, and the last value wins.

### 9. Empty all

```
print(all([]), any([]), bool("False"), [] == False)
```

?> **Prints:** `True False True False`. `all` finds nothing that's false. A text that isn't empty is true. An empty list is falsy, but it isn't equal to `False`.
#py Check them, then change them
def f(x, seen=[]):
    seen.append(x)
    return seen
print("1:", f(1), f(2), f(3, []))

print("2:", [g() for g in [lambda: i * 2 for i in range(3)]])

a = [1]; b = a
b += [2]
b = b + [3]
print("4:", a, b)

nums = [1, 2, 2, 3]
for n in nums:
    if n == 2:
        nums.remove(n)
print("5:", nums)

class A:
    n = 0
x, y = A(), A()
x.n += 1
print("7:", x.n, y.n, A.n)

print("8:", {1: "a", True: "b", 1.0: "c"})
print("9:", all([]), any([]), bool("False"), [] == False)
#pit
Thinking that `+=` always makes a new object :: For lists it changes the existing one. For strings and numbers it creates a new one.
Assuming that a loop variable is private to the loop :: It still exists afterwards.
Forgetting that `print` runs after all its arguments were evaluated :: That's why puzzle 1 shows the same list twice.
Answering "an error" when unsure :: Follow which object each name points to.
#iq
Why does a default list keep its values? :: It's created once, when the function is defined, and stored with the function. Every call without that argument uses the same list.
`a += b` vs `a = a + b` for lists? :: `+=` calls `__iadd__` and extends the same list, so other names see it. `a + b` creates a new list and points the name to it.
Why does `True` overwrite the key `1` in a dict? :: `bool` is a subclass of `int`. `True == 1`, and both have the same hash, so they're the same key.
Why shouldn't you remove items while looping over a list? :: The loop uses an index. After a removal the next item takes the current place and is skipped. Build a new list with a comprehension.
Why is `all([])` true? :: `all` looks for an item that's false and finds none. `any` looks for a true one and finds none, so it's false.
What happens with `x.n += 1` when `n` is a class attribute? :: It reads the class value, adds one and stores the result on the instance. The class and other instances don't change.
#take
- Ask which object a name points to.
- Defaults and class bodies run once.
- Closures read variables late.
- `+=` changes lists in place.
- `True` equals 1.
#check
a = (1, 2); b = a; b += (3,); print(a) shows… || (1, 2, 3) || *(1, 2) || An error || (3,) :: A tuple can't change, so b becomes a new one.
print([x for x in range(3)], end="!") followed by print("a") gives… || [0, 1, 2] and a on two lines || *[0, 1, 2]!a || An error || 0 1 2!a :: end replaces the line break.
#cards
bool is a subclass of… :: `int`
Result of all([]) :: `True`
Modifies a list in place :: `+=`, `append`, `sort`

@@ py-machine | Coding round: problems and patterns
#why
Python is the favourite language for coding rounds because it's short. Interviewers then look at whether you use the language well, explain your complexity, and test your own code.
#model
Treat the problem like a **recipe you explain to a friend**: say what goes in, what comes out, the simple way, the better way, and then taste it.
#body
### A routine for 30 minutes

1. Repeat the task, and ask about size, empty input and duplicates.
2. Write down one example with its result.
3. Say the simple solution and its complexity.
4. Improve it: which work is repeated? Can a dict, a heap or two pointers avoid it?
5. Write, then walk through your example and one edge case.

### Pattern: remember what you've seen

```
def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return seen[target - n], i
        seen[n] = i
    return None
```

O(n) instead of O(n²), because a dict answers "have I seen it?" at once.

### Pattern: group by a key

```
from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for word in words:
        groups["".join(sorted(word))].append(word)
    return list(groups.values())
```

### Pattern: sliding window

```
def longest_unique(text):
    start = best = 0
    last = {}
    for i, ch in enumerate(text):
        if ch in last and last[ch] >= start:
            start = last[ch] + 1
        last[ch] = i
        best = max(best, i - start + 1)
    return best
```

### Pattern: a heap for the top k

```
import heapq
from collections import Counter

def top_k(items, k):
    return [item for item, _ in heapq.nlargest(k, Counter(items).items(), key=lambda p: p[1])]
```

A heap of size k needs O(n log k), which is better than sorting everything when k is small.

### A backend task: a log report

"Read a web server log. Give the five slowest routes by average time." Use a generator to read the file, a dict with count and sum for each route, and skip broken lines instead of crashing.

```
def slowest(lines, n=5):
    stats = {}
    for line in lines:
        try:
            method, route, status, ms = line.split()
            count, total = stats.get(route, (0, 0.0))
            stats[route] = count + 1, total + float(ms)
        except ValueError:
            continue
    averages = ((total / count, route) for route, (count, total) in stats.items())
    return [(route, round(avg, 1)) for avg, route in heapq.nlargest(n, averages)]
```

Memory grows with the number of routes, not with the size of the file.

### Complexity to know

| | Time |
|---|---|
| Dict and set lookup | O(1) |
| Sort | O(n log n) |
| Heap push and pop | O(log n) |
| `x in list`, `list.pop(0)` | O(n) |
#py Solve and test
import heapq

def longest_unique(text):
    start = best = 0
    last = {}
    for i, ch in enumerate(text):
        if ch in last and last[ch] >= start:
            start = last[ch] + 1
        last[ch] = i
        best = max(best, i - start + 1)
    return best

for text, want in [("abcabcbb", 3), ("bbbb", 1), ("", 0), ("abba", 2), ("pwwkew", 3)]:
    got = longest_unique(text)
    print("pass" if got == want else "FAIL", repr(text), got)

def slowest(lines, n=5):
    stats = {}
    for line in lines:
        try:
            method, route, status, ms = line.split()
            count, total = stats.get(route, (0, 0.0))
            stats[route] = count + 1, total + float(ms)
        except ValueError:
            continue
    averages = ((total / count, route) for route, (count, total) in stats.items())
    return [(route, round(avg, 1)) for avg, route in heapq.nlargest(n, averages)]

log = """GET /orders 200 120
GET /orders 200 180
broken line
POST /login 200 310
GET /health 200 2""".splitlines()
print(slowest(log, 2))
#pit
Starting to type at once :: You solve the wrong problem. Ask first.
`list.pop(0)` in a loop :: It makes the solution O(n²). Use a `deque`.
Very short, clever one-liners :: Nobody can follow them. Use good names.
No test at the end :: Run your example and an empty input yourself before they ask.
#iq
How do you approach a coding problem? :: I repeat it, ask about limits and edge cases, give an example, name the simple solution, then look for repeated work that a better data structure avoids. I talk while writing and test at the end.
When do you use a dict in coding problems? :: When I need to know whether I've seen something, count things or group them. It often turns O(n²) into O(n).
What is a sliding window? :: Two positions mark a range that moves over a sequence. Each item enters and leaves once, so it's O(n). It fits "longest" or "shortest part that …".
When do you use a heap? :: For the top k, for merging sorted streams, and for "always take the smallest next", such as a scheduler. `heapq` is a min-heap, so use negative numbers for a max-heap.
How do you process a log that doesn't fit into memory? :: Line by line with a generator, keeping only totals per key. If there are too many keys, split the file by key or use a database.
Which Python features help in interviews? :: `Counter`, `defaultdict`, `deque`, `heapq`, `enumerate`, `zip`, slicing, and sorting with a key. They save time and show that you know the language.
#take
- Clarify, example, simple, better, test.
- A dict removes inner loops.
- Sliding window for ranges, heap for top k.
- Stream large input.
- Say the complexity without being asked.
#check
The three largest of ten million numbers, with little memory. Use… || sorted(nums)[-3:] || *heapq.nlargest(3, nums) || A set || Three nested loops :: It keeps only three at a time.
"Longest part of a text without repeated letters" is best solved with… || Recursion || Sorting || *A sliding window || A heap :: Each letter enters and leaves once.
#cards
Pattern for "have I seen this?" :: A dict or set
heapq gives which heap? :: A min-heap
Pattern for the longest valid range :: Sliding window
