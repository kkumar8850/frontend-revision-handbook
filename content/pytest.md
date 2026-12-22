@@ pt-basics | pytest basics: finding, running and choosing tests
#why
Every Python role asks about pytest, and the first questions are simple: how does it find tests, why is a plain `assert` enough, and how do you run only the tests you need. Fast answers here leave time for the hard questions about fixtures and mocks.
#model
pytest is a **librarian with a naming rule**. It walks through your folders, picks every file and function whose name starts with `test`, and reads each one out loud. You only follow the naming rule.
#body
### How pytest finds tests

| What | Rule |
|---|---|
| Files | `test_*.py` or `*_test.py` |
| Functions | start with `test` |
| Classes | start with `Test` and have no `__init__` |
| Where | from the folders in `testpaths`, or the current folder |

```
# tests/test_cart.py
from shop.cart import Cart

def test_empty_cart_total_is_zero():
    assert Cart().total() == 0

def test_total_adds_prices():
    cart = Cart()
    cart.add("pen", 20)
    cart.add("book", 300)
    assert cart.total() == 320
```

### Why a plain assert works

pytest rewrites `assert` statements while it imports the test files. When one fails, it shows both sides:

```
>       assert cart.total() == 320
E       assert 300 == 320
E        +  where 300 = <Cart>.total()
```

No `assertEqual` or `assertTrue` is needed. For floats, use `pytest.approx`: `assert 0.1 + 0.2 == pytest.approx(0.3)`.

### Checking errors and warnings

```
def test_negative_price_is_refused():
    with pytest.raises(ValueError, match="negative"):
        Cart().add("pen", -5)

def test_old_function_warns():
    with pytest.warns(DeprecationWarning):
        old_total()
```

`match` is a regular expression, searched in the message.

### Running only what you need

| Command | Runs |
|---|---|
| `pytest tests/test_cart.py` | One file |
| `pytest tests/test_cart.py::test_total_adds_prices` | One test |
| `pytest -k "total and not empty"` | Tests whose names match |
| `pytest -m slow` | Tests with a marker |
| `pytest -x` | Stops at the first failure |
| `pytest --lf` / `--ff` | Only the last failures / failures first |
| `pytest -vv -s` | Long names, and `print` output shown |
| `pytest --durations=10` | Also lists the 10 slowest tests |

### Markers: skip, xfail and your own

```
@pytest.mark.skipif(sys.platform == "win32", reason="uses fork")
def test_workers(): ...

@pytest.mark.xfail(reason="bug 412, fixed in the next release", strict=True)
def test_discount_rounding(): ...

@pytest.mark.slow
def test_full_import(): ...
```

- `skip` means "don't run it".
- `xfail` means "run it, I expect it to fail". With `strict=True`, an unexpected pass fails the run, so you notice when the bug is fixed.
- Your own markers such as `slow` must be registered, or a typo like `@pytest.mark.slwo` goes unnoticed.

### Configuration

Since pytest 9 the settings can be written as real TOML:

```
# pyproject.toml
[tool.pytest]
testpaths = ["tests"]
addopts = ["-ra", "--strict-markers"]
markers = ["slow: takes more than a few seconds"]
```

Older projects use `[tool.pytest.ini_options]`, `pytest.ini` or `setup.cfg`, and all of them still work. pytest 9 also added a `strict` setting that switches on all the strict checks at once.

### pytest or unittest?

pytest runs `unittest` tests too, so a team can switch without rewriting. New code is usually written for pytest because of plain asserts, fixtures and plugins.
#pit
Naming a file `cart_tests.py` :: pytest skips it. Use `test_cart.py` or `cart_test.py`.
Comparing floats with `==` :: `0.1 + 0.2 == 0.3` is false. Use `pytest.approx`.
`pytest.raises` around many lines :: The test passes if any of them raises. Put only the call that should fail inside.
Leaving `xfail` without `strict=True` :: The bug gets fixed, the test passes quietly, and nobody removes the marker.
#iq
How does pytest discover tests? :: It looks in `testpaths` or the current folder for files named `test_*.py` or `*_test.py`, then collects functions starting with `test` and classes starting with `Test`.
Why can pytest use a plain `assert`? :: It rewrites assert statements when it imports test modules, so a failure shows the values on both sides. No special assert methods are needed.
How do you check that a function raises an exception? :: With `with pytest.raises(ValueError, match="text"):` around the single call that should fail.
What is the difference between `skip` and `xfail`? :: `skip` doesn't run the test. `xfail` runs it and expects a failure, and with `strict=True` an unexpected pass fails the run.
How do you run only some tests? :: By path or node id, with `-k` for names, `-m` for markers, `--lf` for the last failures, and `-x` to stop at the first failure.
Why register custom markers? :: So `--strict-markers` turns a misspelt marker into an error, and `pytest --markers` lists them for the team.
What's new in pytest 9? :: Native TOML configuration under `[tool.pytest]`, built-in subtests, and a strict mode that turns on the strict checks together.
Can pytest run unittest tests? :: Yes. It collects `unittest.TestCase` classes as they are, so a project can move to pytest step by step.
#take
- Follow the naming rules, and pytest finds the tests.
- A plain `assert` shows both values.
- `pytest.raises` around one call only.
- Select with `-k`, `-m`, `--lf` and `-x`.
- Register markers and use `strict=True` on `xfail`.
#check
Which file does pytest collect by default? || cart_tests.py || tests_cart.py || *test_cart.py || cart.py :: Files must match test_*.py or *_test.py.
A known bug is fixed and the xfail test now passes. With strict=True, the run… || passes || *fails, so you remove the marker || skips the test || shows a warning only :: That's why strict=True is worth using.
#cards
Compare floats in pytest :: `pytest.approx(0.3)`
Run only the last failures :: `pytest --lf`
Native TOML config table in pytest 9 :: `[tool.pytest]`

@@ pt-fixtures | Fixtures in depth: scope, conftest and teardown
#why
"What is a fixture?" is the most common pytest question, and the follow-ups go deeper: scopes, where fixtures live, the order of setup and teardown, and what happens when setup fails. Senior candidates are asked how they keep shared fixtures from making tests depend on each other.
#model
Fixtures are **room service by name**. A test writes on its order card what it needs, `db` and `user`, and pytest delivers each one, including whatever those need in turn. When the test leaves, the staff clean up in the opposite order.
#body
### Asking for a fixture

```
import pytest

@pytest.fixture
def user():
    return {"id": 1, "name": "Asha", "role": "admin"}

def test_admin_can_delete(user):
    assert can_delete(user)
```

pytest sees the parameter name `user`, calls the fixture and passes the result. Fixtures can ask for other fixtures the same way.

### Setup and teardown with yield

```
@pytest.fixture
def db():
    conn = connect("postgresql://localhost/test")
    conn.begin()
    yield conn               # the test runs here
    conn.rollback()          # runs even if the test failed
    conn.close()
```

If the code **before** `yield` raises, the test is reported as an error and the code after `yield` doesn't run. So open one resource per fixture, and each one is cleaned up properly.

### Scope: how often a fixture is created

| Scope | Created once per… | Good for |
|---|---|---|
| `function` (default) | test | data that tests change |
| `class` | test class | a shared object in a class |
| `module` | file | an expensive object for one file |
| `package` | folder | rarely used |
| `session` | whole run | a database container, an app |

A fixture can only use fixtures with the **same or a wider** scope. A session fixture asking for a function fixture gives a `ScopeMismatch` error.

A common pattern: a session-scoped database, and a function-scoped transaction that's rolled back after each test. The slow part happens once, and every test still starts clean.

### conftest.py

Fixtures in a `conftest.py` are available to all tests in that folder and below, without an import. A `conftest.py` in a subfolder can **override** a fixture of the same name for its tests.

```
tests/
  conftest.py          # app, db
  api/
    conftest.py        # client, logged-in user
    test_orders.py
```

### Fixtures that build things

When a test needs several users with different settings, return a function:

```
@pytest.fixture
def make_user(db):
    created = []
    def make(role="member", **extra):
        u = User(role=role, **extra)
        db.add(u)
        created.append(u)
        return u
    yield make
    for u in created:
        db.delete(u)

def test_member_cannot_delete(make_user):
    assert not can_delete(make_user(role="member"))
```

### Fixtures with parameters

```
@pytest.fixture(params=["sqlite", "postgres"])
def engine(request):
    return create_engine_for(request.param)
```

Every test that uses `engine` runs twice. `request` also gives the test name and markers, and `request.addfinalizer` registers cleanup.

### autouse and built-in fixtures

`autouse=True` applies a fixture to every test in its scope without asking. Keep it for things like resetting a cache, because hidden fixtures make tests hard to read.

| Built-in | Gives you |
|---|---|
| `tmp_path` | A new folder for each test |
| `monkeypatch` | Change env variables and attributes, undone afterwards |
| `capsys` | What the test printed |
| `caplog` | Log records |
| `request` | Information about the running test |

`pytest --fixtures` lists all fixtures, and `pytest --setup-show` prints when each one is created and torn down.
#pit
A session fixture with data that tests change :: The first test changes it, the second fails, but only when the order changes. Give each test fresh data, or roll back.
Several resources in one fixture :: If the second one fails to open, the first one is never closed. One resource per fixture.
`autouse` for real dependencies :: Readers can't see why a test needs a database. Ask for it by name.
Importing fixtures from `conftest.py` :: Not needed, and it can create two copies. pytest finds them by name.
#iq
What is a pytest fixture? :: A function that prepares something a test needs, such as data, a client or a connection, and cleans it up afterwards. A test asks for it by naming it as a parameter.
How does teardown work in a fixture? :: The code after `yield` runs when the fixture goes out of scope, even if the test failed. If setup fails before `yield`, teardown doesn't run.
Explain fixture scopes. :: `function`, `class`, `module`, `package` and `session` decide how often a fixture is created. A fixture can only depend on fixtures with the same or a wider scope.
What is `conftest.py` for? :: It holds fixtures and hooks for its folder and everything below, without imports. A deeper `conftest.py` can override a fixture by name.
How do you share an expensive database but keep tests independent? :: Create the database once with a session fixture, and wrap each test in a transaction that a function fixture rolls back.
What is a factory fixture? :: A fixture that returns a function, so a test can create several objects with different settings. It can also track and clean up everything it created.
When would you use `autouse`? :: For setup that every test needs and nobody should forget, such as resetting a cache or freezing settings. Not for real dependencies, which should be visible.
How do you parametrize a fixture? :: With `@pytest.fixture(params=[...])` and `request.param`. Every test that uses it runs once for each value.
#take
- Tests ask for fixtures by name.
- Code after `yield` is the cleanup.
- Wider scope means faster, but shared state.
- Session database plus a rollback per test.
- Factory fixtures for many similar objects.
#check
A session-scoped fixture asks for a function-scoped fixture. What happens? || It works || It becomes function-scoped || *ScopeMismatch error || The test is skipped :: A fixture can only use fixtures with the same or a wider scope.
The code before yield in a fixture raises. Does the code after yield run? || Yes, always || *No, the test is reported as an error || Only with autouse || Only in session scope :: Teardown only runs if setup finished.
#cards
List all available fixtures :: `pytest --fixtures`
Show when fixtures are set up :: `pytest --setup-show`
Fresh temporary folder per test :: `tmp_path`

@@ pt-param | Parametrize, subtests and property-based tests
#why
Copying a test five times with different numbers is the habit interviewers want to see you break. Parametrize is the answer, and senior rounds add questions about ids, indirect parameters, subtests and property-based testing.
#model
`parametrize` is a **spreadsheet for one test**. Each row is a case, the columns are the arguments, and pytest reports every row as its own test.
#body
### One test, many cases

```
import pytest

@pytest.mark.parametrize(
    ("email", "valid"),
    [
        ("asha@example.com", True),
        ("asha@example", False),
        ("", False),
        ("a" * 250 + "@x.io", False),
    ],
)
def test_email_check(email, valid):
    assert is_valid_email(email) is valid
```

The report shows four results such as `test_email_check[asha@example-False]`. One failing row doesn't hide the others.

### Readable names and marks per row

```
@pytest.mark.parametrize("total, expected", [
    pytest.param(0, 0, id="empty cart"),
    pytest.param(999, 999, id="below free delivery"),
    pytest.param(1000, 1000, id="exactly free delivery"),
    pytest.param(-1, None, id="negative", marks=pytest.mark.xfail(raises=ValueError)),
])
def test_delivery(total, expected): ...
```

`id` makes failures readable, and `marks` lets one row be skipped or expected to fail.

### Stacking gives every combination

```
@pytest.mark.parametrize("browser", ["chromium", "firefox"])
@pytest.mark.parametrize("size", ["phone", "desktop"])
def test_menu(browser, size): ...      # 4 tests
```

Be careful: three lists of five values are 125 tests.

### indirect: send the value through a fixture

```
@pytest.fixture
def account(request, make_user):
    return make_user(role=request.param)

@pytest.mark.parametrize("account", ["admin", "member"], indirect=True)
def test_dashboard(account): ...
```

The value goes to the fixture as `request.param`, and the test gets what the fixture built.

### Subtests

Parametrize needs the cases when tests are collected. When cases are only known while the test runs, such as every file in a folder, use subtests. They're built into pytest since version 9:

```
def test_every_config_file_loads(subtests):
    for path in Path("configs").glob("*.toml"):
        with subtests.test(path=path.name):
            load_config(path)
```

Each failing file is reported, and the loop keeps going.

### Property-based testing with Hypothesis

Instead of choosing examples, you state a rule that must hold for **any** input, and Hypothesis tries to break it:

```
from hypothesis import given, strategies as st

@given(st.lists(st.integers()))
def test_sort_keeps_items(items):
    result = my_sort(items)
    assert sorted(result) == sorted(items)
    assert all(a <= b for a, b in zip(result, result[1:]))
```

When it finds a failure, it shrinks the input to the smallest example, such as `[0, -1]`. Good properties: decoding an encoded value gives it back, the order doesn't change the total, the result is always sorted.

### When not to parametrize

If rows need very different setup or checks, separate tests are clearer. A table should read like a table.
#pit
Copy-pasted tests that differ in one value :: A fix to one copy misses the others. Parametrize.
Ids that are long dict dumps :: Failures become unreadable. Give `id=` names.
Stacking many parametrize lists :: The number of tests multiplies. Choose the combinations that matter.
Hypothesis tests that just repeat the code :: A property must be a rule, not the same calculation written again.
#iq
What does `pytest.mark.parametrize` do? :: It runs one test function once for each set of arguments and reports each case separately.
How do you give parametrized cases readable names? :: With `pytest.param(..., id="name")` or the `ids` argument.
What is indirect parametrization? :: The values go to a fixture of the same name as `request.param`, and the test receives what the fixture builds from them.
What happens when you stack two parametrize decorators? :: pytest runs every combination, so 2 × 3 values give 6 tests.
When would you use subtests instead of parametrize? :: When the cases are only known while the test runs, such as files found in a folder. Each subtest reports its own failure and the loop continues.
What is property-based testing? :: You describe a rule that must hold for all inputs, and a tool like Hypothesis generates many inputs to break it and shrinks a failure to the smallest example.
What makes a good property for a property-based test? :: Decoding an encoded value returns the original, or sorting keeps the same items and puts them in order.
#take
- A table of cases instead of copies.
- Give rows ids.
- Stacked lists multiply.
- Subtests for cases found at run time.
- Hypothesis checks rules, not examples.
#check
Two stacked parametrize lists with 3 and 4 values create… || 7 tests || *12 tests || 4 tests || 1 test with 12 checks :: Every combination runs.
The cases are files found in a folder at run time. The best fit is… || parametrize || *subtests || autouse || xfail :: Parametrize needs the values when tests are collected.
#cards
Name one parametrize case :: `pytest.param(..., id="name")`
Send a parameter through a fixture :: `indirect=True`
Library for property-based tests :: Hypothesis

@@ pt-mock | Mocking in pytest: patch, monkeypatch and fakes
#why
"Where do you patch?" catches many candidates, and "you mocked everything, what did you actually test?" catches more. Interviewers want to see that you can replace a slow or outside dependency, check how it was called, and still test real behaviour.
#model
A mock is a **stunt double**. It stands in for the dangerous scene, like charging a card or sending an email. But if every actor is a double, you aren't filming your movie any more.
#body
### The tools

| Tool | Use it for |
|---|---|
| `monkeypatch` | Env variables, attributes, dict items. Undone after the test. |
| `unittest.mock.patch` | Replacing a name with a `Mock` for a while |
| `mocker` (pytest-mock) | The same as `patch`, as a fixture, undone automatically |
| A fake class | A small working replacement, such as an in-memory repository |

### Patch where the name is looked up

```
# shop/orders.py
from shop.payments import charge

def place_order(order):
    charge(order.total)
```

```
def test_place_order_charges_total(mocker):
    fake = mocker.patch("shop.orders.charge", autospec=True)    # not shop.payments.charge
    place_order(Order(total=500))
    fake.assert_called_once_with(500)
```

`from shop.payments import charge` copies the name into `shop.orders`. Patching `shop.payments.charge` changes the original, but `orders` still holds the old reference.

### return_value and side_effect

```
fake.return_value = {"status": "ok"}
fake.side_effect = TimeoutError            # raise when called
fake.side_effect = [TimeoutError, {"status": "ok"}]   # first fails, second works
```

The list form is how you test retries.

### autospec

Without a spec, a mock accepts anything, so `fake.assert_called_onse()` or a call with the wrong arguments passes silently. `autospec=True` gives the mock the real signature. Wrong calls fail, as they would in production.

### Checking calls

```
fake.assert_called_once_with(500)
fake.assert_not_called()
assert fake.call_count == 2
args, kwargs = fake.call_args
```

### monkeypatch for settings

```
def test_reads_api_key(monkeypatch):
    monkeypatch.setenv("API_KEY", "test-key")
    monkeypatch.delenv("DEBUG", raising=False)
    assert load_settings().api_key == "test-key"
```

### Async code

`AsyncMock` returns something you can `await`. `patch` uses it automatically when the target is an `async def` function.

### HTTP calls and time

- `responses` fakes calls made with `requests`, and `respx` or `pytest-httpx` fake `httpx`.
- `time-machine` or `freezegun` set the clock: `@time_machine.travel("2026-03-31 23:59")`.

Faking at the HTTP level keeps your own client code, its headers and its error handling inside the test.

### How much to mock

Mock what is **slow, costly or outside your control**: payment providers, email, other teams' APIs, the clock. Don't mock your own small classes or the database layer you want to check. A test whose every collaborator is a mock only proves that the code calls things in a certain order, and breaks with every refactoring.

A **fake** is often better than a mock: an in-memory repository with real `add` and `get` methods lets you test behaviour instead of calls.
#pit
Patching where the function is defined :: The code under test keeps its own reference. Patch the name in the module that uses it.
Mocks without `autospec` :: Misspelt asserts and wrong arguments pass.
Mocking the thing you're testing :: The test checks the mock. Patch only its collaborators.
Asserting on every call :: Tests break when the code is reorganised. Check results, and calls only where the call is the result, like a payment.
#iq
Where should you patch, and why? :: Where the name is looked up when the code runs. If `orders.py` does `from payments import charge`, patch `orders.charge`, because that module holds its own reference.
What's the difference between `return_value` and `side_effect`? :: `return_value` is what every call returns. `side_effect` can raise an exception, return values in sequence from a list, or call a function.
Why use `autospec=True`? :: The mock gets the real signature, so calls with wrong arguments and misspelt assert methods fail instead of passing silently.
`monkeypatch` vs `mock.patch`? :: `monkeypatch` is a fixture for setting env variables, attributes and dict items, undone after the test. `patch` replaces a name with a Mock that records calls.
How do you mock an async function? :: With `AsyncMock`, which `patch` uses automatically for `async def` targets, and assert with `assert_awaited_once_with`.
How do you test code that calls an external API? :: Fake the HTTP layer with `responses` or `respx`, including errors and timeouts, and keep one contract or sandbox test against the real service.
What is the difference between a mock and a fake? :: A mock records calls so you can check them. A fake is a small working implementation, such as an in-memory repository, so you test behaviour instead of calls.
When is mocking harmful? :: When the code under test or its simple collaborators are mocked. The tests then only check the order of calls and break with every refactoring.
#take
- Patch where the name is used.
- Always use `autospec`.
- A list `side_effect` tests retries.
- Fake HTTP and the clock, not your own code.
- Prefer fakes that behave over mocks that record.
#check
orders.py has from payments import charge. Which target do you patch? || payments.charge || *orders.charge || charge || builtins.charge :: That's the reference place_order uses.
A mock should fail once, then succeed. Use… || return_value || *side_effect=[TimeoutError, "ok"] || assert_called_once || autospec :: A list gives one result per call.
#cards
Mock fixture from pytest-mock :: `mocker`
Make the mock match the real signature :: `autospec=True`
Fake calls made with httpx :: `respx`

@@ pt-integration | Testing APIs, databases and async code with pytest
#why
Unit tests alone don't show whether your queries, migrations and endpoints work together. Backend interviews ask how you test a FastAPI or Django app with a real database, keep the tests fast, and test async code.
#model
An integration test is a **dress rehearsal**. The real stage, the real lights, the real props, but no audience. You find the problems that the read-through at the table never shows.
#body
### A test client for the web layer

```
# FastAPI
from fastapi.testclient import TestClient

@pytest.fixture
def client(db_session):
    app.dependency_overrides[get_db] = lambda: db_session
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()

def test_create_order(client):
    r = client.post("/orders", json={"item": "pen", "qty": 2})
    assert r.status_code == 201
    assert r.json()["qty"] == 2
```

| Framework | Client |
|---|---|
| FastAPI | `TestClient`, or `httpx.AsyncClient` with `ASGITransport` |
| Django | `client` fixture from pytest-django, `APIClient` for DRF |
| Flask | `app.test_client()` |

### A real database, rolled back after each test

```
@pytest.fixture(scope="session")
def engine():
    with PostgresContainer("postgres:17") as pg:      # testcontainers
        eng = create_engine(pg.get_connection_url())
        run_migrations(eng)
        yield eng

@pytest.fixture
def db_session(engine):
    conn = engine.connect()
    tx = conn.begin()
    session = Session(bind=conn, join_transaction_mode="create_savepoint")
    yield session
    session.close()
    tx.rollback()
    conn.close()
```

- Use the **same database** as production. SQLite accepts things PostgreSQL refuses, and the other way round.
- Run the **migrations**, not `create_all`, so the migrations are tested too.
- The container starts once, and the rollback makes each test start clean.

With pytest-django, `@pytest.mark.django_db` wraps a test in a transaction. `transaction=True` is slower but needed when the code itself commits or uses `on_commit`.

### Test data with factories

```
class OrderFactory(factory.alchemy.SQLAlchemyModelFactory):
    class Meta:
        model = Order
    item = "pen"
    qty = 1
    customer = factory.SubFactory(CustomerFactory)

def test_big_order_gets_discount(db_session):
    order = OrderFactory(qty=100)
    assert price(order) < order.qty * 20
```

The test only names the values that matter for it. Everything else gets a valid default.

### async tests

```
@pytest.mark.anyio
async def test_fetch_profile():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://t") as c:
        r = await c.get("/me")
    assert r.status_code == 401
```

`pytest-asyncio` (`@pytest.mark.asyncio`) or the AnyIO plugin (`@pytest.mark.anyio`) run the event loop for you. Async fixtures are written with `async def` and `yield`. A common error is sharing one async database connection between event loops of different tests.

### What to cover at this level

- Each endpoint's success case and its main errors: 400 or 422, 401, 403, 404, 409.
- That an action changed the database, not only the response.
- Queries that are easy to get wrong: filters, pagination, permissions per user.
- Outside services faked at the HTTP level.
#pit
SQLite in tests, PostgreSQL in production :: Types, locking and JSON behave differently. Test on the same engine.
`create_all` instead of migrations :: A broken migration reaches production untested.
Tests that depend on rows created by an earlier test :: They fail when run alone or in parallel. Each test creates what it needs.
Checking only the status code :: A 201 with the wrong data still passes. Check the body and the database.
#iq
How do you test a FastAPI endpoint? :: With `TestClient` or an async `httpx` client, replacing dependencies such as the database with `app.dependency_overrides`, and checking status, body and database state.
How do you give each test a clean database without slowing down the suite? :: Start the database and run migrations once per session, then wrap each test in a transaction or savepoint that's rolled back afterwards.
Why not use SQLite for tests if production runs PostgreSQL? :: The engines differ in types, constraints, locking and SQL features, so tests can pass on SQLite and fail in production.
What does testcontainers do? :: A library that starts real services such as PostgreSQL or Redis in Docker containers from the test code and removes them afterwards.
When do you need `django_db(transaction=True)`? :: When the code commits itself, uses `on_commit` hooks or needs data visible to another connection. The default wraps the test in a transaction that's never committed.
What is factory_boy for? :: Creating test objects with valid defaults and related objects, so each test only states the values it cares about.
How do you test async code with pytest? :: With pytest-asyncio or the AnyIO plugin, writing `async def` tests and fixtures, and using `AsyncMock` or an async HTTP client.
#take
- Same database engine as production.
- Migrations once, rollback per test.
- Factories with valid defaults.
- Check the body and the database, not only the status.
- Async tests need a plugin for the event loop.
#check
Code under test calls transaction.on_commit(). Which Django test setting is needed? || @pytest.mark.django_db || *@pytest.mark.django_db(transaction=True) || autouse || --reuse-db :: In the default mode the transaction is never committed, so on_commit never fires.
Why run migrations in the test database instead of create_all? || It's faster || *The migrations get tested too || SQLite needs it || pytest requires it :: A broken migration would otherwise reach production.
#cards
Replace a FastAPI dependency in tests :: `app.dependency_overrides`
Real PostgreSQL in Docker from a test :: testcontainers
Mark an async test with AnyIO :: `@pytest.mark.anyio`

@@ pt-suite | Large suites: parallel runs, coverage, flaky tests and plugins
#why
Senior rounds move from "how do you write a test" to "your suite takes 40 minutes and fails randomly, what do you do?". You should know how to run tests in parallel, what coverage does and doesn't tell you, how to handle flaky tests, and how pytest can be extended.
#model
A test suite is a **kitchen during dinner service**. More cooks help only if they don't fight over the same pan. And one dish that sometimes comes out burnt makes the whole kitchen distrust its own food.
#body
### Parallel runs with pytest-xdist

```
pytest -n auto                    # one worker per CPU core
pytest -n 4 --dist loadscope      # tests of one module or class stay together
```

Each worker is a **separate process**. So:

- A session fixture runs once **per worker**, not once in total.
- Tests can't share files, ports or database rows. Give each worker its own database, using the `worker_id` fixture: `test_db_gw0`, `test_db_gw1`.
- Order-dependent tests appear now. `pytest-randomly` finds them earlier, by shuffling the order.

### Coverage

```
pytest --cov=shop --cov-branch --cov-report=term-missing --cov-fail-under=85
```

- **Line coverage** says which lines ran. **Branch coverage** also checks that both sides of each `if` ran.
- Coverage shows what's **not** tested. 100% can still mean weak tests, because a line can run without any assert checking its result.
- A fixed minimum in CI stops coverage from dropping quietly. Mutation testing (`mutmut`, `cosmic-ray`) checks whether the tests would notice a changed line.

### Flaky tests

Common causes: shared state, order dependence, real time and dates, `sleep` instead of waiting for a condition, real network calls, unordered results compared as lists.

A good process:

1. Find them: rerun the failing test many times (`pytest --count 50` with pytest-repeat), and run with a random order.
2. Quarantine with a marker and a ticket, so the main pipeline stays trusted.
3. Fix the cause. `pytest-rerunfailures` (`--reruns 2`) hides flakiness, so use it only while fixing, and count how often reruns happen.

### Faster feedback

- `--durations=20` finds slow tests.
- Separate fast unit tests from slower ones with markers, and run the fast ones on every push.
- `--lf` and `-x` locally. Cache dependencies in CI.

### Reports for CI

`--junitxml=report.xml` gives a format every CI system can show. `allure-pytest` adds steps, attachments and history.

### Extending pytest with hooks

A `conftest.py` or plugin can add hooks:

```
def pytest_addoption(parser):
    parser.addoption("--env", default="staging")

@pytest.fixture(scope="session")
def base_url(request):
    return {"staging": "https://staging.example.com", "local": "http://localhost:8000"}[request.config.getoption("--env")]

def pytest_collection_modifyitems(config, items):
    for item in items:
        if "e2e" in item.nodeid:
            item.add_marker(pytest.mark.slow)
```

Popular plugins: `pytest-xdist`, `pytest-cov`, `pytest-mock`, `pytest-django`, `pytest-asyncio`, `pytest-randomly`, `pytest-rerunfailures`, `pytest-timeout`.
#pit
Turning on `-n auto` without isolating data :: Tests that shared rows start failing at random.
Treating coverage as the goal :: Tests without real asserts raise the number but find nothing.
Reruns as a permanent fix :: Real race conditions reach production hidden by green builds.
One giant `conftest.py` :: Nobody knows which fixture a test gets. Keep fixtures close to their tests.
#iq
How do you speed up a slow pytest suite? :: Measure with `--durations`, run in parallel with pytest-xdist, share expensive setup with wider fixture scopes plus rollbacks, fake slow outside services, and split fast and slow tests in CI.
What should you watch out for with pytest-xdist? :: Each worker is its own process, so session fixtures run per worker, and tests must not share files, ports or rows. Use `worker_id` to separate resources.
What does code coverage tell you, and what doesn't it? :: It shows which lines or branches ran. It doesn't show whether the results were checked, so high coverage can still mean weak tests.
Line vs branch coverage? :: Line coverage counts lines that ran. Branch coverage also requires each side of a condition to run, so an `if` without its `else` case is reported.
How do you handle a flaky test? :: Reproduce it with repeated and random-order runs, quarantine it with a ticket, find the cause such as shared state, timing or real network, and fix it. Reruns only hide the problem.
How do you add a command-line option to pytest? :: With the `pytest_addoption` hook in `conftest.py`, then read it with `request.config.getoption` in a fixture.
What is mutation testing? :: A tool changes the code slightly, for example `>` to `>=`, and checks that some test fails. Surviving changes show code that runs in tests but isn't really checked.
#take
- `-n auto`, with separate data per worker.
- Coverage finds gaps, not quality.
- Quarantine flaky tests, then fix the cause.
- Hooks in `conftest.py` add options and markers.
- Report with JUnit XML in CI.
#check
With pytest -n 4, a session-scoped fixture runs… || once || *once per worker, so 4 times || once per test || never :: Each worker is a separate process.
Coverage is 95%, but bugs still reach production. Most likely… || Coverage is wrong || *Tests run the code without checking its results || pytest is too old || Too many fixtures :: Running a line isn't the same as checking it.
#cards
Run tests on all CPU cores :: `pytest -n auto`
Fail CI below 85% coverage :: `--cov-fail-under=85`
Add a CLI option to pytest :: `pytest_addoption` hook
