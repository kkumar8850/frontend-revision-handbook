@@ fa-params | Parameters, bodies and response models
#why
The first FastAPI question is usually "how does it know what's a path, query or body parameter?" The second is how you keep private fields out of the answer.
#model
Your function signature is an **order form**. FastAPI reads it, collects each item from the right place, checks it and prints the manual (the docs) from the same form.
#body
```
from typing import Annotated
from fastapi import FastAPI, Header, HTTPException, Path, Query
from pydantic import BaseModel, EmailStr

app = FastAPI()

class UserIn(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    email: EmailStr

USERS: dict[int, dict] = {}

@app.post("/users", status_code=201)
def create(user: UserIn) -> UserOut:
    new = {"id": len(USERS) + 1, **user.model_dump()}
    USERS[new["id"]] = new
    return new

@app.get("/users/{user_id}", response_model=UserOut)
def read(user_id: Annotated[int, Path(ge=1)]):
    if user_id not in USERS:
        raise HTTPException(404, "User not found")
    return USERS[user_id]

@app.get("/search", response_model=list[UserOut])
def search(q: Annotated[str, Query(min_length=2)], limit: Annotated[int, Query(le=100)] = 20, x_team: Annotated[str | None, Header()] = None):
    return [u for u in USERS.values() if q in u["email"]][:limit]
```

### The rules

1. The name is in the path: a **path** parameter.
2. A simple type, such as `int` or `str`: a **query** parameter.
3. A Pydantic model: the **body**.
4. `Header()`, `Cookie()`, `Form()` and `File()` say it directly.

No default means **required**. A wrong value gives **422** with a list of the errors, and your function doesn't run.

### The answer is checked too

`response_model` or the return type filters the output. The dictionary above contains the password, but the client only sees `id` and `email`.

### Several models for one thing

`UserIn` for creating, `UserOut` for reading, and `UserUpdate` with optional fields for PATCH. For PATCH use `model_dump(exclude_unset=True)`. It contains only what the client sent.
#pit
No response model :: The whole database row goes out, with the password hash.
`/users/{user_id}` before `/users/me` :: "me" isn't a number, so the client gets 422. Put the fixed path first.
Default values for PATCH without `exclude_unset` :: Fields that the client didn't send are overwritten with `None`.
Old style `q: str = Query(...)` :: It works, but `Annotated` is recommended and keeps the function callable in tests.
#iq
How does FastAPI tell path, query and body parameters apart? :: By the signature: names in the path are path parameters, simple types are query parameters and Pydantic models are the body. `Header`, `Form` and others are explicit.
What is `response_model` for? :: It defines what goes out. It checks and filters the data and documents it.
Why does FastAPI return 422 and not 400? :: The request was readable, but the values don't match the types. You can change it with your own handler for `RequestValidationError`.
How do you implement PATCH? :: A model with optional fields, `model_dump(exclude_unset=True)`, and then update only those fields.
Where do the docs come from? :: FastAPI builds an OpenAPI description from the routes, types and models. `/docs` shows it with Swagger UI.
#take
- The signature decides where data comes from.
- Declare what goes out.
- One model for input and another for output.
- `exclude_unset` for PATCH.
#check
def read(item_id: int, q: str | None = None) for the path /items/{item_id}. What is q? || A path parameter || The body || A header || *An optional query parameter :: It's a simple type that isn't in the path and has a default.
Which call gives only the fields the client sent? || model_dump() || *model_dump(exclude_unset=True) || model_dump(exclude_none=True) || model_validate() :: exclude_none would also drop a null that was sent on purpose.
#cards
Hide the password in the answer :: A separate output model
Declare a header parameter :: `Annotated[str, Header()]`
Status for a value with the wrong type :: 422

@@ fa-pydantic | Pydantic in depth
#why
FastAPI is mostly Pydantic at the edges. Questions: how do you write your own rule, what changed in version 2, and how strict is it?
#model
Pydantic is a **doorman who also helps you with your coat**. He doesn't only check. He turns `"42"` into `42` when that's clearly what you meant.
#body
```
from datetime import date
from typing import Annotated, Literal
from pydantic import BaseModel, ConfigDict, Field, computed_field, field_validator, model_validator

class Booking(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    guest: Annotated[str, Field(min_length=1, max_length=80)]
    room: Literal["single", "double"]
    start: date
    end: date
    price: Annotated[int, Field(gt=0, alias="pricePerNight")]

    @field_validator("guest")
    @classmethod
    def no_digits(cls, value: str) -> str:
        if any(c.isdigit() for c in value):
            raise ValueError("must not contain digits")
        return value

    @model_validator(mode="after")
    def dates_in_order(self):
        if self.end <= self.start:
            raise ValueError("end must be after start")
        return self

    @computed_field
    @property
    def total(self) -> int:
        return (self.end - self.start).days * self.price

b = Booking.model_validate({"guest": " Asha ", "room": "double", "start": "2026-05-01", "end": "2026-05-04", "pricePerNight": "90"})
print(b.guest, b.total)          # Asha 270
print(b.model_dump(by_alias=True, mode="json"))
```

| Tool | For |
|---|---|
| `Field` | Limits, alias, default |
| `field_validator` | A rule for one field |
| `model_validator` | A rule across fields |
| `computed_field` | A value that's calculated and sent |

### Version 1 to version 2

| Old | New |
|---|---|
| `.dict()` | `.model_dump()` |
| `.parse_obj()` | `.model_validate()` |
| `@validator` | `@field_validator` |
| `class Config` | `model_config` |
| `orm_mode` | `from_attributes` |

The core of version 2 is written in Rust and is much faster.

### Lax and strict

By default `"90"` becomes `90`, but `"90.5"` isn't accepted for an `int`. With `strict=True` only a real number is.

### From database objects

`model_config = ConfigDict(from_attributes=True)` lets a model read attributes instead of dictionary keys, so FastAPI can answer with an ORM object.
#pit
`Optional[str]` without a default :: The field may be `None`, but it's still **required**. Write `= None`.
`extra` left at its default :: Unknown fields are ignored without a word. With `forbid` the client learns about a typo.
Validating the same data again in every layer :: Check at the edge. Inside, use normal classes.
Forgetting to return the value in a validator :: The field becomes `None`.
#iq
What does Pydantic do? :: It turns incoming data into typed objects, converts where that's safe, and reports all errors at once.
`field_validator` vs `model_validator`? :: One checks a single field. The other sees the whole model, for rules such as "end after start".
What changed in Pydantic 2? :: A faster core in Rust and new names: `model_dump`, `model_validate`, `field_validator` and `model_config`.
Pydantic model vs dataclass? :: A dataclass only stores values. Pydantic checks and converts them. I use Pydantic for data from outside and dataclasses inside.
How do you read settings? :: With `BaseSettings` from `pydantic-settings`. It reads environment variables, checks the types and fails at startup when one is missing.
#take
- Pydantic converts and checks.
- `mode="after"` validators see finished fields.
- `extra="forbid"` finds typos.
- Optional isn't the same as "has a default".
#check
class A(BaseModel): name: str | None. What does A() do? || name is None || name is "" || *It raises an error: the field is required || It ignores name :: Add = None to make it optional.
Where do you check that the end date is after the start date? || field_validator("start") || *model_validator(mode="after") || Field(gt=…) || computed_field :: You need both values.
#cards
Model to dictionary in version 2 :: `model_dump()`
Create a model from an ORM object :: `from_attributes=True`
Refuse unknown fields :: `extra="forbid"`

@@ fa-depends | Dependencies
#why
`Depends` is FastAPI's most distinctive feature. "How would you get the current user and a database session into an endpoint?" is a standard task.
#model
Dependencies are the **prep cooks**. Before you start, the onions are cut (session) and the order is checked (user). With `yield`, they also clean up after you.
#body
```
from typing import Annotated
from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()
log: list[str] = []

def get_db():
    log.append("open")
    try:
        yield {"tokens": {"t1": "asha"}}
    finally:
        log.append("close")

Db = Annotated[dict, Depends(get_db)]

def current_user(db: Db, authorization: Annotated[str, Header()] = "") -> str:
    user = db["tokens"].get(authorization.removeprefix("Bearer "))
    if not user:
        raise HTTPException(401, "Sign in first")
    return user

User = Annotated[str, Depends(current_user)]

def require(*allowed: str):
    def check(user: User) -> str:
        if user not in allowed:
            raise HTTPException(403, "Not allowed")
        return user
    return check

@app.get("/me")
def me(user: User, db: Db):
    return {"user": user}

@app.get("/admin", dependencies=[Depends(require("ravi"))])
def admin():
    return {"ok": True}
```

- Dependencies can need **other dependencies**. FastAPI works out the order.
- Inside one request the result is **reused**: `/me` opens one session, although `get_db` is needed twice.
- With `yield`, the code after it runs at the end, also after an error.
- A **function that returns a dependency**, such as `require("ravi")`, takes options.
- `dependencies=[…]` on a route, a router or the app runs a check without using its result.

### In tests

```
app.dependency_overrides[current_user] = lambda: "test-user"
```

You replace the dependency without changing the code.
#pit
`Depends(get_db())` with brackets :: You pass the result, not the function. FastAPI then fails at startup.
Creating a new connection pool in the dependency :: Create the pool once at startup. The dependency only takes a session from it.
Forgetting `try` and `finally` around `yield` :: After an error the session stays open.
Leaving overrides after a test :: They affect the next one. Call `dependency_overrides.clear()`.
#iq
How does dependency injection work in FastAPI? :: You declare a parameter with `Depends(function)`. For each request FastAPI calls the function, with its own dependencies, and passes in the result.
What are dependencies with `yield`? :: Everything before `yield` is setup and everything after is cleanup, for example opening and closing a database session.
Is a dependency called twice if two others need it? :: No, the result is kept for the request. With `use_cache=False` it runs each time.
How do you protect a whole group of routes? :: With `APIRouter(dependencies=[Depends(current_user)])`.
Dependency vs middleware? :: Middleware runs for every request and knows nothing about the route. A dependency belongs to certain routes, has typed values, appears in the docs and can be replaced in tests.
#take
- Pass the function, not its result.
- `yield` with `finally` cleans up.
- One result per request.
- Override them in tests.
#check
Three dependencies of one endpoint use get_db. How often is it called per request? || 0 || *1 || 3 || 4 :: The result is reused within the request.
How do you give a dependency an option, such as a role? || Depends(check, "admin") || A global variable || *A function that takes the role and returns the dependency || A header :: For example Depends(require("admin")).
#cards
Cleanup in a dependency :: After `yield`, in `finally`
Replace a dependency in tests :: `app.dependency_overrides`
Check for all routes of a router :: `APIRouter(dependencies=[…])`
#py Build a tiny Depends
import inspect

class Depends:
    def __init__(self, fn):
        self.fn = fn

def call(fn, request):
    cache, cleanup = {}, []

    def solve(fn):
        if fn in cache:
            return cache[fn]
        args = {}
        for name, p in inspect.signature(fn).parameters.items():
            args[name] = solve(p.default.fn) if isinstance(p.default, Depends) else request[name]
        result = fn(*args.values())
        if inspect.isgenerator(result):      # a dependency with yield
            cleanup.append(result)
            result = next(result)
        cache[fn] = result
        return result

    try:
        return solve(fn)
    finally:
        for gen in reversed(cleanup):
            next(gen, None)                  # run the code after yield

def get_db():
    print("open session")
    yield {"t1": "Asha"}
    print("close session")

def current_user(token, db=Depends(get_db)):
    return db.get(token, "guest")

def endpoint(user=Depends(current_user), db=Depends(get_db)):
    print("endpoint runs")
    return f"Hello {user}, {len(db)} token known"

print(call(endpoint, {"token": "t1"}))

@@ fa-async | Async, lifespan and background work
#why
"`def` or `async def`?" is where many FastAPI candidates fail. One blocking call inside `async def` freezes every request in that process, and it only shows up under load. A strong answer explains **where each kind of function runs**, what the thread pool limit is, why CPU work needs a process, and when `BackgroundTasks` stop being enough.
#model
Each Uvicorn worker runs one event loop on one thread, and FastAPI decides where my function runs from how I declared it. An `async def` endpoint runs on the event loop itself: while it awaits, the loop serves other requests, but if it blocks without awaiting, say with `requests.get` or `time.sleep`, nothing else in that process runs. A plain `def` endpoint or dependency is sent to a thread pool, so blocking is fine there, up to the pool's size of 40 threads by default. So my rule is: `async def` only when everything inside is awaitable, `def` when I call blocking libraries, and CPU-heavy work goes to a process pool or a task queue.

**If they ask for an analogy:** the event loop is one waiter for every table. A blocking call in `async def` means he stands at one table while the whole restaurant waits.

#body
### What I measured

I ran this on FastAPI 0.169 with Uvicorn and one worker, and sent the requests concurrently with `httpx`:

```
@app.get("/blocking")
async def blocking():
    time.sleep(1)            # blocks the event loop
    return "done"

@app.get("/sync")
def sync():
    time.sleep(1)            # runs in a worker thread
    return threading.current_thread().name

@app.get("/async")
async def nonblocking():
    await asyncio.sleep(1)   # yields to the loop
    return "done"
```

| Requests at once | Endpoint | Total time | Why |
|---|---|---|---|
| 5 | `async def` + `time.sleep(1)` | **5.04 s** | One after another: the loop was blocked |
| 5 | `def` + `time.sleep(1)` | 1.01 s | Five threads in parallel |
| 5 | `async def` + `await asyncio.sleep(1)` | 1.01 s | The loop switched between them |
| 50 | `def` + `time.sleep(1)` | **2.04 s** | Only 40 threads: 40 ran, then the other 10 |
| 50 | `async def` + `await asyncio.sleep(1)` | 1.05 s | No thread limit for awaiting |

The thread name came back as `AnyIO worker thread`. FastAPI uses AnyIO's default limiter, which reported **40** tokens.

### Which one to choose

| Inside the function | Declare | Notes |
|---|---|---|
| `await` on async libraries (`httpx.AsyncClient`, `asyncpg`, SQLAlchemy async) | `async def` | Best throughput: no thread per request |
| A blocking library (`requests`, sync SQLAlchemy, `boto3`, file I/O) | `def` | Runs in the thread pool; watch the 40-thread limit |
| Mostly async, with one blocking call | `async def` + `await run_in_threadpool(fn)` | Only the blocking part uses a thread |
| Heavy CPU work (image resize, PDF, big JSON) | A process: `ProcessPoolExecutor` or a task queue | Threads don't help: the GIL lets one thread run Python at a time |
| Trivial work, no I/O | `async def` | The docs recommend it: a `def` costs a thread hop for nothing |

Dependencies follow the same rule. In my test a `def` dependency ran on `AnyIO worker thread` while its `async def` endpoint ran on `MainThread`. Helper functions you call yourself are not moved anywhere: a blocking helper called from `async def` still blocks the loop.

### Lifespan: create expensive things once

```
from contextlib import asynccontextmanager
import anyio, httpx

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http = httpx.AsyncClient(timeout=5)              # reuses connections
    anyio.to_thread.current_default_thread_limiter().total_tokens = 100   # only if you really need more threads
    yield
    await app.state.http.aclose()                              # runs on shutdown

app = FastAPI(lifespan=lifespan)
```

Code before `yield` runs once when the worker starts: database pools, HTTP clients, loading a machine learning model. Code after it runs on shutdown. `lifespan` replaced the older `@app.on_event("startup")`. With `uvicorn --workers 4`, each of the four processes runs its own lifespan and has its **own** pool and memory.

### BackgroundTasks or a real queue?

```
@app.post("/signup", status_code=202)
def signup(email: str, tasks: BackgroundTasks):
    tasks.add_task(send_welcome_email, email)
    return {"accepted": True}
```

| | `BackgroundTasks` | Celery, ARQ, RQ |
|---|---|---|
| Where it runs | Same process, after the response is sent | Separate worker processes |
| Survives a deploy or crash | No, the task is lost | Yes, it waits in the broker |
| Retries, schedules, monitoring | No | Yes |
| Good for | A log line, a cache warm-up, a notification you can lose | Emails, payments, anything that must happen |

### Running calls in parallel, safely

```
async def fetch_all(urls: list[str], http: httpx.AsyncClient):
    limit = asyncio.Semaphore(10)
    async def one(url):
        async with limit:
            r = await http.get(url, timeout=3)
            return r.status_code
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(one(u)) for u in urls]
    return [t.result() for t in tasks]
```

The semaphore caps how many requests are in flight. `TaskGroup` (Python 3.11+) cancels the others if one fails, which `asyncio.gather` does not do by default.
#pit
`requests.get()` or `time.sleep()` in `async def` :: The event loop stops for every request in that process. Use `httpx.AsyncClient` and `await asyncio.sleep`, or declare the endpoint `def`.
Making every endpoint `def` "to be safe" :: Each request then takes one of 40 threads. Under load the 41st request waits even though the server is idle. Use async libraries for I/O-heavy endpoints.
CPU-heavy work in `def` or `run_in_threadpool` :: The GIL lets only one thread run Python at a time, so it doesn't speed up and slows other threads. Use a process pool or a queue.
A new `AsyncClient` for each request :: You lose connection reuse and pay a new TLS handshake each time. Create one in `lifespan`.
Forgetting `await` :: You get a coroutine object instead of a value, and the work never runs.
Global state with several workers :: Each process has its own copy. Use Redis or the database for anything shared.
#iq
`def` vs `async def` in FastAPI? :: FastAPI calls `async def` endpoints directly on the event loop, so they must never block; they should only `await` async libraries. A `def` endpoint is run in AnyIO's thread pool and awaited, so blocking libraries like `requests` or sync SQLAlchemy are safe there, but the pool has 40 threads by default. I pick `async def` when my I/O libraries are async, `def` when they aren't, and a process for CPU work. Dependencies follow the same rule.
What happens with `time.sleep(5)` in an async endpoint? :: The event loop thread sleeps, so no other request in that worker process gets an answer for five seconds, not even health checks. With five such requests at once they finish one after another, after 25 seconds. The fix is `await asyncio.sleep(5)`, or declaring the endpoint `def` so it runs in a thread, or wrapping the blocking call in `run_in_threadpool`.
What is the lifespan function for? :: It's an async context manager passed to `FastAPI(lifespan=...)`. Code before `yield` runs once per worker at startup, for things like a database pool, an `httpx.AsyncClient` or a loaded ML model, and code after `yield` runs at shutdown to close them. It replaced `on_event("startup")`. Each worker process runs its own lifespan, so resources aren't shared between workers.
`BackgroundTasks` vs Celery? :: `BackgroundTasks` run in the same process after the response is sent: no broker, no setup, but no retries, and a restart or deploy loses them. Celery puts the job in a broker such as Redis or RabbitMQ and runs it in separate workers, with retries, scheduling and monitoring. I use `BackgroundTasks` for work I can afford to lose and a queue for emails, payments or anything slow or important.
How do you run ten calls at the same time? :: In an `async def` endpoint, start them with `asyncio.TaskGroup` or `asyncio.gather` on a shared `httpx.AsyncClient`, so they overlap instead of running in sequence. I add a timeout per call and a `Semaphore` to cap concurrency, so a list of 1,000 URLs doesn't open 1,000 connections. `TaskGroup` cancels the rest if one fails; with `gather` I'd pass `return_exceptions=True` and handle errors myself.
#take
- `async def` runs on the event loop: never block in it.
- `def` endpoints and dependencies run in a 40-thread pool.
- CPU-heavy work needs a process, not a thread.
- Create clients and pools in `lifespan`; each worker has its own.
- `BackgroundTasks` can be lost; use a queue for work that must happen.
#check
An endpoint uses a blocking database driver. Which declaration is right? || async def || *def || async def with await || It doesn't matter :: A def endpoint runs in the thread pool, so blocking is fine.
An email must be sent even if the server restarts. Use… || BackgroundTasks || asyncio.create_task || *A queue with a worker || A dependency with yield :: The others live in the memory of the web process.
#cards
Call blocking code from an async endpoint :: `run_in_threadpool`
Create shared resources at startup :: `lifespan`
Default size of the thread pool :: 40 threads

@@ fa-auth | Authentication with OAuth2 and JWT
#why
Login is the most common FastAPI take-home task. The reviewer checks the hash, the token's lifetime and what happens with a wrong one.
#model
Login is the **reception of a hotel**. You show your passport once and get a key card (the token). The doors only check the card, and it stops working at checkout.
#body
```
from datetime import UTC, datetime, timedelta
from typing import Annotated
import jwt
from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pwdlib import PasswordHash

SECRET = "read-this-from-the-environment-please"
hasher = PasswordHash.recommended()
USERS = {"asha": {"name": "asha", "hash": hasher.hash("secret"), "role": "admin"}}
DUMMY = hasher.hash("nobody")

app = FastAPI()
bearer = OAuth2PasswordBearer(tokenUrl="login")

@app.post("/login")
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()]):
    user = USERS.get(form.username)
    ok = hasher.verify(form.password, user["hash"] if user else DUMMY)
    if not user or not ok:
        raise HTTPException(401, "Wrong name or password")
    expires = datetime.now(UTC) + timedelta(minutes=15)
    return {"access_token": jwt.encode({"sub": user["name"], "exp": expires}, SECRET, "HS256"), "token_type": "bearer"}

def current_user(token: Annotated[str, Depends(bearer)]) -> dict:
    try:
        name = jwt.decode(token, SECRET, algorithms=["HS256"])["sub"]
    except (jwt.InvalidTokenError, KeyError):
        raise HTTPException(401, "Invalid token", {"WWW-Authenticate": "Bearer"})
    user = USERS.get(name)
    if not user:
        raise HTTPException(401, "Invalid token")
    return user

CurrentUser = Annotated[dict, Depends(current_user)]

@app.get("/me")
def me(user: CurrentUser):
    return {"name": user["name"], "role": user["role"]}
```

- `OAuth2PasswordBearer` only **reads** the token from the header and adds the login button to `/docs`. It doesn't check anything.
- The password is sent as a **form**, not as JSON, because the OAuth2 standard says so.
- `algorithms=["HS256"]` is fixed. Never take the algorithm from the token.
- The `DUMMY` hash makes a login with an unknown name take as long as one with a wrong password. So nobody can find out which names exist.

### For a browser app

A token in `localStorage` can be read by any injected script. An `HttpOnly` cookie can't. With cookies you need CSRF protection, for example `SameSite=Lax`.
#pit
A secret in the code :: Everyone with the repository can create valid tokens. Read it from the environment.
Sensitive data in the JWT :: It's only signed. Anyone can decode it.
Tokens that live for a month :: You can't take them back. Use 15 minutes and a refresh token that's stored on the server.
"User not found" at login :: It tells attackers which accounts exist.
#iq
How do you implement JWT authentication in FastAPI? :: A login endpoint checks the hash and signs a short-lived token. A dependency decodes it, loads the user and raises 401 on any problem. Protected routes depend on it.
What does `OAuth2PasswordBearer` do? :: It takes the token from the `Authorization` header, answers 401 if it's missing, and describes the login in the OpenAPI docs.
How do you add roles? :: A dependency that takes the allowed roles, uses the current user and raises 403.
How do you sign out a user with a JWT? :: Keep access tokens short and delete the refresh token on the server. For an immediate effect, check a blocklist or a version number on the user.
Why not SHA-256 for passwords? :: It's made to be fast, so attackers can try billions per second. Argon2 and bcrypt are slow on purpose.
#take
- Slow hash, short token, fixed algorithm.
- One dependency gives you the user.
- The same error for a wrong name and a wrong password.
- A JWT is signed, not secret.
#check
What does OAuth2PasswordBearer check? || The signature || The expiry || *Only that a bearer token is present || The password :: Your dependency must decode and verify it.
Why pass algorithms=["HS256"] to jwt.decode? || It's faster || *An attacker could otherwise choose the algorithm || It encrypts the token || It sets the expiry :: The header of the token isn't trusted.
#cards
401 or 403 for an expired token? :: 401
Login form type in OAuth2 :: Form data, not JSON
Hash for passwords :: Argon2 or bcrypt

@@ fa-db | Databases with SQLAlchemy
#why
FastAPI has no ORM, so interviewers ask how you connect one. Sessions, transactions and N+1 come up here, and in async code there's a special trap.
#model
The engine is the **car park**, with a fixed number of cars (connections). A session is **one trip**. You take a car, do your errands and bring it back.
#body
```
from typing import Annotated
from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import ForeignKey, select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, selectinload

engine = create_async_engine("sqlite+aiosqlite:///shop.db")
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)

class Base(DeclarativeBase): ...

class Author(Base):
    __tablename__ = "authors"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    books: Mapped[list["Book"]] = relationship(back_populates="author")

class Book(Base):
    __tablename__ = "books"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
    author_id: Mapped[int] = mapped_column(ForeignKey("authors.id"), index=True)
    author: Mapped[Author] = relationship(back_populates="books")

async def get_session():
    async with SessionLocal() as session:
        yield session

Session = Annotated[AsyncSession, Depends(get_session)]

class BookOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    title: str

class AuthorOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    books: list[BookOut]

app = FastAPI()

@app.get("/authors")
async def authors(session: Session, after: int = 0, limit: int = 20) -> list[AuthorOut]:
    query = select(Author).where(Author.id > after).order_by(Author.id).limit(limit).options(selectinload(Author.books))
    return (await session.scalars(query)).all()

@app.post("/authors/{author_id}/books", status_code=201)
async def add_book(author_id: int, book: BookOut, session: Session) -> BookOut:
    if not await session.get(Author, author_id):
        raise HTTPException(404, "Author not found")
    new = Book(title=book.title, author_id=author_id)
    session.add(new)
    await session.commit()
    return new
```

### The async trap

In normal SQLAlchemy, `author.books` loads the books when you touch it. In async code there's no `await` at that place, so you get a **MissingGreenlet** error. Load relations in advance with `selectinload` or `joinedload`. That also removes the N+1.

### Who commits?

One commit per request, at the end of the business action. If something fails before that, the session closes and everything is rolled back.

### The rest

- **Alembic** creates the migrations. `create_all` is only for tests and demos.
- The pool has a size. Workers times pool size must stay below the limit of your database.
- **SQLModel** combines Pydantic and SQLAlchemy in one class. It's shorter, but you still need separate models for input and output.
#pit
A global session :: Requests share one transaction and mix their data. One session per request.
Lazy loading in async code :: `MissingGreenlet`. Load with `options(selectinload(…))`.
`expire_on_commit` left on with async :: Reading a field after `commit` starts a hidden query and fails.
A sync session in `async def` :: It blocks the event loop.
#iq
How do you manage database sessions in FastAPI? :: One engine for the app and a dependency with `yield` that opens a session for each request and closes it afterwards.
What is MissingGreenlet? :: SQLAlchemy tried to run a query at a place without `await`, usually by loading a relation on access. Load it in advance.
`selectinload` vs `joinedload`? :: `selectinload` runs a second query with the ids and fits lists. `joinedload` uses a join and fits a single related object.
Async or sync SQLAlchemy? :: Sync with `def` endpoints is simpler and enough for many apps. Async helps when many requests wait at the same time.
How do you handle migrations? :: With Alembic. It compares the models with the database and writes a script that you review and commit.
#take
- One engine, one session per request.
- Load relations in advance.
- One commit per action.
- Alembic for changes to tables.
#check
An async endpoint returns authors and fails with MissingGreenlet at author.books. Fix? || Add more workers || *selectinload(Author.books) in the query || time.sleep || expire_on_commit=True :: The relation must be loaded before you touch it.
4 workers with a pool of 10 each. How many connections can the app open, without overflow? || 4 || 10 || *40 || 400 :: Each worker process has its own pool.
#cards
Session per request :: A dependency with `yield`
Load a list relation in advance :: `selectinload`
Migration tool for SQLAlchemy :: Alembic

@@ fa-structure | Routers, errors, middleware and testing
#why
The last part is "how would you build this for production?": files, a common error format, CORS, tests and deployment.
#model
`main.py` is the **table of contents**, not the book. Each chapter has its own router.
#body
### Files

```
app/
  main.py        creates the app and includes the routers
  config.py      settings from the environment
  db.py
  orders/  router.py  schemas.py  models.py  service.py
  users/   …
tests/
```

```
from fastapi import APIRouter, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

class AppError(Exception):
    def __init__(self, status: int, code: str, message: str):
        self.status, self.code, self.message = status, code, message

router = APIRouter(prefix="/orders", tags=["orders"])

@router.get("/{order_id}")
def read_order(order_id: int):
    raise AppError(404, "order_not_found", f"No order {order_id}")

def create_app() -> FastAPI:
    app = FastAPI()
    app.include_router(router)
    app.add_middleware(CORSMiddleware, allow_origins=["https://app.example.com"], allow_credentials=True, allow_methods=["*"])

    @app.middleware("http")
    async def server_header(request: Request, call_next):
        response = await call_next(request)
        response.headers["x-app"] = "orders"
        return response

    @app.exception_handler(AppError)
    async def handle(request: Request, err: AppError):
        return JSONResponse({"error": {"code": err.code, "message": err.message}}, err.status)

    return app
```

Services raise `AppError` and don't need to know about HTTP exceptions. One handler creates the answer.

### Tests

```
from fastapi.testclient import TestClient

def test_unknown_order():
    with TestClient(create_app()) as client:
        res = client.get("/orders/7")
    assert res.status_code == 404
    assert res.json()["error"]["code"] == "order_not_found"
```

`with` also runs `lifespan`. Without it, startup code doesn't run. For async tests use `httpx.AsyncClient` with `ASGITransport`.

### WebSockets and streaming

`@app.websocket("/ws")` gives you `accept`, `receive_text` and `send_text`. With several workers you need Redis to reach clients on other processes. `StreamingResponse` sends data piece by piece, for example the answer of a language model.

### Deployment

`fastapi run` or Uvicorn with several workers, in a container behind a proxy. On Kubernetes, use one process per container and more containers.
#pit
Everything in `main.py` :: Fine for ten routes. After that, use routers.
CORS with `"*"` and credentials :: Name the exact origins.
`TestClient` without `with` :: `lifespan` doesn't run, and `app.state` is empty.
WebSocket connections in a list in memory :: Only clients of the same process get the message.
#iq
How do you structure a large FastAPI project? :: By feature, with a router, schemas, models and service in each folder. `create_app` puts them together.
How do you return errors in one format? :: My own exception class and one `exception_handler`. I also replace the handler for `RequestValidationError`, so 422 errors look the same.
How do you test a FastAPI app? :: With `TestClient` and `dependency_overrides` for the database or the user. pytest fixtures create the app fresh for each test.
In what order does middleware run? :: The one added last is the outermost. It sees the request first and the response last.
How do you deploy FastAPI? :: A container with Uvicorn, as many processes as CPU cores or one per container, behind a load balancer, with health checks and a graceful stop.
#take
- One router per feature.
- One exception handler, one format.
- `with TestClient(app)` runs the startup code.
- The middleware added last is the outermost.
#check
app.state.pool is missing in a test. Why? || TestClient has no state || *TestClient was used without with, so lifespan didn't run || Pools can't be tested || The route is sync :: Use with TestClient(app) as client.
Middleware A is added, then B. Which sees the request first? || A || *B || Both at once || The faster one :: Each new one wraps around the app.
#cards
Group routes under a prefix :: `APIRouter(prefix="/orders")`
Turn your own exception into a response :: `@app.exception_handler`
Send data piece by piece :: `StreamingResponse`
