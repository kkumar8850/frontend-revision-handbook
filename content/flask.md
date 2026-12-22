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

@@ fl-rest | REST APIs in Flask: validation, pagination and versions
#why
Most Flask jobs today are APIs, not HTML pages. Interviewers ask how you'd validate input, return consistent errors, paginate and document an API in Flask, which doesn't do these things by itself the way FastAPI does.
#model
Flask is a **kitchen with a stove and a sink, nothing else**. You choose your own knives and pots. For an API, the usual set is a validation library, a pagination helper and a way to describe the menu.
#body
### Routes for a resource

```
from flask import Blueprint, request, abort

bp = Blueprint("orders", __name__, url_prefix="/api/v1/orders")

@bp.get("")
def list_orders(): ...

@bp.post("")
def create_order(): ...

@bp.get("/<int:order_id>")
def get_order(order_id): ...

@bp.patch("/<int:order_id>")
def update_order(order_id): ...
```

`<int:order_id>` returns 404 for `/orders/abc` before your code runs. The `/v1/` prefix lets you change the API later without breaking old apps.

### Validating input with Pydantic

```
from pydantic import BaseModel, Field, ValidationError

class OrderIn(BaseModel):
    item: str = Field(min_length=1, max_length=80)
    qty: int = Field(gt=0, le=100)
    pincode: str = Field(pattern=r"^\d{6}$")

@bp.post("")
def create_order():
    try:
        data = OrderIn.model_validate(request.get_json(silent=True) or {})
    except ValidationError as e:
        return {"error": {"code": "invalid", "fields": e.errors(include_url=False)}}, 422
    order = service.create(data)
    return {"id": order.id, "item": order.item, "qty": order.qty}, 201
```

Marshmallow is the older common choice and works the same way: a schema loads and checks input and dumps output. Never pass `request.json` straight into a model, or users can set fields like `is_paid`.

### Output

Return only what the client needs. A response schema, or a small function that builds the dict, stops internal fields such as password hashes from leaking.

### Pagination

```
@bp.get("")
def list_orders():
    limit = min(request.args.get("limit", 20, type=int), 100)
    after = request.args.get("after", type=int)
    q = Order.query.order_by(Order.id)
    if after:
        q = q.filter(Order.id > after)
    items = q.limit(limit + 1).all()
    return {
        "data": [o.to_dict() for o in items[:limit]],
        "next": items[limit - 1].id if len(items) > limit else None,
    }
```

Cursor pagination with `after` stays fast on big tables and doesn't skip rows when new ones are added. Always cap `limit`.

### Consistent errors

Register handlers once, so every error has the same shape:

```
@app.errorhandler(HTTPException)
def http_error(e):
    return {"error": {"code": e.name.lower().replace(" ", "_"), "message": e.description}}, e.code
```

### Documentation and extensions

| Extension | Adds |
|---|---|
| flask-smorest | Marshmallow schemas, OpenAPI docs, pagination |
| APIFlask | A Flask-based framework with validation and OpenAPI built in |
| Flask-RESTX | Resources and Swagger UI, older style |
| Flask-CORS | CORS headers |

If a team wants all of this built in, that's an argument for FastAPI. Flask's strength is that you choose.

### Class-based views

```
from flask.views import MethodView

class OrderAPI(MethodView):
    def get(self, order_id): ...
    def patch(self, order_id): ...
    def delete(self, order_id): ...

bp.add_url_rule("/<int:order_id>", view_func=OrderAPI.as_view("order"))
```

One class per resource, one method per HTTP verb.
#pit
Saving `request.json` directly into a model :: Users can set any field. Validate into a schema first.
No limit on page size :: `?limit=1000000` loads the whole table.
Different error shapes from different routes :: Clients need special cases. Use central error handlers.
Offset pagination on huge tables :: Deep pages get slow and rows can be skipped. Use a cursor.
#iq
How do you validate request data in Flask? :: Load the JSON into a Pydantic model or a Marshmallow schema, return 422 with field errors if it fails, and only use the validated data.
How do you return consistent errors in a Flask API? :: Register error handlers for `HTTPException` and for unexpected exceptions that return the same JSON shape, and raise errors with `abort` in the views.
How would you paginate a Flask API? :: Cap the page size, and prefer cursor pagination with an `after` id or timestamp, returning the next cursor. Offset pagination is simpler but slows down on deep pages.
How do you document a Flask API? :: With an extension such as flask-smorest or APIFlask that builds an OpenAPI description from the schemas and serves Swagger UI.
What is `MethodView`? :: A class-based view where each HTTP method is a class method, registered once for a resource's URL.
How do you version an API in Flask? :: Put the version in the URL prefix of the blueprints, such as `/api/v1`, and keep old versions working until clients have moved.
#take
- Validate into a schema, never trust `request.json`.
- Shape the output on purpose.
- Cap page size, prefer cursors.
- Central error handlers.
- Extensions add OpenAPI docs.
#check
A client sends {"item": "pen", "is_paid": true} and the order is marked paid. The cause? || Missing pagination || *The JSON was saved without a schema || CORS || A missing blueprint :: Validate into a schema with only the allowed fields.
Which page size setting is safe? || limit taken as sent || *min(requested limit, 100) || no limit || limit=0 :: Always cap it.
#cards
Validate JSON in Flask with Pydantic :: `Model.model_validate(request.get_json())`
One class per resource :: `MethodView`
OpenAPI docs for Flask :: flask-smorest or APIFlask

@@ fl-auth | Authentication in Flask: Flask-Login, JWT, CORS and limits
#why
"How do you add login to a Flask app?" has two answers, sessions for web pages and tokens for APIs, and interviewers want to hear when to use which. Follow-ups cover protecting routes, roles, CORS and rate limits.
#model
A session is **a wristband at a concert**: the venue remembers you, and the band shows you belong. A token is **a printed ticket**: you carry it, and every gate checks the ticket itself.
#body
### Passwords

```
from werkzeug.security import generate_password_hash, check_password_hash

user.password_hash = generate_password_hash(password)        # scrypt by default
check_password_hash(user.password_hash, attempt)
```

Werkzeug, which Flask is built on, includes safe password hashing. Never store passwords in plain text.

### Sessions with Flask-Login

```
from flask_login import LoginManager, login_user, logout_user, login_required, current_user

login_manager = LoginManager()

@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))

@bp.post("/login")
def login():
    user = User.query.filter_by(email=request.form["email"]).first()
    if not user or not check_password_hash(user.password_hash, request.form["password"]):
        return {"error": "Wrong email or password"}, 401
    login_user(user)
    return {"ok": True}

@bp.get("/orders")
@login_required
def my_orders():
    return [o.to_dict() for o in current_user.orders]
```

The user id goes into Flask's signed session cookie. Set `SESSION_COOKIE_SECURE`, `SESSION_COOKIE_HTTPONLY` and `SESSION_COOKIE_SAMESITE`, and use Flask-WTF for CSRF protection on forms.

### Tokens with Flask-JWT-Extended

```
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity

@bp.post("/token")
def token():
    user = authenticate(request.json)
    return {"access_token": create_access_token(identity=str(user.id))}

@bp.get("/me")
@jwt_required()
def me():
    return {"id": get_jwt_identity()}
```

Keep access tokens short-lived, use refresh tokens, and keep a deny list if tokens must be revocable before they expire.

### Which one?

| Client | Usually |
|---|---|
| Server-rendered pages, or a frontend on the same domain | Session cookie with Flask-Login |
| Mobile apps, other services | Bearer tokens (JWT or opaque) |
| A frontend on another domain | Cookies with CORS and credentials, or tokens |

### Roles

```
from functools import wraps

def role_required(role):
    def deco(fn):
        @wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if current_user.role != role:
                abort(403)
            return fn(*args, **kwargs)
        return wrapper
    return deco
```

Also check **ownership** inside the view: a user may only see their own order, whatever their role.

### CORS

```
from flask_cors import CORS
CORS(app, resources={r"/api/*": {"origins": ["https://shop.example.com"]}}, supports_credentials=True)
```

List the allowed origins. `*` with credentials is refused by browsers, and reflecting any origin is a security hole.

### Rate limits

```
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(get_remote_address, app=app, storage_uri="redis://localhost:6379")

@bp.post("/login")
@limiter.limit("5 per minute")
def login(): ...
```

Store the counters in Redis so all workers share them. Behind a proxy, use `ProxyFix` so the real client address is used.
#pit
Checking only `@login_required` :: Signed-in users can still read other users' data. Check ownership.
Long-lived JWTs without a way to revoke them :: A stolen token works for weeks.
CORS with every origin allowed :: Any website can call the API with the user's cookies if credentials are allowed.
Rate limits stored in memory :: Each worker has its own counter, so the real limit is much higher.
#iq
How do you add login to a Flask app? :: For web pages, Flask-Login with a user loader, hashed passwords and secure session cookie settings plus CSRF protection. For APIs, tokens with an extension such as Flask-JWT-Extended.
Session vs token authentication? :: A session stores the login on the server side or in a signed cookie and suits browsers. A token is sent with each request and suits mobile apps and services. Tokens are harder to revoke.
How do you hash passwords in Flask? :: With `werkzeug.security.generate_password_hash` and `check_password_hash`, or a library like argon2-cffi.
How do you restrict a route to admins? :: A decorator that requires login and checks the user's role, returning 403 otherwise, plus ownership checks inside views.
How do you configure CORS in Flask? :: With Flask-CORS, listing exact allowed origins for the API routes and enabling credentials only if cookies are used.
How do you add rate limiting to Flask? :: With Flask-Limiter, limits per route such as "5 per minute" on login, and Redis as shared storage across workers.
#take
- Sessions for pages, tokens for apps and services.
- Hash passwords with Werkzeug or Argon2.
- Login plus role plus ownership.
- Exact CORS origins.
- Rate limits in Redis.
#check
@login_required is on /orders/<id>. A signed-in user opens someone else's order. What's missing? || CORS || *An ownership check || A JWT || A rate limit :: Being signed in doesn't mean owning the order.
Flask-Limiter with 4 workers and memory storage, limit 5 per minute. Real limit? || 5 || *Up to 20 || 1 || Unlimited :: Each worker counts separately.
#cards
Current user in Flask-Login :: `current_user`
Protect a route with a JWT :: `@jwt_required()`
Rate limiting extension :: Flask-Limiter

@@ fl-scale | Larger Flask apps: config, CLI, migrations and background jobs
#why
When a Flask app grows, interviewers ask how it's organised: settings per environment, database migrations, custom commands, background jobs and signals. These show whether you've maintained a real Flask codebase.
#model
A growing Flask app is a **shop that becomes a chain**. The first shop could keep everything in the owner's head. A chain needs written settings for each branch, a way to change all shelves the same way (migrations), and staff for work behind the counter (background jobs).
#body
### Configuration

```
class Config:
    SQLALCHEMY_DATABASE_URI = os.environ["DATABASE_URL"]
    SECRET_KEY = os.environ["SECRET_KEY"]

class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "postgresql://localhost/shop_test"

def create_app(config=Config):
    app = Flask(__name__)
    app.config.from_object(config)
    app.config.from_prefixed_env()          # FLASK_SOMETHING=... from the environment
    ...
```

Secrets come from the environment, never from the code. Fail at startup if one is missing.

### Migrations with Flask-Migrate

```
flask db init                  # once
flask db migrate -m "add pincode to orders"
flask db upgrade
```

Flask-Migrate wraps **Alembic**. `migrate` writes a script by comparing models with the database. Always read it: renames often appear as a drop and an add, which loses data. Run `upgrade` as a separate deploy step, before the new code starts.

### Custom commands

```
import click

@app.cli.command("expire-carts")
@click.option("--days", default=30)
def expire_carts(days):
    """Remove carts older than N days."""
    count = cart_service.expire(days)
    click.echo(f"Removed {count} carts")
```

```
flask expire-carts --days 7
```

Commands run inside the app context, so models and settings work. Good for maintenance, data fixes and scheduled jobs.

### Background jobs

Long work doesn't belong in a request. With Celery, tasks need the app context:

```
from celery import Celery, Task

def celery_init_app(app):
    class FlaskTask(Task):
        def __call__(self, *args, **kwargs):
            with app.app_context():
                return self.run(*args, **kwargs)
    celery = Celery(app.name, task_cls=FlaskTask)
    celery.config_from_object(app.config["CELERY"])
    app.extensions["celery"] = celery
    return celery
```

RQ is a simpler alternative that uses only Redis.

### Signals

Flask has signals such as `request_started`, `request_finished` and `got_request_exception`, and extensions add their own, such as `user_logged_in`. They're useful for logging and metrics. For business logic, a direct function call is easier to follow.

### Structure of a larger app

```
shop/
  __init__.py        create_app, extensions
  extensions.py      db, migrate, login_manager, limiter
  orders/
    routes.py        blueprint
    service.py       business rules, no Flask imports
    models.py
  users/...
tests/
migrations/
```

Keeping business rules in `service.py`, without `request` or `g`, makes them easy to test and reuse in CLI commands and jobs.

### Logging and monitoring

Use `app.logger` or the `logging` module with JSON output, add a request id to each log line in a `before_request` hook, and send errors to a tool such as Sentry.
#pit
Trusting autogenerated migrations :: A renamed column becomes drop and add, and the data is gone. Read and edit the script.
Running migrations when the app starts :: Several workers race to migrate. Run them once as a deploy step.
Business logic inside views :: Jobs and commands can't reuse it, and tests need a request.
Celery tasks without the app context :: Database access fails with "working outside of application context".
#iq
How do you manage configuration in Flask? :: Config classes per environment loaded in the app factory, with secrets and URLs from environment variables, and a check at startup that required settings exist.
How do database migrations work in Flask? :: With Flask-Migrate, which wraps Alembic: `flask db migrate` generates a script from model changes, you review it, and `flask db upgrade` applies it as a deploy step.
How do you add a custom command to Flask? :: With `@app.cli.command()` and Click options. It runs inside the app context, so models and config are available.
How do you run background jobs in a Flask app? :: With Celery or RQ, making sure each task runs inside the app context, for example with a custom Celery task class.
How do you structure a large Flask app? :: An app factory, extensions in one module, a blueprint per feature, business logic in service modules without Flask globals, and separate folders for tests and migrations.
What are Flask signals? :: Notifications sent at points like the start and end of a request or on exceptions, which other code can subscribe to. Good for logging, not for core business logic.
#take
- Config classes and environment variables.
- Read every generated migration.
- CLI commands for maintenance.
- Jobs need the app context.
- Business rules outside the views.
#check
flask db migrate produced a drop column and an add column for a rename. What should you do? || Run it || *Edit the script to rename the column || Delete migrations || Use create_all :: Otherwise the data in the old column is lost.
A Celery task says "working outside of application context". The fix? || Restart Redis || *Run the task inside app.app_context() || Use RQ || Add a blueprint :: The task needs the Flask app context for db and config.
#cards
Wrapper for Alembic in Flask :: Flask-Migrate
Add a command to the flask CLI :: `@app.cli.command()`
Simple Redis job queue for Python :: RQ
