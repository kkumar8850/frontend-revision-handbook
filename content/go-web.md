@@ gw-http | HTTP servers with net/http | viz=gomw
#why
Many Go services need no framework at all, and interviewers like to hear that. Since Go 1.22 the router in the standard library understands methods and path parameters, so "why do you use Gin?" needs a better answer than "for routing".
#model
Go's web server is a **row of stamps on a desk**. A handler is the last person, who writes the answer. A middleware is a stamp that everyone passes before, and sometimes after. Each one only knows the next.
#body
```go test
type server struct{ orders map[string]string }

func (s *server) routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /orders/{id}", s.getOrder)
	mux.HandleFunc("POST /orders", s.createOrder)
	return logging(mux)
}

func (s *server) getOrder(w http.ResponseWriter, r *http.Request) {
	item, ok := s.orders[r.PathValue("id")]
	if !ok {
		http.Error(w, "order not found", http.StatusNotFound)
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"item": item})
}

func (s *server) createOrder(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Item string `json:"item"`
	}
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.Item == "" {
		http.Error(w, "item is required", http.StatusBadRequest)
		return
	}
	w.Header().Set("Location", "/orders/2")
	writeJSON(w, http.StatusCreated, in)
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	if err := json.NewEncoder(w).Encode(v); err != nil {
		slog.Error("write response", "err", err)
	}
}

func logging(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		next.ServeHTTP(w, r)
		slog.Info("request", "method", r.Method, "path", r.URL.Path, "took", time.Since(start))
	})
}

func TestOrders(t *testing.T) {
	h := (&server{orders: map[string]string{"1": "book"}}).routes()
	for _, tt := range []struct {
		method, path, body string
		want               int
	}{
		{"GET", "/orders/1", "", 200},
		{"GET", "/orders/9", "", 404},
		{"DELETE", "/orders/1", "", 405},
		{"POST", "/orders", `{"item":"pen"}`, 201},
		{"POST", "/orders", `{"x":1}`, 400},
	} {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(tt.method, tt.path, strings.NewReader(tt.body)))
		if rec.Code != tt.want {
			t.Errorf("%s %s: got %d, want %d", tt.method, tt.path, rec.Code, tt.want)
		}
	}
}
```

Everything is built on one interface: `http.Handler` with `ServeHTTP(w, r)`. A **middleware** is a function that takes a handler and returns one. The dependencies live in a struct, not in global variables. Each request runs in its own goroutine, so a map that is written needs a mutex.

### Order matters in a response

Headers first, then `WriteHeader`, then the body. After the first byte of the body, the status is 200 and can't be changed. And after `http.Error` you need a `return`, because it doesn't stop your function.

### Timeouts

`http.ListenAndServe(":8080", h)` has **no timeouts**. A client that sends one byte per minute keeps the connection forever. Create the server yourself:

```go ok
func newServer(h http.Handler) *http.Server {
	return &http.Server{
		Addr:              ":8080",
		Handler:           h,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       time.Minute,
	}
}
```

The same goes for clients: `http.DefaultClient` waits forever. Make your own with a `Timeout`, and use it for the whole application, because it keeps the connections. Always close `resp.Body`.

### Standard library, chi, Gin or Echo?

| | Good because |
|---|---|
| `net/http` | No dependency, and every middleware fits |
| chi | Groups and a large set of middleware, still plain `http.Handler` |
| Gin, Echo | Binding, validation and rendering included, large communities. Their own context type |

My usual answer: start with the standard library, and add chi when the routes need groups.
#pit
No return after http.Error :: The function goes on and writes a second answer.
The default client or server :: No timeouts. One slow partner can use up all your goroutines.
Forgetting resp.Body.Close :: The connection isn't reused, and you run out of sockets.
Global variables for the database :: Tests can't run in parallel, and nobody sees who uses what. Put them into a struct.
#iq
What is a middleware in Go? :: A function that takes an http Handler and returns a new one. It can do something before and after calling the next handler, for example logging, authentication or recovering from a panic.
Do you need a web framework in Go? :: Often not. Since 1.22 the standard router handles methods and path parameters. I add chi for route groups, or Gin if the team knows it or wants binding and validation in one package.
Which timeouts do you set on an HTTP server? :: At least the one for reading the headers, plus read, write and idle timeouts. The default server has none, so slow or malicious clients can hold connections forever. For single requests, I also use a context with a deadline.
How do you pass dependencies such as the database to your handlers? :: I put them in a server struct, and the handlers are methods on it. Or I write functions that take the dependency and return a handler. That way, tests can pass a fake.
Why should you reuse an http.Client? :: Because its transport keeps open connections in a pool. A new client or transport for each request opens new connections each time, with new TLS handshakes. The client is safe for concurrent use.
How do you limit the size of a request body? :: With http MaxBytesReader around the body. It returns an error when the limit is exceeded and closes the connection, so nobody can fill the memory with an endless upload.
#take
- http.Handler is the only interface you need.
- Patterns such as "GET /orders/{id}" since Go 1.22.
- Own server, own client, with timeouts.
- Headers, status, body, in this order.
- return after http.Error.
#check
A handler calls w.Write([]byte("ok")) and then w.WriteHeader(500). Which status does the client get? || 500 || *200 || None || 400 :: The first write sends the headers with 200. The later call is ignored and logged.
How do you read {id} from the pattern "GET /orders/{id}"? || r.URL.Query().Get("id") || *r.PathValue("id") || r.Header.Get("id") || mux.Vars(r) :: PathValue belongs to the standard router since Go 1.22.
#cards
Signature of a middleware :: func(next http.Handler) http.Handler
Limit the body :: http.MaxBytesReader(w, r.Body, n)
Timeout against slow headers :: ReadHeaderTimeout
Reject unknown JSON fields :: dec.DisallowUnknownFields()

@@ gw-db | Databases: database/sql, pgx and sqlc
#why
Most Go teams write SQL and don't use a large ORM. So you're asked how connections are pooled, how a transaction is written without mistakes, and how to avoid SQL injection.
#model
`*sql.DB` isn't a connection. It's the **reception desk of a car rental**. You ask for a car, drive, and bring it back. If you never return it, the yard is empty at some point, and everyone waits.
#body
### One *sql.DB for the whole program

```go ok
func configure(db *sql.DB) {
	db.SetMaxOpenConns(20)
	db.SetMaxIdleConns(20)
	db.SetConnMaxLifetime(30 * time.Minute)
}
```

`sql.Open` doesn't connect yet, so call `db.PingContext`. Without `SetMaxOpenConns`, the number of connections is **unlimited**, and a traffic peak brings your database down.

### Reading

```go ok
type Order struct {
	ID   int64
	Item string
	Note *string // can be NULL
}

var ErrNotFound = errors.New("order not found")

func getOrder(ctx context.Context, db *sql.DB, id int64) (Order, error) {
	var o Order
	err := db.QueryRowContext(ctx, `SELECT id, item, note FROM orders WHERE id = $1`, id).
		Scan(&o.ID, &o.Item, &o.Note)
	if errors.Is(err, sql.ErrNoRows) {
		return Order{}, ErrNotFound
	}
	if err != nil {
		return Order{}, fmt.Errorf("get order %d: %w", id, err)
	}
	return o, nil
}

func listOrders(ctx context.Context, db *sql.DB) ([]Order, error) {
	rows, err := db.QueryContext(ctx, `SELECT id, item, note FROM orders ORDER BY id LIMIT 100`)
	if err != nil {
		return nil, err
	}
	defer rows.Close() // gives the connection back
	var out []Order
	for rows.Next() {
		var o Order
		if err := rows.Scan(&o.ID, &o.Item, &o.Note); err != nil {
			return nil, err
		}
		out = append(out, o)
	}
	return out, rows.Err() // the loop may have ended because of an error
}
```

The values go in as parameters, `$1`. Never put them into the text with `Sprintf`.

### Transactions

```go ok
func inTx(ctx context.Context, db *sql.DB, work func(*sql.Tx) error) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback() // does nothing after a commit
	if err := work(tx); err != nil {
		return err
	}
	return tx.Commit()
}
```

One `defer tx.Rollback()` covers every early return and a panic. Inside `work`, use only `tx`. A call on `db` would take a second connection, and isn't part of the transaction.

### The tools

| Tool | What it does |
|---|---|
| `database/sql` | The standard interface, with a driver for each database |
| **pgx** | Driver and toolkit for PostgreSQL, faster, with support for its types, `COPY` and `LISTEN` |
| **sqlc** | You write SQL, it generates typed Go functions, and wrong column names fail at build time |
| GORM | A full ORM. Fast to start with, but hidden queries and much reflection |
| goose, golang-migrate, Atlas | Schema migrations |

"We write SQL and generate the code with sqlc on pgx" is a common and good answer today.
#pit
rows.Close forgotten :: Each open result holds a connection. After a while the service hangs without an error.
rows.Err not checked :: A broken connection in the middle looks like a short list.
fmt.Sprintf into SQL :: SQL injection. Table and column names can't be parameters, so choose them from a fixed list.
db inside a transaction :: With a full pool, the code waits for itself.
#iq
What is a sql.DB? :: A pool of connections, not one connection. It's safe for many goroutines and lives as long as the program. I set the maximum number of open connections, because the default is unlimited.
How do you write a transaction safely? :: I begin it, defer the rollback right away, do all the work on the tx, and commit at the end. After a successful commit, the rollback does nothing. So every early return and every panic is covered.
What happens if you forget to close rows? :: The connection isn't returned to the pool. When all connections are taken, every further query waits. Reading to the end closes them automatically, but an early return doesn't, so I always defer the close.
How do you handle NULL values? :: With a pointer or with the types sql NullString or the generic sql Null. Scanning NULL into a plain string returns an error.
Do you prefer an ORM or plain SQL in Go? :: I prefer SQL with sqlc: I see each query, and the generated code is type-safe. An ORM like GORM saves time for simple create and read operations, but hides queries and makes N plus 1 easy.
How do you test database code? :: Against a real database in a container, with the migrations applied. Each test runs in a transaction that is rolled back, or in its own schema. Mocking SQL strings only tests my typing.
#take
- One *sql.DB, with a limit.
- Parameters, never Sprintf.
- defer rows.Close() and check rows.Err().
- defer tx.Rollback(), then commit.
- sqlc and pgx for PostgreSQL.
#check
A service hangs after a few hours, and the database shows 20 idle connections. MaxOpenConns is 20. What's the likely cause? || The database is too small || *Some code path doesn't close its rows || A missing index || The context was cancelled :: The connections are taken out of the pool and never returned.
What does defer tx.Rollback() do after a successful Commit? || It undoes the commit || *Nothing that matters, it returns ErrTxDone || It panics || It starts a new transaction :: The transaction is over, so the rollback has no effect.
#cards
No row found :: sql.ErrNoRows
Limit the pool :: db.SetMaxOpenConns(n)
Error after the loop over rows :: rows.Err()
Typed code from SQL :: sqlc

@@ gw-design | Project structure, configuration and authentication
#why
"How do you structure a Go project?" has no official answer, and that's the point of the question. They want to see that you don't copy a Java layout, and that you can say why you put things where they are.
#model
A good Go project is a **small workshop and not an office tower**. Tools that are used together hang together. You add a second room when the first one is full, not because the plan has a room for it.
#body
### A structure that grows

```
go.mod
cmd/api/main.go        reads the config, connects everything, starts
internal/order/        types, rules, handlers and SQL for orders
internal/payment/
internal/platform/     database, logging, HTTP helpers
migrations/
```

- Packages by **topic** (`order`), not by layer (`models`, `controllers`, `utils`).
- `internal` keeps other modules from importing it.
- `main` is short. It creates the dependencies and passes them on. No container, no annotations.
- Packages can't import each other in a circle. If that happens, a third package is missing, or an interface should be defined where it's used.

### A main you can test

```go ok
type config struct {
	Addr  string
	DBURL string
}

func load(getenv func(string) string) (config, error) {
	c := config{Addr: cmp.Or(getenv("ADDR"), ":8080"), DBURL: getenv("DATABASE_URL")}
	if c.DBURL == "" {
		return c, errors.New("DATABASE_URL is missing")
	}
	return c, nil
}

func run(ctx context.Context, getenv func(string) string) error {
	cfg, err := load(getenv)
	if err != nil {
		return err
	}
	slog.Info("starting", "addr", cfg.Addr)
	<-ctx.Done()
	return nil
}

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := run(ctx, os.Getenv); err != nil {
		slog.Error("stopped", "err", err)
		os.Exit(1)
	}
}
```

`os.Exit` and `log.Fatal` don't run deferred functions, so they appear only in `main`.

### Functional options

For a constructor with many optional settings:

```go run
type Client struct {
	timeout time.Duration
	retries int
}

type Option func(*Client)

func WithTimeout(d time.Duration) Option { return func(c *Client) { c.timeout = d } }

func NewClient(opts ...Option) *Client {
	c := &Client{timeout: 5 * time.Second, retries: 2}
	for _, o := range opts {
		o(c)
	}
	return c
}

func main() {
	c := NewClient(WithTimeout(time.Second))
	fmt.Println(c.timeout, c.retries)
}
```
```out
1s 2
```

The defaults are in one place, and new options don't break callers. For two or three settings, a plain config struct is simpler.

### Authentication as middleware

```go ok
type userKey struct{}

type Verifier interface {
	Verify(ctx context.Context, token string) (userID string, err error)
}

func auth(v Verifier) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			token, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
			if !ok {
				http.Error(w, "missing token", http.StatusUnauthorized)
				return
			}
			user, err := v.Verify(r.Context(), token)
			if err != nil {
				http.Error(w, "invalid token", http.StatusUnauthorized)
				return
			}
			next.ServeHTTP(w, r.WithContext(context.WithValue(r.Context(), userKey{}, user)))
		})
	}
}
```

Behind the interface, check the JWT with a library such as `golang-jwt` or `go-oidc`: the signature, the expiry, the issuer, the audience, and a **fixed list of algorithms**. Whether this user may see this order is checked in the service, together with the query. For passwords, use `bcrypt` or `argon2` from `golang.org/x/crypto`.
#pit
A package called utils :: It collects everything and says nothing. Name it after what it does.
Interfaces for everything from the start :: Add one when there's a second implementation or a test needs it.
init() that connects to a database :: It runs on every import, tests included, and can't return an error.
Copying a large template project :: Twelve empty folders for three handlers. Start with one package.
#iq
How do you structure a Go service? :: A short main in cmd, and the code in internal, in packages by topic such as order and payment. Each has its types, its rules and its SQL. I start small and split when a package has more than one job.
How do you do dependency injection in Go? :: With plain constructors. main creates the database, the clients and the services, and passes them on as parameters. Interfaces are defined by the consumer, so tests can pass fakes. I don't need a framework for that.
What are functional options? :: Functions that change a setting, passed to a constructor as a variable list of parameters. They allow defaults and new options without breaking callers. For a few settings, a config struct is enough.
How do you solve an import cycle? :: I look at which part both packages need and move it into a third one, or define a small interface in the package that uses the other one. A cycle usually shows that the border is in the wrong place.
How do you implement authentication in a Go API? :: As a middleware that reads the bearer token, verifies the signature and the claims with a library, and stores the user in the context under an unexported key. The permission for a single object is checked in the service.
Why avoid init functions? :: They run automatically when a package is imported, in an order that's hard to see. They can't return an error and make tests harder. I prefer an explicit function that main calls.
#take
- Packages by topic, short main.
- internal for everything that's yours.
- Constructors, no container.
- Options for many settings, a struct for few.
- os.Exit only in main.
#check
Package a imports b, and b needs one function of a. What's the Go way? || A global variable || *Define an interface in b, or move the shared part to a third package || Import it anyway || Copy package a :: Cycles don't compile, and the interface belongs to the one who uses it.
Which call skips deferred functions? || return || panic || *log.Fatal || runtime.Goexit :: It ends the process with os.Exit. So use it only in main.
#cards
Context that ends on SIGTERM :: signal.NotifyContext
Folder for private packages :: internal
First value that isn't zero :: cmp.Or(a, b)
Token from "Bearer abc" :: strings.CutPrefix(h, "Bearer ")

@@ gw-grpc | gRPC, messaging and talking to other services
#why
Go is popular for the services behind the scenes, and they often talk gRPC and Kafka. Interviewers ask when you'd choose gRPC over REST, how you change an interface without breaking anybody, and how retries can make an outage worse.
#model
REST is a **letter in plain language**: everyone can read it, and everyone can misunderstand it. gRPC is a **printed form** that both sides have agreed on. Faster to fill in, and impossible to fill in wrongly, but you need the form first.
#body
### A service definition

```
syntax = "proto3";
package shop.v1;

service Orders {
  rpc Get(GetOrderRequest) returns (Order);
  rpc Watch(WatchRequest) returns (stream Order);
}

message GetOrderRequest { string id = 1; }
message WatchRequest {}
message Order { string id = 1; string item = 2; int64 price_paise = 3; }
```

From this file, `protoc` or `buf` generates a client and a server interface. gRPC uses HTTP/2, sends compact binary messages, and has four kinds of calls: unary, server stream, client stream, and both directions.

### gRPC or REST?

| gRPC | REST with JSON |
|---|---|
| Between your own services | For browsers, partners and public APIs |
| Types generated for both sides | Readable with curl, cacheable |
| Streams and deadlines built in | Every tool understands it |

Browsers can't speak gRPC directly. You need gRPC-Web, or Connect, which serves both from the same file.

### Changing a message

The **number** identifies a field, not its name. So never change or reuse a number. Removed fields are marked `reserved 4;`. New fields are fine, because old programs ignore them. For bigger changes, make a `shop.v2`. `buf breaking` checks that in your CI.

### Deadlines and errors

The client sets a deadline with the context, and it **travels along** to the next services. Errors have codes such as `NotFound`, `InvalidArgument`, `Unavailable`, `DeadlineExceeded`. Only `Unavailable` is safe to retry without thinking further.

**Interceptors** are the middleware of gRPC: logging, tracing, authentication.

One trap in Kubernetes: gRPC keeps one connection open for all calls. A normal Kubernetes service distributes **connections**, so all calls go to one pod. Use client-side balancing with a headless service, or a proxy such as Envoy or Linkerd.

### Retry with backoff

```go test
func retry(ctx context.Context, tries int, base time.Duration, call func() error) error {
	var err error
	for i := range tries {
		if err = call(); err == nil {
			return nil
		}
		if i == tries-1 {
			break
		}
		wait := base << i
		wait = wait/2 + rand.N(wait/2+1) // jitter
		select {
		case <-time.After(wait):
		case <-ctx.Done():
			return ctx.Err()
		}
	}
	return fmt.Errorf("after %d tries: %w", tries, err)
}

func TestRetry(t *testing.T) {
	n := 0
	err := retry(t.Context(), 3, time.Millisecond, func() error {
		n++
		if n < 3 {
			return errors.New("busy")
		}
		return nil
	})
	if err != nil || n != 3 {
		t.Errorf("err %v after %d calls", err, n)
	}
}
```

The **jitter** spreads the calls. Without it, all clients come back at the same moment. Retry only what may be repeated, and only on one level of the system.

### Messaging

For Kafka, `franz-go` and `segmentio/kafka-go` are written in Go. NATS is a light alternative that is itself written in Go. In a consumer: process, then commit the offset, and accept that a message can come twice.
#pit
Reusing a field number :: Old clients read the new data as the old field. Without any error.
Calls without a deadline :: A hanging service holds your goroutines and memory.
One connection to one pod :: Load isn't distributed, although there are ten pods.
Retrying everything everywhere :: Three levels with three tries make 27 calls on the weakest service.
#iq
When do you choose gRPC over REST? :: For calls between my own services, when I want generated types, good performance, streaming or deadlines that are passed on. For browsers and external partners, I prefer REST, because every tool can use it.
How do you change a protobuf message without breaking clients? :: I only add new fields with new numbers, and never change or reuse a number. Removed ones are reserved. For an incompatible change, I add a new version of the package and run both for a while.
How do deadlines work in gRPC? :: The client sets one in its context, and it's sent with the call. The server sees it in its own context and passes it on to further calls. So the whole chain stops when the time is over.
Why does load balancing with gRPC need attention in Kubernetes? :: Because gRPC keeps one HTTP/2 connection and sends all calls over it, and the normal service balances connections, not calls. I use client-side balancing with a headless service or a service mesh.
How do you implement a good retry? :: Only for idempotent calls and temporary errors, with a limit, exponentially growing waits and random jitter, and it stops when the context ends. Together with a circuit breaker, so that a broken service isn't hit over and over.
What are interceptors? :: The middleware of gRPC, for the client and the server, for single calls and for streams. I use them for logging, metrics, tracing, authentication and for recovering from panics.
#take
- gRPC inside, REST outside.
- Field numbers are forever.
- A deadline on every call, and it travels along.
- Retry with backoff, jitter and a limit.
- Consumers accept duplicates.
#check
A field is no longer used in a proto file. What do you do? || Delete it and give its number to the next field || *Remove it and reserve its number || Rename it || Change its type :: Old clients may still send that number.
Why add random time to the wait between retries? || It looks better in logs || *So that clients don't all retry at the same moment || gRPC requires it || To save memory :: Otherwise the retries arrive as the next wave.
#cards
Four kinds of gRPC calls :: Unary, server stream, client stream, bidirectional
What identifies a protobuf field :: Its number
Middleware of gRPC :: Interceptor
Check for breaking changes in proto files :: buf breaking

@@ gw-prod | Production: shutdown, logs, metrics and containers
#why
Go services are easy to deploy: one file, a tiny image. What's asked is the part that isn't automatic: ending without losing requests, seeing what happens, and staying within the memory limit of a container.
#model
Stopping a service is like **closing a restaurant**. You lock the door for new guests, let those who are eating finish, give them a time limit, and only then switch off the light. Pulling the plug is faster, and it costs you guests.
#body
### Graceful shutdown

```go ok
func serve(ctx context.Context, srv *http.Server) error {
	errc := make(chan error, 1)
	go func() { errc <- srv.ListenAndServe() }()

	select {
	case err := <-errc:
		return err // the port is taken, for example
	case <-ctx.Done(): // SIGTERM
	}

	stop, cancel := context.WithTimeout(context.WithoutCancel(ctx), 20*time.Second)
	defer cancel()
	return srv.Shutdown(stop)
}
```

Kubernetes sends `SIGTERM` and waits 30 seconds by default, then it kills. `Shutdown` accepts no new connections and waits for running requests. It doesn't know about your background goroutines, so wait for those with a WaitGroup, and close the database last.

For a few seconds after SIGTERM, new requests can still arrive, because the routing is updated at the same time. So first report "not ready", wait a moment, and then shut down.

### Logs

`log/slog` is in the standard library and writes structured lines:

```go run
logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
	ReplaceAttr: func(_ []string, a slog.Attr) slog.Attr {
		if a.Key == slog.TimeKey {
			return slog.Attr{}
		}
		return a
	},
}))
logger.With("request_id", "r-1").Info("order created", "order", 42)
```
```out
{"level":"INFO","msg":"order created","request_id":"r-1","order":42}
```

(The time is left out here only to keep the example short.) Keys and values, not sentences with numbers in them, because you want to search for `order=42`.

### Metrics and traces

- **Prometheus** client: for each route, the number of requests, errors and the duration as a histogram. Use the pattern `/orders/{id}` as the label, never the real path, or you create millions of time series.
- **OpenTelemetry** for traces, with `otelhttp` around your handler and your client.
- `net/http/pprof` on a separate, internal port.

### The image

```
FROM golang:1.27 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /api ./cmd/api

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /api /api
ENTRYPOINT ["/api"]
```

`CGO_ENABLED=0` gives a static file that needs nothing else. The image has 10 to 30 MB, no shell, and runs without root. In an empty `scratch` image, the root certificates and time zones are missing. Distroless static has both.

### In the container

Since Go 1.25, `GOMAXPROCS` follows the CPU limit of the container by itself. Set `GOMEMLIMIT` to about 90 percent of the memory limit yourself.

### Jobs in the background

A goroutine started in a handler is lost when the process stops. For work that mustn't get lost, use a queue, or a table in the database with `SELECT ... FOR UPDATE SKIP LOCKED`. The library River does that for PostgreSQL.
#pit
The shell form in the Dockerfile :: With `ENTRYPOINT /api`, a shell gets the SIGTERM, and your program never sees it.
User ids as metric labels :: Each value is its own time series, and Prometheus runs out of memory.
http.ErrServerClosed logged as an error :: ListenAndServe returns it after every normal shutdown.
Calling os.Exit in a signal handler :: Running requests are cut off.
#iq
How do you shut down a Go server gracefully? :: I listen for SIGTERM with signal NotifyContext. Then I report not ready, call Shutdown with a timeout so running requests can finish, wait for background goroutines, and close the database at the end.
Why are Go images so small? :: The compiler builds one static file with everything in it, so the image needs no runtime and no package manager. I build in one stage and copy the file into a distroless or an empty image.
What do you log in a service, and how? :: Structured lines with slog as JSON, one for each request and one for each important event, with a request or trace id. No passwords, tokens or personal data. Errors are logged once, at the top.
Which settings matter for Go in a container? :: GOMEMLIMIT, a little below the memory limit, so that the collector works harder before the container is killed. GOMAXPROCS follows the CPU limit automatically since Go 1.25. In older versions, I set it or used automaxprocs.
How do you run background work reliably? :: Not with a plain goroutine from a handler, because it's lost on a restart. I use a message queue or a job table in the database, with retries and idempotent jobs.
Which metrics do you collect for an HTTP service? :: Rate, errors and duration for each route, with histograms for the percentiles. Also the runtime: goroutines, memory and garbage collection, and the use of the database pool. A steadily growing number of goroutines points to a leak.
#take
- NotifyContext, then Shutdown with a timeout.
- slog with keys and a request id.
- Route patterns as labels, never ids.
- Static file, distroless, no root.
- GOMEMLIMIT below the container's limit.
#check
runtime.NumGoroutine() grows by 100 every minute and never falls. What is it most likely? || Normal growth || *A goroutine leak || Too many CPU cores || A slow garbage collector :: Something is started and never ends. Look at the goroutine profile.
Why does the Dockerfile copy go.mod and go.sum before the rest? || Go needs them first || *The downloaded modules stay cached while only the code changes || It makes the image smaller || For security :: Docker repeats a layer only when its input changes.
#cards
Structured logging in the standard library :: log/slog
Static binary :: CGO_ENABLED=0 go build
Error after a normal shutdown :: http.ErrServerClosed
Job queue in PostgreSQL :: SELECT ... FOR UPDATE SKIP LOCKED
