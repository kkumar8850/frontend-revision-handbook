@@ rw-axum | axum: routes, extractors and responses
#why
axum is the web framework most new Rust services use. Interviewers ask how a handler gets its data, in which order the parameters must stand, and how state is shared. All three come down to one idea: extractors.
#model
A handler is a **chef who reads the order slip**: "I need the table number, the order, and the key to the store room." The waiter, axum, collects these things from the request. If one is missing, the chef isn't even disturbed.
#body
```rust test
use axum::{extract::{Path, Query, State}, http::StatusCode, response::IntoResponse, routing::get, Json, Router};
use serde::{Deserialize, Serialize};
use std::{collections::HashMap, sync::{Arc, RwLock}};

#[derive(Clone, Serialize)]
struct Order { id: u64, item: String }

#[derive(Deserialize)]
struct NewOrder { item: String }

#[derive(Deserialize)]
struct Filter { limit: Option<usize> }

#[derive(Clone, Default)]
struct App { orders: Arc<RwLock<HashMap<u64, Order>>> }

async fn one(State(app): State<App>, Path(id): Path<u64>) -> Result<Json<Order>, StatusCode> {
    app.orders.read().unwrap().get(&id).cloned().map(Json).ok_or(StatusCode::NOT_FOUND)
}

async fn list(State(app): State<App>, Query(f): Query<Filter>) -> Json<Vec<Order>> {
    Json(app.orders.read().unwrap().values().take(f.limit.unwrap_or(20)).cloned().collect())
}

async fn create(State(app): State<App>, Json(new): Json<NewOrder>) -> impl IntoResponse {
    let mut orders = app.orders.write().unwrap();
    let id = orders.len() as u64 + 1;
    let order = Order { id, item: new.item };
    orders.insert(id, order.clone());
    (StatusCode::CREATED, [("location", format!("/orders/{id}"))], Json(order))
}

fn router(app: App) -> Router {
    Router::new()
        .route("/orders", get(list).post(create))
        .route("/orders/{id}", get(one))
        .with_state(app)
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{body::Body, http::Request};
    use tower::ServiceExt;

    #[tokio::test]
    async fn creates_and_reads() {
        let app = router(App::default());
        let req = Request::post("/orders").header("content-type", "application/json").body(Body::from(r#"{"item":"book"}"#)).unwrap();
        assert_eq!(app.clone().oneshot(req).await.unwrap().status(), 201);
        for (path, want) in [("/orders/1", 200), ("/orders/9", 404), ("/orders/x", 400)] {
            let res = app.clone().oneshot(Request::get(path).body(Body::empty()).unwrap()).await.unwrap();
            assert_eq!(res.status(), want, "{path}");
        }
    }
}
```

### Extractors

Each parameter says what it needs, and axum takes it from the request: `Path`, `Query`, `Json`, `HeaderMap`, `State`, and your own types. If it fails, axum answers by itself, for example 400 for `/orders/x`, or 422 for JSON with a missing field.

**The extractor that reads the body must come last**, because a body can be read only once. `Json`, `Form`, `String` and `Bytes` are such extractors.

### Responses

Everything that implements `IntoResponse` can be returned: a string, `Json`, a status code, or a tuple of status, headers and body. A `Result` works too, if both sides can be turned into a response.

### State

`State` is **cloned** for each request. So put an `Arc` around large things. A database pool already is one inside. If you forget `with_state`, the program doesn't compile, and that's the advantage over `Extension`, which fails at run time.

### When the error message is unreadable

"The trait `Handler` is not implemented" has four usual causes: the body extractor isn't last, a parameter isn't an extractor, the return type isn't a response, or the future isn't `Send`. Put `#[axum::debug_handler]` above the function, and the compiler names the real problem.

### axum or Actix Web?

axum comes from the Tokio team and uses `tower`, so its middleware works with other libraries too. Actix Web is older, also very fast, and has its own ecosystem. In most services, the database decides the speed and not the framework.
#pit
Json before State or Path :: It doesn't compile, because the body must be read last.
std::sync::RwLock guard across an await :: The future isn't Send any more. Keep the lock in a block without await.
"/orders/:id" :: That's the old form. Since axum 0.8 it's "/orders/{id}".
Global statics for the database :: Use State, so that tests can pass their own.
#iq
What is an extractor in axum? :: A type that knows how to get itself out of a request, such as Path, Query, Json or State. I list them as parameters. If one fails, axum answers with an error before my function runs.
Why must Json be the last parameter of an axum handler? :: Because it reads the body, and the body is a stream that can be read only once. The other extractors only look at the method, the path and the headers.
How do you share state between handlers? :: With a struct that implements Clone, passed to with_state, and the State extractor. Expensive parts are behind an Arc. Data that changes also needs a lock, or better, it lives in the database.
What can a handler return? :: Anything that implements IntoResponse: text, JSON, a status code, or a tuple of status, headers and body. With a Result, the error type must also be a response, which is the place for central error handling.
How do you test an axum application? :: I build the router and call it directly with oneshot from tower, without a network. I send a request and check the status and the body. For the whole system, I start it on a free port.
Why would you choose Rust for a web service? :: For high load with low and steady latency, little memory, and strong guarantees from the compiler. The price is slower development and fewer experienced people. For an ordinary service with a database, Go or Java is often good enough.
#take
- Parameters are extractors.
- The body comes last.
- State is cloned, so use Arc.
- Return anything that is IntoResponse.
- debug_handler for readable errors.
#check
async fn create(Json(b): Json<New>, State(app): State<App>) doesn't compile as a handler. Why? || State is private || *The body extractor must be last || Json needs a lifetime || create must be pub :: Change the order of the two parameters.
What does axum answer if the path is /orders/abc and the handler expects Path<u64>? || 404 || *400 || 500 || 200 :: The extractor fails, and the handler isn't called.
#cards
Path with a parameter in axum 0.8 :: "/orders/{id}"
Status with a body :: (StatusCode::CREATED, Json(x))
Call a router in a test :: app.oneshot(request).await
Better error messages for handlers :: #[axum::debug_handler]

@@ rw-errors | Errors, validation and middleware with tower
#why
After the first handler comes the question "and what does the client see if the database is down?". You should be able to turn one error type into responses, and to add timeouts, logging and authentication without touching each handler.
#model
A `tower` layer is a **coat for a service**. You can put several on, one over the other. The request passes them from the outside in, and the response from the inside out.
#body
### One error type for the whole API

```rust test
use axum::{extract::{FromRequestParts, Request}, http::{request::Parts, StatusCode}, middleware::{self, Next}, response::{IntoResponse, Response}, routing::get, Json, Router};
use serde_json::json;

#[derive(Debug, thiserror::Error)]
enum ApiError {
    #[error("{0} not found")]
    NotFound(&'static str),
    #[error("{0}")]
    Invalid(String),
    #[error("please sign in")]
    Unauthorized,
    #[error(transparent)]
    Internal(#[from] anyhow::Error),
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let code = match &self {
            Self::NotFound(_) => StatusCode::NOT_FOUND,
            Self::Invalid(_) => StatusCode::BAD_REQUEST,
            Self::Unauthorized => StatusCode::UNAUTHORIZED,
            Self::Internal(e) => {
                tracing::error!("{e:#}");                     // the details go into the log
                return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({"error": "internal error"}))).into_response();
            }
        };
        (code, Json(json!({"error": self.to_string()}))).into_response()
    }
}

// An extractor of your own: whoever asks for a User gets one, or the request ends with 401.
struct User { name: String }

impl<S: Send + Sync> FromRequestParts<S> for User {
    type Rejection = ApiError;
    async fn from_request_parts(parts: &mut Parts, _: &S) -> Result<Self, ApiError> {
        let value = parts.headers.get("authorization").and_then(|v| v.to_str().ok()).ok_or(ApiError::Unauthorized)?;
        match value.strip_prefix("Bearer ") {
            Some("good-token") => Ok(User { name: "asha".into() }),   // verify a real token here
            _ => Err(ApiError::Unauthorized),
        }
    }
}

async fn me(user: User) -> Result<String, ApiError> { Ok(user.name) }
async fn broken() -> Result<String, ApiError> { Err(anyhow::anyhow!("password=secret, host=db1"))? }

async fn request_id(req: Request, next: Next) -> Response {
    let mut res = next.run(req).await;
    res.headers_mut().insert("x-request-id", "r-1".parse().unwrap());
    res
}

fn router() -> Router {
    Router::new().route("/me", get(me)).route("/broken", get(broken)).layer(middleware::from_fn(request_id))
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::body::{to_bytes, Body};
    use tower::ServiceExt;

    async fn call(path: &str, auth: &str) -> (u16, bool, String) {
        let req = Request::get(path).header("authorization", auth).body(Body::empty()).unwrap();
        let res = router().oneshot(req).await.unwrap();
        let (code, id) = (res.status().as_u16(), res.headers().contains_key("x-request-id"));
        (code, id, String::from_utf8(to_bytes(res.into_body(), 1000).await.unwrap().to_vec()).unwrap())
    }

    #[tokio::test]
    async fn answers() {
        assert_eq!(call("/me", "Bearer good-token").await, (200, true, "asha".into()));
        assert_eq!(call("/me", "Bearer x").await.0, 401);
        let (code, _, body) = call("/broken", "").await;
        assert_eq!(code, 500);
        assert!(!body.contains("secret"));
    }
}
```

Handlers now simply use `?`. Unexpected errors become `Internal`: the client sees "internal error", and the log shows the whole chain.

### Your own extractor

The `User` above is the nicest part. A handler that has a `User` in its parameters **can't** be called without a login. Nobody can forget the check, because it's part of the type.

### Layers from tower-http

```rust ok
use axum::{http::StatusCode, routing::get, Router};
use std::time::Duration;
use tower::ServiceBuilder;
use tower_http::{limit::RequestBodyLimitLayer, timeout::TimeoutLayer, trace::TraceLayer};

fn app() -> Router {
    Router::new().route("/", get(|| async { "hi" })).layer(
        ServiceBuilder::new()
            .layer(TraceLayer::new_for_http())
            .layer(TimeoutLayer::with_status_code(StatusCode::REQUEST_TIMEOUT, Duration::from_secs(10)))
            .layer(RequestBodyLimitLayer::new(1024 * 1024)),
    )
}
```

**The order:** with `ServiceBuilder`, the first layer is the outermost, so it's read from top to bottom. With several `.layer()` calls on the router, the **last** one is the outermost. And a layer only covers the routes that were added **before** it.

### Validation

serde checks the shape: missing fields and wrong types. For rules such as length or format, use the `garde` or `validator` crate, or better, types that can't be wrong: `Email::parse(text)?` returns an `Email`, and every function behind it can rely on that. The phrase for it is **"parse, don't validate"**.
#pit
The text of the error in a 500 response :: It may contain SQL, hosts or passwords. Log it, and send something general.
.route() after .layer() :: The new route isn't covered by the layer, not even by the authentication.
A timeout layer and database work :: The future is dropped in the middle. Transactions roll back, but work outside of them may be half done.
unwrap in a handler :: The connection is closed without a response. Use ?, and a CatchPanicLayer as a safety net.
#iq
How do you handle errors in an axum service? :: With one enum for the API that implements IntoResponse. Known cases get their status code and a clear message. Everything else is converted from anyhow into an internal error, whose details are only logged. Handlers just use the question mark.
What is tower? :: A library with a common interface for services: a request goes in, a future with a response comes out. Layers wrap a service with timeouts, limits, tracing or retries. axum, tonic and others use it, so the same middleware fits everywhere.
In which order do middleware layers run in axum? :: For several calls of layer on a router, the one added last is the outermost and runs first. With a ServiceBuilder it's the other way round, from top to bottom, which is easier to read.
How do you make sure that no protected route misses the login check? :: I write an extractor for the user. A handler that needs the user has it as a parameter, and without a valid token it isn't called. In addition, I put the protected routes into one router with an authentication layer.
What does parse, don't validate mean? :: I turn input into a type that can only hold valid values, right at the border. After that, no function has to check again, and the compiler makes sure that nobody passes the raw string.
What happens if a handler panics? :: The task ends, and the client gets no proper response, but the server goes on with other requests. With a catch-panic layer, I can return a 500. The real solution is not to panic on input.
#take
- One ApiError with IntoResponse.
- Details into the log, general text to the client.
- A User extractor can't be forgotten.
- ServiceBuilder: top is outermost.
- Parse into types at the border.
#check
Router::new().route("/a", ..).layer(auth).route("/b", ..) Which routes are protected? || Both || *Only /a || Only /b || Neither :: A layer covers only what was added before it.
What should a client see when the database connection fails? || The error text of the driver || *A 500 or 503 with a general message and a request id || A 404 || An empty 200 :: The id lets you find the details in the log.
#cards
Turn an error type into a response :: impl IntoResponse for ApiError
Own extractor without the body :: FromRequestParts
Middleware from an async function :: middleware::from_fn
Ready-made layers :: tower-http

@@ rw-sqlx | Databases with SQLx
#why
SQLx checks your SQL against a real database while compiling. That's the feature to mention. Then come the usual questions: pool, transactions, migrations, and how it compares with Diesel.
#model
Writing SQL in strings is like **dictating a letter in a language you can't read**. SQLx is the proofreader who compares every sentence with the dictionary before the letter leaves the house.
#body
```rust ok
use sqlx::{postgres::{PgPool, PgPoolOptions}, FromRow};
use std::time::Duration;

#[derive(Debug, FromRow)]
struct Order { id: i64, item: String, note: Option<String> }

async fn connect(url: &str) -> Result<PgPool, sqlx::Error> {
    PgPoolOptions::new().max_connections(20).acquire_timeout(Duration::from_secs(3)).connect(url).await
}

async fn find(pool: &PgPool, id: i64) -> Result<Option<Order>, sqlx::Error> {
    sqlx::query_as("SELECT id, item, note FROM orders WHERE id = $1").bind(id).fetch_optional(pool).await
}

async fn transfer(pool: &PgPool, from: i64, to: i64, amount: i64) -> Result<(), sqlx::Error> {
    let mut tx = pool.begin().await?;
    let done = sqlx::query("UPDATE accounts SET balance = balance - $1 WHERE id = $2 AND balance >= $1")
        .bind(amount).bind(from).execute(&mut *tx).await?;
    if done.rows_affected() == 0 { return Err(sqlx::Error::RowNotFound); }   // tx is dropped: rollback
    sqlx::query("UPDATE accounts SET balance = balance + $1 WHERE id = $2")
        .bind(amount).bind(to).execute(&mut *tx).await?;
    tx.commit().await
}
```

A transaction that is dropped without `commit` is **rolled back**. So every `?` in between is safe, without any extra code.

### Checked while compiling

```rust
let order = sqlx::query_as!(Order, "SELECT id, item, note FROM orders WHERE id = $1", id)
    .fetch_one(&pool).await?;
```

With the `!`, the macro asks the database in `DATABASE_URL` at build time. A wrong column, a wrong type or a column that can be NULL without an `Option` is then a **compile error**.

For the CI, where there's no database, run `cargo sqlx prepare`. It stores the results in the `.sqlx` folder, which you commit.

### fetch_one, fetch_optional, fetch_all, fetch

One row or an error, an `Option`, a `Vec`, and a **stream** that reads row by row, for large results.

### SQLx, Diesel or SeaORM?

| | Idea | Good when |
|---|---|---|
| SQLx | Plain SQL, checked | You know SQL and want control |
| Diesel | Queries built from Rust types, checked without a database | Many dynamic queries, strong typing |
| SeaORM | A full ORM on top of SQLx | You want entities and relations |

### Dynamic queries

Use `QueryBuilder` with `push_bind`, which adds parameters. A list can be passed as an array: `WHERE id = ANY($1)`. Since SQLx 0.9, a query text must be a literal or marked explicitly as checked, so `format!` with user input no longer compiles by accident.

### Migrations

`sqlx migrate add create_orders` creates a file, and `sqlx::migrate!().run(&pool)` runs new ones at start. With several instances, a lock makes sure that only one does it. In larger systems, run migrations as a separate step before the deployment.
#pit
Passing &pool inside a transaction :: That's another connection, outside the transaction. Use &mut *tx.
A pool for each request :: Create it once, and clone it. A clone is only a pointer.
fetch_all on a large table :: Everything lands in memory. Use fetch, or pages.
No acquire_timeout thought through :: With a full pool, requests wait for 30 seconds by default.
#iq
What's special about SQLx? :: It isn't an ORM. I write normal SQL, and the macros check it against a real database while compiling, including the types and NULL. Without the macros, it's an ordinary async library with parameters.
How do transactions work in SQLx? :: pool begin returns a transaction, and I pass it to the queries. At the end I call commit. If it's dropped earlier, for example because of a question mark, it's rolled back automatically.
How do you build a project with checked queries in the CI? :: With cargo sqlx prepare, which stores the description of every query in a folder that I commit. In the CI, offline mode is used, and a check makes sure the folder is up to date.
When would you choose SQLx, and when Diesel? :: SQLx if the team likes writing SQL and wants the database to check it. Diesel if I build many queries dynamically and want everything as Rust types. Both are fast, so it's mainly a question of style.
How do you prevent SQL injection? :: With parameters that I bind, never by putting text together. For parts that can't be parameters, such as the column to sort by, I choose from a fixed list in the code.
How large should the connection pool be? :: Small, about 10 to 20 for each instance, and below the limit of the database for all instances together. I set a short timeout for getting a connection, so an overload shows early.
#take
- Plain SQL, checked at build time.
- Dropping a transaction rolls it back.
- One pool, cloned.
- cargo sqlx prepare for the CI.
- Bind values, never format them in.
#check
A function begins a transaction, and the second query fails with ?. What happens to the first update? || It stays || *It's rolled back when tx is dropped || It depends on the pool || It's repeated :: There was no commit, and drop rolls back.
A column can be NULL, but your field is String. What does query_as! do? || It gives an empty text || *It doesn't compile || It panics at run time || It skips the row :: The macro knows the schema and demands an Option.
#cards
Row or None :: fetch_optional
Use the transaction for a query :: .execute(&mut *tx)
Store query data for offline builds :: cargo sqlx prepare
Match a list of ids :: WHERE id = ANY($1)

@@ rw-prod | Production: tracing, shutdown, images and performance
#why
The last part of a Rust backend interview: how do you run it? It's a good place for concrete numbers, and for the one problem every Rust team has, build times.
#model
A Rust service is a **well-packed hiking rucksack**: small, light, and everything in its place. Packing takes longer. So you plan the packing once, and keep what rarely changes at the bottom.
#body
### Start, and stop properly

```rust ok
use axum::{routing::get, Router};
use tokio::{net::TcpListener, signal};

async fn stop() {
    let ctrl_c = async { signal::ctrl_c().await.expect("listen for ctrl-c") };
    let term = async {
        signal::unix::signal(signal::unix::SignalKind::terminate()).expect("listen for SIGTERM").recv().await;
    };
    tokio::select! { _ = ctrl_c => {}, _ = term => {} }
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::fmt().init();
    let app = Router::new().route("/health", get(|| async { "ok" }));
    let listener = TcpListener::bind("0.0.0.0:8080").await?;
    tracing::info!(addr = %listener.local_addr()?, "listening");
    axum::serve(listener, app).with_graceful_shutdown(stop()).await?;
    Ok(())
}
```

After SIGTERM, no new connections are accepted, and running requests may finish. There's **no time limit** built in, so add one, or rely on Kubernetes, which kills after 30 seconds. Background tasks need a `CancellationToken` and a `JoinSet` or `TaskTracker` from `tokio-util`.

### tracing

`tracing` records **spans**, not only lines. A span has a start, an end and fields, and everything inside belongs to it, also across `.await`:

```rust ok
#[tracing::instrument(skip(password), err)]
async fn login(user: &str, password: &str) -> anyhow::Result<u64> {
    tracing::info!("checking");
    anyhow::ensure!(password.len() > 3, "too short");
    Ok(1)
}
```

`skip` keeps secrets out. In production, write JSON, set the level with `RUST_LOG=info,sqlx=warn`, and send traces through OpenTelemetry. **tokio-console** shows the running tasks, such as one that blocks.

### The image

```
FROM rust:1-slim AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo "fn main() {}" > src/main.rs && cargo build --release
COPY src ./src
RUN touch src/main.rs && cargo build --release

FROM gcr.io/distroless/cc-debian12:nonroot
COPY --from=build /app/target/release/api /api
ENTRYPOINT ["/api"]
```

The empty `main` first builds only the dependencies, so this slow layer stays cached. `cargo-chef` does the same for workspaces. For a static file, build for the `musl` target, but use another allocator such as mimalloc, because the one in musl is slow with many threads.

### Settings for the release build

```
[profile.release]
lto = "thin"
codegen-units = 1
strip = true
```

Smaller and often a little faster, and the build takes longer. `panic = "abort"` makes the file smaller too, but then **one panic ends the whole server**, and not only one request.

### Numbers to have in mind

A typical axum service uses 10 to 50 MB of memory and starts in milliseconds. There's no garbage collector, so the slowest requests stay close to the average. That's the strongest argument, more than the raw speed. Discord wrote about moving a service from Go to Rust for exactly this reason.

### When Rust is the wrong choice

A small team under time pressure, an ordinary CRUD application, or nobody who knows Rust. Saying that openly shows more experience than praising the language.
#pit
println! in a service :: It locks the output, has no level and no fields. Use tracing.
panic = "abort" without thinking :: A single bug takes all requests down.
Copying everything before the first build :: Each change to the code rebuilds all dependencies.
A blocking call in a handler :: It doesn't show in a test with one user, and everything stalls under load.
#iq
How do you shut down an axum server gracefully? :: I pass a future to with_graceful_shutdown that ends on SIGTERM or Ctrl-C. The server then accepts no new connections and finishes the running ones. I add a time limit and tell background tasks to stop with a cancellation token.
What's the difference between tracing and logging? :: A log line is a single event. tracing also has spans, which cover a period and carry fields, and events inside belong to them. So I can follow one request through several async functions, although many run at the same time.
How do you keep Docker builds of a Rust project fast? :: I build the dependencies in their own layer, which only changes with the Cargo files, or use cargo-chef. The final image contains only the program, on a distroless base.
Your Rust service has high latency under load, but the CPU is idle. What do you check? :: Blocking calls in async code, which hold the worker threads. Then the connection pool, locks that are held too long, and slow partners. tokio-console shows tasks that run long without an await.
What does panic abort change? :: A panic ends the whole process and doesn't unwind the thread. The program gets smaller, but in a server one bug then ends all requests. I use it for command-line tools rather than for servers.
When would you advise against Rust? :: When the time to market matters more than performance, the team has no experience with it, or the work is mostly simple database access. Learning it takes months, and builds are slower. I'd rather use it for the parts where load, latency or safety justify it.
#take
- Graceful shutdown with a time limit.
- tracing with spans and fields, skip secrets.
- Dependencies in their own layer.
- Steady latency is the main argument.
- Know when not to use it.
#check
In a handler, a library calls std::fs::read on a slow network drive. What's the right way? || Nothing, files are fast || *spawn_blocking, or tokio::fs || More CPU cores || A larger pool for the database :: The call would block a worker thread and with it other requests.
Which setting lets one panic end the whole server? || lto = "thin" || strip = true || *panic = "abort" || codegen-units = 1 :: Without unwinding, the process ends.
#cards
Log level from the environment :: RUST_LOG=info,sqlx=warn
Span for each call of a function :: #[tracing::instrument]
Stop background tasks :: CancellationToken
See blocked Tokio tasks :: tokio-console

@@ rw-projects | Design round: build a service in Rust
#why
At the end of many Rust interviews there's an open task: "design a URL shortener", "write a small key-value server", "limit the requests for each user". The algorithm is easy. They look at who owns the data, and how the parts talk to each other.
#model
Plan a Rust service like a **post office with one clerk for each counter**. Either everyone works at the same desk and waits for the key, that's the lock. Or each desk belongs to one clerk, and the others push slips of paper through the window, that's the channel.
#body
### First question: who owns the state?

| Way | Good for | Price |
|---|---|---|
| `Arc<Mutex<T>>` | Short, simple access | Waiting under load |
| `Arc<RwLock<T>>`, `DashMap` | Many readers, maps | Deadlocks if you hold two entries |
| One task owns it, others send messages (**actor**) | Rules over several steps, order matters | A little more code |
| The database | Several instances, must survive a restart | A network call |

### The actor pattern

```rust run
use std::collections::HashMap;
use tokio::sync::{mpsc, oneshot};

enum Cmd {
    Set(String, String),
    Get(String, oneshot::Sender<Option<String>>),
}

#[derive(Clone)]
struct Store(mpsc::Sender<Cmd>);

impl Store {
    fn start() -> Self {
        let (tx, mut rx) = mpsc::channel(64);
        tokio::spawn(async move {
            let mut map = HashMap::new();          // only this task touches it
            while let Some(cmd) = rx.recv().await {
                match cmd {
                    Cmd::Set(k, v) => { map.insert(k, v); }
                    Cmd::Get(k, reply) => { let _ = reply.send(map.get(&k).cloned()); }
                }
            }
        });
        Store(tx)
    }
    async fn set(&self, k: &str, v: &str) { let _ = self.0.send(Cmd::Set(k.into(), v.into())).await; }
    async fn get(&self, k: &str) -> Option<String> {
        let (tx, rx) = oneshot::channel();
        self.0.send(Cmd::Get(k.into(), tx)).await.ok()?;
        rx.await.ok()?
    }
}

#[tokio::main]
async fn main() {
    let store = Store::start();
    store.set("lang", "rust").await;
    println!("{:?} {:?}", store.get("lang").await, store.get("x").await);
}
```
```out
Some("rust") None
```

No lock. The task ends by itself when the last `Store` is dropped. The limit of 64 slows the senders down when it can't keep up.

### A rate limiter, step by step

1. **Ask:** per user or per IP? One instance or several? What should happen at the limit?
2. **Algorithm:** a token bucket. Store the number of tokens and the time of the last change, and calculate the refill on access. No timer is needed.
3. **Ownership:** `DashMap<UserId, Bucket>` in `Arc`, in a tower layer.
4. **Memory:** remove users who haven't come for a while.
5. **Several instances:** a script in Redis, or accept that the limit applies to each instance.

```rust run
struct Bucket { tokens: f64, last: f64 }
impl Bucket {
    fn allow(&mut self, now: f64, rate: f64, burst: f64) -> bool {
        self.tokens = (self.tokens + (now - self.last) * rate).min(burst);
        self.last = now;
        if self.tokens >= 1.0 { self.tokens -= 1.0; true } else { false }
    }
}
let mut b = Bucket { tokens: 2.0, last: 0.0 };
println!("{:?}", [0.0, 0.1, 0.2, 1.2].map(|t| b.allow(t, 1.0, 2.0)));
```
```out
[true, true, false, true]
```

The time comes in as a number, so the test needs no waiting.

### A small TCP server

For "write a mini Redis", the frame is always the same: accept in a loop, `tokio::spawn` for each connection, read lines with `BufReader`, answer. Talk about the limits: a `Semaphore` for the number of connections, a maximum length for a line, and a timeout for idle clients.

### What they want to hear at the end

What happens on a crash? What is lost? Where's the bottleneck? How would you test it? One honest sentence about each is worth more than another feature.
#pit
Starting with types and lifetimes :: First agree on the requirements and the data flow.
An unbounded channel :: It hides the overload until the memory is full.
Holding a DashMap reference and calling another method on the map :: It can deadlock. Copy the value out first.
Forgetting to clean up :: Every map with user keys grows forever without an expiry.
#iq
What is the actor pattern, and when do you use it? :: One task owns the state and receives commands through a channel. Answers go back through a oneshot channel. I use it when several steps belong together or the order matters, and when I don't want to hold a lock across an await.
How do you choose between a mutex and a channel? :: A mutex for short access to shared data, such as a counter or a map. A channel when work or ownership is handed over, or when one place should decide about everything. If I needed a lock across an await, I'd switch to a channel.
What is backpressure, and how do you get it with Tokio? :: The sender is slowed down when the receiver can't keep up. A bounded channel does that, because send waits when it's full. For incoming requests, I limit the number with a semaphore and reject the rest with 429 or 503.
How would you design a rate limiter in Rust? :: A token bucket for each user in a concurrent map, used in a tower layer. The refill is calculated from the time that has passed. Old entries are removed. With several instances, the state moves to Redis.
How do you limit the number of connections to a TCP server? :: With a semaphore. I take a permit before I accept or spawn, and move it into the task. It's given back automatically when the task ends, also after an error.
How do you test a concurrent component? :: I keep the logic free of time and network and test it directly. For the concurrent part, I use paused time in Tokio tests, and for lock-free code the loom crate, which tries different orders of execution.
#take
- Who owns the state? Answer that first.
- Actor: one task, commands, oneshot for replies.
- Bounded channels give backpressure.
- Time as a parameter.
- Say what is lost in a crash.
#check
A task has to change three fields and call the database in between, without others interfering. What fits? || A std Mutex held across the await || *One task that owns the state and processes commands in order || An AtomicU64 || unsafe :: The commands are handled one after the other, and no lock is held while waiting.
mpsc::unbounded_channel in a log collector, and the disk gets slow. What happens? || Senders wait || Messages are dropped || *Memory grows until the process is killed || Nothing :: Without a limit, there's no backpressure.
#cards
Answer to a single command :: oneshot::channel()
Limit for parallel work :: tokio::sync::Semaphore
Paused clock in a Tokio test :: #[tokio::test(start_paused = true)]
Check all orders of execution :: loom
