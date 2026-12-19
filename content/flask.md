@@ fl-app | Flask basics: routes, blueprints and the app factory
#why
Flask is small, so the questions are about what you **add**: "how do you structure a Flask app that grows?" The app factory is the expected answer.
#model
Flask is a **toolbox with three good tools**: routing, templates and sessions. Everything else, such as a database or a login, is an extension you choose.
#body
```
from flask import Blueprint, Flask, jsonify, request

notes = Blueprint("notes", __name__, url_prefix="/notes")
NOTES: dict[int, dict] = {}

@notes.get("/")
def list_notes():
    limit = request.args.get("limit", default=20, type=int)
    return list(NOTES.values())[:limit]

@notes.post("/")
def add_note():
    data = request.get_json()
    text = str(data.get("text", "")).strip()
    if not text:
        return {"error": "text is required"}, 422
    note = {"id": len(NOTES) + 1, "text": text}
    NOTES[note["id"]] = note
    return note, 201

@notes.get("/<int:note_id>")
def get_note(note_id):
    return NOTES.get(note_id) or ({"error": "Not found"}, 404)

def create_app(config=None):
    app = Flask(__name__)
    app.config.from_prefixed_env()
    app.config.from_mapping(config or {})
    app.register_blueprint(notes)
    return app
```

### What to know

- A view returns a string, a dict or list (becomes JSON), or a **tuple** with the status and headers.
- `request.args` is the query, `request.form` a form, `request.get_json()` the JSON body and `request.files` uploads.
- `<int:note_id>` converts the value and gives 404 if it isn't a number.

### Why a factory?

`create_app` builds the app when you call it. Each test gets its own app with its own settings, and extensions don't need the app when they're imported. That also prevents circular imports.

### Blueprints

A blueprint is a group of routes, templates and files that you register under a prefix. Use one for each feature.
#pit
`app = Flask(__name__)` at the top and imports everywhere :: Circular imports. Use a factory and blueprints.
`get_json()` with the wrong content type :: Flask answers 415. Broken JSON gives 400.
`/notes` and `/notes/` :: If the route ends with a slash, Flask redirects the version without it. Choose one style.
`flask run` in production :: The development server isn't made for that. Use Gunicorn.
#iq
What is the application factory pattern? :: A function that creates and configures the app. It allows several instances with different settings, for example for tests, and avoids circular imports.
What is a blueprint? :: A collection of routes and templates that isn't an app yet. You register it on the app with a prefix.
Why is Flask called a microframework? :: The core is small: routing, requests, templates and sessions. The database, forms and login come from extensions.
`request.args`, `request.form`, `request.json`? :: The query string, the fields of a submitted form and the parsed JSON body.
Flask vs Django? :: Django brings decisions and tools for a full product. Flask leaves them to you, which fits small services or unusual needs.
#take
- `create_app` builds the app.
- One blueprint per feature.
- Return a dict, and add a status with a tuple.
- Never use the development server in production.
#check
What does return {"ok": True}, 201 send? || A tuple as text || *JSON with status 201 || An error || JSON with status 200 :: The second value is the status.
What's the main gain of create_app()? || Speed || Less memory || *Several app instances with different settings || Automatic docs :: Tests and extensions both benefit.
#cards
Query parameter as a number :: `request.args.get("page", 1, type=int)`
Group routes in Flask :: `Blueprint`
Function that builds the app :: Application factory
#py Build a tiny Flask
import re, json

class TinyFlask:
    def __init__(self):
        self.routes = []

    def route(self, rule, methods=("GET",)):
        def group(m):                       # <int:id> or <name>
            return f"(?P<{m[2]}>{r'[0-9]+' if m[1] else '[^/]+'})"
        pattern = re.sub(r"<(int:)?(\w+)>", group, rule)

        def decorator(fn):
            self.routes.append((re.compile(pattern), methods, fn, rule))
            return fn                       # the function stays usable
        return decorator

    def handle(self, method, path):
        allowed = set()
        for pattern, methods, fn, rule in self.routes:
            match = pattern.fullmatch(path)
            if not match:
                continue
            if method not in methods:
                allowed.update(methods)
                continue
            args = {k: int(v) if f"<int:{k}>" in rule else v for k, v in match.groupdict().items()}
            result = fn(**args)
            body, status = result if isinstance(result, tuple) else (result, 200)
            return status, json.dumps(body) if isinstance(body, (dict, list)) else body
        return (405, f"Allowed: {', '.join(sorted(allowed))}") if allowed else (404, "Not found")

app = TinyFlask()

@app.route("/")
def index():
    return "Hello"

@app.route("/notes/<int:note_id>")
def note(note_id):
    return {"id": note_id, "next": note_id + 1}

@app.route("/notes", methods=("POST",))
def add():
    return {"created": True}, 201

for call in [("GET", "/"), ("GET", "/notes/41"), ("GET", "/notes/abc"), ("POST", "/notes"), ("GET", "/notes")]:
    print(*call, "->", *app.handle(*call))

@@ fl-context | Application and request context
#why
"Working outside of application context" is Flask's most famous error. Explaining it shows that you know how `request` can be a global and still be different for each user.
#model
`request` is like the word **"today"**. Everyone uses the same word, but it means something else depending on when you say it. Say it outside of time, and it means nothing.
#body
### Two contexts

| Context | Gives you | Lives |
|---|---|---|
| Application | `current_app`, `g` | During a request or a command |
| Request | `request`, `session` | During one request |

These names aren't normal globals. They're **proxies** that look up the value for the current request, using Python's `contextvars`. Two requests at the same time see different objects.

### g for one request

```
import sqlite3
from flask import Flask, current_app, g

def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE"])
    return g.db

def close_db(error=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()

def create_app():
    app = Flask(__name__)
    app.config["DATABASE"] = ":memory:"
    app.teardown_appcontext(close_db)

    @app.get("/")
    def index():
        same = get_db() is get_db()
        return {"same_connection": same}

    return app
```

`g` is **empty again** for the next request. For data that stays, use the session or a database.

### Outside a request

```
app = create_app()
with app.app_context():
    print(get_db().execute("select 1").fetchone())
```

Scripts, tests and background jobs must open the context themselves. Commands with `@app.cli.command` get one automatically.

### Hooks

`before_request` can answer early, for example when someone isn't signed in. `after_request` can change the response. `teardown_request` always runs, also after an error.
#pit
`current_app` at import time :: No app exists yet. Use it inside functions.
Using `request` in a thread or Celery task :: The context isn't there. Pass the values you need.
Storing the user in `g` and expecting it in the next request :: `g` lasts for one request only.
Forgetting to return the response in `after_request` :: Flask needs it and raises an error.
#iq
Application context vs request context? :: The application context has the app and `g`. The request context has the request and the session. During a request both are active.
How can `request` be global and thread-safe? :: It's a proxy. Each access looks up the object of the current context, which is stored in a context variable per thread or task.
What is `g`? :: A place for data during one request, such as a database connection or the current user.
What causes "Working outside of application context"? :: Code uses `current_app`, `g` or an extension without an active app. Open one with `with app.app_context()`.
`before_request` vs `teardown_request`? :: The first runs before the view and can answer itself. The second runs at the very end, even after an error, and is for cleaning up.
#take
- `request` and `current_app` are proxies.
- `g` lives for one request.
- Scripts need `app.app_context()`.
- Clean up in teardown.
#check
A script calls db.create_all() and fails with "outside of application context". Fix? || Import request || *Wrap it in with app.app_context() || Use g || Start the server first :: The extension needs to know which app is meant.
What happens to g.user at the end of the request? || It's saved in the cookie || It stays for the next request || *It's gone || It moves to the session :: Use session for data that must stay.
#cards
Per-request storage in Flask :: `g`
Open a context in a script :: `with app.app_context():`
Cleanup that always runs :: `teardown_appcontext`
#py How request can be a global
# Flask's trick: a proxy that looks up the current value.
from contextvars import ContextVar
import asyncio

_current = ContextVar("request")

class Proxy:
    def __getattr__(self, name):
        try:
            return getattr(_current.get(), name)
        except LookupError:
            raise RuntimeError("Working outside of request context") from None

class Request:
    def __init__(self, user):
        self.user = user

request = Proxy()               # one global name

def view():
    return f"Hello {request.user}"   # no argument needed

async def serve(user, delay):
    _current.set(Request(user))
    await asyncio.sleep(delay)       # other requests run here
    print(view())

async def main():
    await asyncio.gather(serve("Asha", 0.02), serve("Ravi", 0.01))

await main()

try:
    view()
except RuntimeError as e:
    print("Error:", e)

@@ fl-db | Databases, forms and login in Flask
#why
Flask has no ORM and no login, so interviewers ask which extensions you'd use and how they work with the app factory.
#model
Extensions are **appliances with a plug**. You buy them without a house (`db = SQLAlchemy()`), and plug them in when the house is built (`db.init_app(app)`).
#body
```
from flask import Flask, abort, request, session
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import select
from sqlalchemy.orm import Mapped, mapped_column
from werkzeug.security import check_password_hash, generate_password_hash

db = SQLAlchemy()

class User(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(unique=True)
    password_hash: Mapped[str]

def create_app(config=None):
    app = Flask(__name__)
    app.config.from_mapping({
        "SQLALCHEMY_DATABASE_URI": "sqlite://",
        "SECRET_KEY": "from-the-environment",
        "SESSION_COOKIE_SAMESITE": "Lax",
        "SESSION_COOKIE_SECURE": True,
    } | (config or {}))
    db.init_app(app)

    @app.post("/signup")
    def signup():
        data = request.get_json()
        user = User(email=data["email"], password_hash=generate_password_hash(data["password"]))
        db.session.add(user)
        db.session.commit()
        return {"id": user.id}, 201

    @app.post("/login")
    def login():
        data = request.get_json()
        user = db.session.scalar(select(User).where(User.email == data["email"]))
        if not user or not check_password_hash(user.password_hash, data["password"]):
            abort(401)
        session.clear()
        session["user_id"] = user.id
        return {"ok": True}

    @app.get("/me")
    def me():
        user = db.session.get(User, session.get("user_id", 0)) or abort(401)
        return {"email": user.email}

    return app
```

### Flask's session is a signed cookie

The data itself is **in the cookie**. The user can read it but not change it, because it's signed with `SECRET_KEY`. Store only an id. For data on the server, use Flask-Session with Redis.

### Common extensions

| Need | Extension |
|---|---|
| Database | Flask-SQLAlchemy |
| Migrations | Flask-Migrate (Alembic) |
| Login | Flask-Login |
| Forms and CSRF | Flask-WTF |
| JSON validation | Pydantic or Marshmallow |
| Rate limits | Flask-Limiter |

Flask has **no CSRF protection of its own**. With forms and cookies you must add it.
#pit
Secrets in `session` :: The cookie can be decoded by the user. It's signed, not encrypted.
A weak or public `SECRET_KEY` :: Anyone can create a valid session and become admin.
`db = SQLAlchemy(app)` with a factory :: The app doesn't exist yet. Use `init_app`.
Building SQL with f-strings :: SQL injection. Use the query builder or parameters.
#iq
How do Flask sessions work? :: The data is stored in a cookie and signed with the secret key. The server keeps nothing. Users can read it but can't change it without breaking the signature.
Why `init_app`? :: The extension is created without an app and connected later in the factory. So models can import `db` without importing the app.
How do you handle authentication in Flask? :: Flask-Login for pages with sessions: it loads the user and protects views. For APIs, tokens and a decorator that checks them.
How do you protect a Flask app against CSRF? :: With `CSRFProtect` from Flask-WTF, which adds a token to forms, and with `SameSite` cookies.
How do you validate JSON in Flask? :: With Pydantic or Marshmallow in the view. Flask itself doesn't check anything.
#take
- `init_app` connects an extension.
- The session cookie is readable.
- Protect `SECRET_KEY`.
- CSRF and validation are your job.
#check
Where is the data of Flask's default session stored? || In Redis || In a file || *In the user's cookie || In g :: It's signed with SECRET_KEY.
A Flask form uses a login cookie. What must you add yourself? || Routing || *CSRF protection || Escaping in templates || A session :: Django has it built in, Flask doesn't.
#cards
Connect an extension in the factory :: `db.init_app(app)`
What signs the session cookie :: `SECRET_KEY`
CSRF in Flask :: Flask-WTF, `CSRFProtect`

@@ fl-testing | Errors, testing and deployment
#why
The end of a Flask interview is practical: one error format, a test client and how the app runs in production.
#model
The test client is a **play telephone**. It talks to your app exactly like a browser, but there's no line and no server.
#body
### One error format

```
from flask import Flask, abort
from werkzeug.exceptions import HTTPException

def create_app(config=None):
    app = Flask(__name__)
    app.config.from_mapping(config or {})

    @app.errorhandler(HTTPException)
    def http_error(e):
        return {"error": {"status": e.code, "message": e.description}}, e.code

    @app.errorhandler(Exception)
    def bug(e):
        app.logger.exception("Unhandled error")
        return {"error": {"status": 500, "message": "Something went wrong"}}, 500

    @app.get("/orders/<int:order_id>")
    def order(order_id):
        if order_id != 1:
            abort(404, "No such order")
        return {"id": 1}

    @app.get("/boom")
    def boom():
        raise RuntimeError("secret detail")

    return app
```

Flask chooses the **most specific** handler. `abort(404)` is an `HTTPException`, so it doesn't reach the general one.

### Tests with pytest

```
import pytest

@pytest.fixture
def client():
    return create_app({"TESTING": True}).test_client()

def test_unknown_order(client):
    res = client.get("/orders/9")
    assert res.status_code == 404
    assert res.json["error"]["message"] == "No such order"

def test_bug_shows_no_details(client):
    res = client.get("/boom")
    assert res.status_code == 500
    assert b"secret" not in res.data
```

`client.session_transaction()` lets you set the session before a request, for example to be signed in.

### In production

- **Gunicorn** with several workers: `gunicorn "app:create_app()" --workers 4`.
- Behind a proxy, `ProxyFix` makes Flask read the real address and protocol. Set exactly the number of proxies you have.
- Flask is **WSGI**: one worker thread handles one request at a time. `async def` views work, but each still occupies a worker. For many long waits, Quart or FastAPI fit better.
#pit
`debug=True` in production :: The debugger lets anyone who unlocks it run Python code on your server.
One global app for all tests :: Data from one test changes the next.
Catching `Exception` without logging :: You never hear about the bug.
Long work in a request :: It occupies a worker. Give it to Celery or RQ.
#iq
How do you handle errors in Flask? :: With `@app.errorhandler` for `HTTPException` and for unknown errors. `abort(404)` raises the matching exception from anywhere.
How do you test a Flask app? :: A fixture creates the app with test settings, and `test_client()` sends requests without a server.
How do you deploy Flask? :: As a WSGI app with Gunicorn in a container, behind a proxy or load balancer, with settings from the environment.
Does Flask support async? :: It allows `async def` views, but each request still occupies a worker. It helps to do several calls at once inside a view, not to serve more users.
When would you choose Flask today? :: For a small service, an internal tool, or an existing Flask codebase. For a new typed API I'd look at FastAPI, and for a full product at Django.
#take
- Handlers for known and unknown errors.
- `test_client()` needs no server.
- Gunicorn in production, never debug mode.
- Async views don't make Flask an async framework.
#check
A view is async def and waits 10 seconds. Can the same sync worker serve others meanwhile? || Yes, always || Yes, with TESTING || *No, the worker is occupied || Only GET requests :: Flask is WSGI. Use more workers or an ASGI framework.
#cards
Stop with a status from anywhere :: `abort(404)`
Requests in tests without a server :: `app.test_client()`
Real client address behind a proxy :: `ProxyFix`
