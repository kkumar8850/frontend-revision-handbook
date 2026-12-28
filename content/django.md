@@ dj-request | How Django handles a request | viz=djreq
#why
"What happens between the request and the response in Django?" checks whether you know the parts and their order, and it's the base for every debugging question: why is `request.user` missing, why did this URL go to the wrong view, why does a 404 still pass through my logging middleware? Seniors are expected to know that middleware is an **onion of nested functions**, that an exception becomes a response inside each layer, and that the URL list is searched top to bottom.
#model
Django turns the `MIDDLEWARE` list into nested function calls. At startup it wraps the view with the last middleware, then wraps that with the one before, so the first entry is the outermost layer. A request goes inwards through each layer's code before `get_response()`, then the URL resolver tries the patterns in order and calls the first view that matches, and the response comes back outwards through each layer in reverse. Any layer can answer early, and then the inner layers and the view never run. Exceptions are turned into 404 or 500 responses inside each layer, which is why a logging middleware still sees errors. And the order matters: sessions must come before authentication.

**If they ask for an analogy:** an onion, or nested security doors. You pass every door on the way in and every door again, in reverse, on the way out.

#body
### The journey

1. The server (Gunicorn or Uvicorn) calls Django through **WSGI** or **ASGI** and Django builds an `HttpRequest`.
2. **Middleware** runs from top to bottom: security, sessions, common, CSRF, authentication, messages, clickjacking. That's the default list in a new project.
3. The **URL resolver** finds the view. The first pattern that matches wins.
4. The **view** reads the request, uses **models** and returns a response.
5. A **template** or a serializer turns data into HTML or JSON.
6. Middleware runs again **from bottom to top**, and can change the response.

### The order, measured

I put three logging middlewares A, B and C in that order and called different URLs (Django 6.1):

| Request | Status | Log |
|---|---|---|
| `/orders/5/` | 200 | A in, B in, C in, view, C out, B out, A out |
| `/orders/5/?stop=1` (B answers early) | 403 | A in, B in, B answers early, **A out**. C and the view never ran |
| `/orders/0/` (view raises `Http404`) | 404 | All seven steps; every layer saw a normal 404 response |
| `/orders/1/` (view divides by zero) | 500 | All seven steps; every layer saw a 500 response |

The last two rows surprise people: middleware doesn't need `try/except` around `get_response()`, because Django converts an exception into a response **inside each layer**. That's why a timing middleware can log 404s and 500s.

### Order matters inside `MIDDLEWARE`

Authentication reads the user id from the session, so `SessionMiddleware` must come before `AuthenticationMiddleware`. When I swapped them, every request failed with `ImproperlyConfigured: The Django authentication middleware requires session middleware to be installed.` The same logic puts `SecurityMiddleware` first (redirect to HTTPS before doing any work) and `CommonMiddleware` before the views that rely on its slash handling.

### URLs: first match, and the trailing slash

```
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.urls import path

def order_detail(request, order_id):
    order = get_object_or_404(Order, pk=order_id, customer__email=request.user.email)
    return JsonResponse({"id": order.pk, "total": str(order.total)})

urlpatterns = [
    path("orders/<int:order_id>/", order_detail, name="order-detail"),
    path("about/", about),
    path("<str:slug>/", page),          # catch-all last
]
```

When I put `<str:name>/` **before** `about/`, a request for `/about/` went to the catch-all view with `name="about"`. Patterns are tried in order and nothing is ranked by how specific it is.

`/orders/5` without the slash got a **301 redirect** to `/orders/5/`. That's `CommonMiddleware` with `APPEND_SLASH = True`. Fine for browsers, but an API client that POSTs to the URL without the slash gets a redirect, and the body is lost. Pick one style for APIs and stick to it.

`reverse("order-detail", args=[5])` gives `/orders/5/`. Build links from names, so changing a path changes it everywhere.

### MTV

| Django | Elsewhere (MVC) | Job |
|---|---|---|
| Model | Model | Data and its rules |
| Template | View | What the user sees |
| View | Controller | What to do with the request |

### Project and app

A **project** is the whole site: settings, root URLs, the WSGI and ASGI entry points. An **app** is one part with one purpose, such as `orders`, with its own models, migrations, views and tests, listed in `INSTALLED_APPS`. A good app can be described in one sentence.
#pit
Wide patterns before narrow ones :: The first match wins, so `<str:name>/` catches `/about/`. Put catch-alls last.
`AuthenticationMiddleware` above `SessionMiddleware` :: Every request fails with `ImproperlyConfigured`. Auth needs the session.
`try/except` around `get_response()` to catch view errors :: Django has already turned them into a 404 or 500 response. Read `response.status_code`, or use `process_exception`.
POSTing to a URL without the trailing slash :: `APPEND_SLASH` redirects with 301 and the client drops the body.
Business rules in views :: They're hard to reuse in a command or a task. Put them in functions or on the model.
#iq
Explain the request cycle in Django. :: The WSGI or ASGI server hands Django the request; Django builds `HttpRequest` and passes it through the middleware chain, outermost first. The URL resolver tries `urlpatterns` in order and calls the first matching view, which uses models and returns a response, usually rendered by a template or serializer. The response then goes back out through the middleware in reverse order. Any middleware can answer early, and then the inner layers and the view are skipped.
What is MTV? :: Model, template, view: Django's naming of MVC. The model holds the data and its rules, the template is presentation, and Django's "view" is what other frameworks call the controller, because it decides what to do with the request. The URL configuration is the router in front of the views. The naming confuses people, so I say "view, which is the controller" in interviews.
Project vs app? :: The project is the deployable site: settings, root URL configuration and the WSGI and ASGI entry points. An app is a Python package with one purpose, such as orders or billing, with its own models, migrations, admin, views and tests, and it's activated by adding it to `INSTALLED_APPS`. Apps keep migrations and tests small and can be reused; one app for everything becomes slow and tangled.
What does `get_object_or_404` do? :: It runs `get()` with your filters and raises `Http404` when nothing matches, so the client gets a 404 instead of a 500 from `DoesNotExist`. It accepts a QuerySet too, which is how I add the owner check: `get_object_or_404(Order, pk=pk, customer__email=request.user.email)`. Another user's order then also returns 404, which doesn't reveal that it exists.
Why name your URLs? :: Named URLs let you build links with `reverse()` in Python and `{% url %}` in templates, so a path change happens in one place and broken links show up as `NoReverseMatch` errors instead of silent 404s. With namespaces (`app_name`), two apps can each have a `detail` URL without clashing. It also lets tests call `reverse()` instead of hard-coding paths.
#take
- Middleware is an onion: in from top to bottom, out from bottom to top.
- A middleware can answer early; inner layers and the view are skipped.
- Exceptions become responses inside each layer, so middleware sees 404s and 500s.
- URL patterns are tried in order; the first match wins.
- `SessionMiddleware` must come before `AuthenticationMiddleware`.
#check
In which order does middleware see the response? || Top to bottom || *Bottom to top || Random || It doesn't :: It's an onion: the first one in is the last one out.
The second middleware returns a 403 before calling get_response. Which code still runs? || The view || The third middleware || *The first middleware's code after get_response || Nothing :: The response goes back out through the layers that already ran.
#cards
Object or 404 in one line :: `get_object_or_404`
Build a URL from its name :: `reverse("name", args=[…])`
Must come before `AuthenticationMiddleware` :: `SessionMiddleware`
#py Build Django's middleware onion
# Each middleware gets the next layer and returns a new layer.
def timing(get_response):
    def middleware(request):
        print("timing: in")
        response = get_response(request)
        print("timing: out", response["status"])
        return response
    return middleware

def auth(get_response):
    def middleware(request):
        print("auth: in")
        if not request.get("user"):
            return {"status": 401, "body": "Sign in first"}
        response = get_response(request)
        print("auth: out")
        return response
    return middleware

def view(request):
    print("view")
    return {"status": 200, "body": f"Hello {request['user']}"}

# Django builds it from the last entry to the first
MIDDLEWARE = [timing, auth]
handler = view
for layer in reversed(MIDDLEWARE):
    handler = layer(handler)

print(handler({"user": "Asha"}))
print("---")
print(handler({}))

@@ dj-models | Models and migrations
#why
Models are the centre of a Django app. Expect questions about relations, `on_delete`, `null` and `blank`, and then the senior one: "how do you add a column to a big table without stopping the site?" Good answers know what Django checks in Python and what the **database** enforces, what each `on_delete` option costs on a large table, and which migrations lock or rewrite a table.
#model
A Django model describes one table: each field is a column with a type and options, and `Meta` adds indexes, constraints and default ordering. I always point out that there are two layers of checks. Django validation, meaning `full_clean()`, forms and serializers, runs in Python, but `save()` doesn't call it. The database enforces types, `NOT NULL`, unique and check constraints and foreign keys on every write, from any code, so important rules go into constraints too. Migrations record each change as ordered steps so every environment ends up identical, and before migrating a big table I read the SQL with `sqlmigrate`, because some changes rewrite or lock the table.

**If they ask for an analogy:** the model is the plan of the house, migrations are the building steps, and the database is the inspector who checks every brick, whoever lays it.

#body
### A model with real rules

```
from django.db import models
from django.db.models import Q

class Customer(models.Model):
    email = models.EmailField(unique=True)

class Order(models.Model):
    class Status(models.TextChoices):
        OPEN = "open"
        PAID = "paid"

    customer = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name="orders")
    status = models.CharField(max_length=10, choices=Status, default=Status.OPEN)
    total = models.DecimalField(max_digits=10, decimal_places=2)
    note = models.TextField(blank=True)
    currency = models.CharField(max_length=3, db_default="INR")
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created"]
        indexes = [models.Index(fields=["customer", "-created"])]
        constraints = [models.CheckConstraint(condition=Q(total__gte=0), name="total_not_negative")]
```

### Who checks what

I created an order with `total = -5`:

| Call | Result |
|---|---|
| `order.full_clean()` | `ValidationError: Constraint "total_not_negative" is violated.` Django validates model constraints in Python too |
| `order.save()` without `full_clean()` | Django didn't check; **PostgreSQL refused** it: `IntegrityError: new row ... violates check constraint "total_not_negative"` |

So forms and serializers give friendly errors, and the constraint catches everything else: a shell script, `bulk_create`, raw SQL or another service writing to the same table.

### What on_delete does, and what it costs

| Option | When the customer is deleted |
|---|---|
| `CASCADE` | Django deletes the orders too, in Python |
| `PROTECT` | Refuse with `ProtectedError` |
| `SET_NULL` | Keep the orders, with no customer (needs `null=True`) |
| `DB_CASCADE` (new in Django 6.1) | The **database** deletes them with `ON DELETE CASCADE` |

I deleted a customer with 20,000 orders both ways on PostgreSQL:

| | Queries | Time | `pre_delete` signals sent |
|---|---|---|---|
| `CASCADE` | 205 | 797 ms | 20,000 |
| `DB_CASCADE` | 1 | 9 ms | 0 |

Python-level `CASCADE` loads the rows in batches, checks every table that points at them, and sends a signal per object. That's useful if you rely on `pre_delete` or `post_delete`, and slow on big relations. `DB_CASCADE` leaves it to the database and sends no signals.

### The difference between null and blank

`null` is about the **database** (may the column be `NULL`?), `blank` is about **validation** (may a form leave it empty?). For text use only `blank=True`; the empty value is then `""`. Otherwise there are two kinds of empty, `NULL` and `""`, and every query has to check both.

### Migrations on a table that's in use

I added `currency = models.CharField(max_length=3, default="INR")`. `sqlmigrate` showed:

```
ALTER TABLE "shop_order" ADD COLUMN "currency" varchar(3) DEFAULT 'INR' NOT NULL;
ALTER TABLE "shop_order" ALTER COLUMN "currency" DROP DEFAULT;
```

Django removes the default from the database right after filling the column. During a rolling deploy the **old code** is still running, and its INSERT doesn't mention `currency`. I ran such an insert and got `null value in column "currency" ... violates not-null constraint`. With `db_default="INR"` the default stays in the database, and the same old-style insert succeeded with `INR`.

How long the `ALTER` takes depends on the default. On a 2-million-row PostgreSQL table:

| New column | Time | Why |
|---|---|---|
| `DEFAULT 'INR' NOT NULL` | 1 ms | A constant: PostgreSQL stores it once, no rewrite |
| `DEFAULT now() NOT NULL` | 1 ms | Evaluated once for the statement |
| `DEFAULT gen_random_uuid() NOT NULL` | **3,797 ms** | A new value per row: the whole table is rewritten while locked |

So the safe recipe for a column that needs computed values is: add it nullable, deploy code that writes it, fill old rows in batches, then add `NOT NULL`. Old and new code must work at every step.
#pit
`default=[]` on a `JSONField` :: All rows would share one list. Django's check reports `fields.E010`. Pass the function: `default=list`.
Floats for money :: `0.1 + 0.2` is `0.30000000000000004`. Use `DecimalField` and `Decimal`.
Trusting `save()` to validate :: It doesn't call `full_clean()`. Put the rule in a database constraint too.
`CASCADE` on a huge relation :: Django loads every row and sends a signal for each. Use `DB_CASCADE` when you don't need the signals.
`default=` on a new column during a rolling deploy :: Django drops the database default, so old code's inserts fail. Use `db_default`.
Editing a migration that has run :: Other databases keep the old version. Write a new one.
#iq
`null=True` vs `blank=True`? :: `null` controls the database column: whether it may hold `NULL`. `blank` controls validation: whether forms, `full_clean()` and the admin accept an empty value. For text fields I set only `blank=True`, so empty is always `""` and there's one kind of empty to query. For an optional date or foreign key I set both, because those have no empty string. `null` without `blank` makes a field optional in the database but required in forms.
What does `on_delete` do? :: It decides what happens to rows that point at a row being deleted. `CASCADE` deletes them, `PROTECT` and `RESTRICT` refuse, `SET_NULL` and `SET_DEFAULT` keep them. These run in Python: on 20,000 orders `CASCADE` took 205 queries, 797 ms and sent 20,000 signals. Django 6.1's `DB_CASCADE` and `DB_SET_NULL` use the database's `ON DELETE`: 1 query, 9 ms, no signals. I choose by whether anything relies on delete signals.
`ForeignKey`, `OneToOneField`, `ManyToManyField`? :: A `ForeignKey` is many-to-one, such as many orders per customer, stored as a column with an index. `OneToOneField` is a foreign key with a unique constraint, used for a profile per user. `ManyToManyField` uses a join table; with `through` you define that table as a model to add fields such as a role or a date. Each side gets a reverse accessor, named with `related_name`.
What are migrations? :: Python files that describe schema changes as ordered operations, generated by `makemigrations` from the difference between the models and the last migration, and applied by `migrate`, which records each one in `django_migrations`. They live in version control so every environment gets the same schema. `sqlmigrate` shows the SQL, which I read for big tables, because some operations rewrite or lock the whole table.
Abstract model, multi-table and proxy inheritance? :: An abstract base class only shares fields and methods; each child gets its own complete table. Multi-table inheritance makes a table per class linked by a one-to-one key, so every read of the child joins, which gets slow. A proxy model uses the same table and changes only Python behaviour, such as a manager, ordering or admin. I use abstract bases for shared timestamps and avoid multi-table inheritance.
How do you change a large table without downtime? :: In steps where old and new code both work. I read `sqlmigrate` first: a constant default is instant on PostgreSQL, but a per-row default such as a UUID rewrote my 2-million-row table in 3.8 seconds under lock. I use `db_default` so old code can still insert, or add the column nullable, backfill in batches, then add `NOT NULL`. Indexes go in with `AddIndexConcurrently` outside a transaction.
#take
- `save()` doesn't validate; database constraints catch every writer.
- `CASCADE` works in Python and sends signals; `DB_CASCADE` is one SQL statement.
- `null` is for the database, `blank` for validation.
- Read `sqlmigrate` before migrating a big table.
- Use `db_default` so old code keeps working during a deploy.
#check
Deleting a customer with orders must fail. Which on_delete? || CASCADE || SET_NULL || *PROTECT || DO_NOTHING :: It raises ProtectedError.
What's special about DB_CASCADE in Django 6.1? || It's slower || *The database deletes the rows, without Django signals || It needs no migration || It only works on SQLite :: In my test it took 1 query instead of 205.
#cards
Default for a JSON list :: `default=list`
Keep a column default in the database during deploys :: `db_default`
Does `save()` call `full_clean()`? :: No

@@ dj-orm | QuerySets: lazy queries, F, Q and N+1
#why
This is where Django interviews are decided. "How many queries does this code run?" separates people who have watched their SQL log from people who have only read the tutorial. Senior rounds go further: why two `Count`s give wrong numbers, how to stop two requests overwriting each other, and how you'd find the slow endpoint in production.
#model
I think of a QuerySet as a description of a SQL query, not its result. Every `.filter()`, `.exclude()` or `.order_by()` returns a new QuerySet with one more clause, and nothing is sent to the database until I actually need the rows, for example when I loop over it, slice it with a step or call `list()`. After that it caches the rows, so reusing the same object is free, but building a new QuerySet is a new query. The trap the interviewer is usually after is N+1: touching a related object in a loop runs one query per row, and I fix it with `select_related` for foreign keys or `prefetch_related` for reverse and many-to-many relations.

**If they ask for an analogy:** a shopping list. You can add and cross out items as long as you like, and you only go to the shop when you need the food.

#body
### Lazy: when the query actually runs

```
orders = Order.objects.filter(status="paid")
orders = orders.exclude(total=0)
recent = orders.order_by("-created")[:10]   # still 0 queries
```

I checked this with `connection.queries` on Django 6.1: the three lines above run **no query**. A query runs when you:

- loop over it, or call `list()`, `len()`, `bool()` or `repr()` on it
- slice it with a step (`qs[::2]`), or take one item (`qs[0]`)
- call a method that returns data: `get()`, `first()`, `count()`, `exists()`, `aggregate()`

`list(qs)` twice on the same object ran **1** query: the second call used the cache. `qs.filter(...)` after that is a new QuerySet and a new query.

### N+1: the bug you'll be asked to spot

```
for order in Order.objects.all():
    print(order.customer.email)
```

With 6 orders and 3 customers, Django ran **7** queries: one for the orders, then one `SELECT … FROM shop_customer WHERE id = 1 LIMIT 21` for each order. With 10,000 orders that's 10,001 round trips, which is the most common reason a Django page is slow.

These are the queries each fix produced in my test:

| Fix | Use it for | Queries | The SQL Django sent |
|---|---|---|---|
| `select_related("customer")` | ForeignKey or one-to-one (one object per row) | 1 | `… FROM shop_order INNER JOIN shop_customer ON …` |
| `prefetch_related("orders")` | Reverse FK or many-to-many (many objects per row) | 2 | `… FROM shop_order WHERE customer_id IN (1, 2, 3)` |
| `.fetch_mode(models.FETCH_PEERS)` | Code you can't easily change, Django 6.1+ | 2 | Loads the missing customer for **all** orders the first time one is used |

Why not join for "many"? A join would repeat each customer once per order, so 1 customer with 1,000 orders sends the customer's columns 1,000 times. `prefetch_related` sends each row once and connects them in Python.

`fetch_mode(models.FETCH_RAISE)` raises `FieldFetchBlocked: Fetching of Order.customer blocked.` the moment code touches a field you didn't load. Use it in tests and in hot paths so an N+1 fails loudly instead of quietly getting slower. The default mode, `FETCH_ONE`, is the classic N+1 behaviour.

### Filtering prefetched data

`c.orders.filter(status="paid")` inside a loop **ignores the prefetch** and runs a new query per customer: 5 queries for 3 customers in my test. Push the filter into the prefetch instead:

```
from django.db.models import Prefetch

customers = Customer.objects.prefetch_related(
    Prefetch("orders", queryset=Order.objects.filter(status="paid"), to_attr="paid_orders")
)
for c in customers:
    print(c.email, len(c.paid_orders))   # 2 queries in total
```

### F, Q and annotate

```
from django.db.models import Count, F, Q, Sum

Order.objects.filter(pk=1).update(total=F("total") + 10)
# UPDATE shop_order SET total = (shop_order.total + 10) WHERE id = 1

Order.objects.filter(Q(status="open") | Q(total__gt=1000))

Customer.objects.annotate(
    spent=Sum("orders__total", filter=Q(orders__status="paid")),
    n=Count("orders"),
).filter(n__gte=2)
```

- **F** refers to a column, so the arithmetic happens **in the database** in one statement. `order.total += 10; order.save()` reads, adds in Python and writes back, so two requests at the same time can lose one update.
- **Q** combines conditions with `|` (or), `&` (and) and `~` (not).
- `annotate` adds a value to **each row** and you can keep filtering. `aggregate` returns **one dictionary** and ends the query.

### The double-count trap

Each customer has orders, and each order has tags. Two aggregates over different relations join both tables, so rows multiply:

```
Customer.objects.annotate(n_orders=Count("orders"), n_tags=Count("orders__tags"))
# my test customer: 2 orders, 4 tags -> n_orders came back as 4

Customer.objects.annotate(spent=Sum("orders__total"), n_tags=Count("orders__tags"))
# spent came back as 1000; the real total is 500
```

`Count(..., distinct=True)` fixes counts (it returned 2 and 4). `distinct` can't fix a `Sum`, so compute it in a `Subquery` or in a separate query.

### Two requests, one last ticket

```
from django.db import transaction

with transaction.atomic():
    ticket = Ticket.objects.select_for_update().get(pk=ticket_id)
    if ticket.left == 0:
        raise SoldOut()
    ticket.left = F("left") - 1
    ticket.save(update_fields=["left"])
```

`select_for_update()` takes a row lock, so the second request waits until the first commits, then sees the new value. It only works inside `transaction.atomic()`. A lock-free option is one conditional update: `Ticket.objects.filter(pk=ticket_id, left__gt=0).update(left=F("left") - 1)` and check whether it returned 1.

### Methods that save a query or memory

| Instead of | Use | Why |
|---|---|---|
| `if qs:` | `qs.exists()` | Sends `SELECT 1 … LIMIT 1` instead of loading rows |
| `len(qs)` | `qs.count()` | `COUNT(*)` in the database, when you don't need the rows |
| looping a huge table | `qs.iterator(chunk_size=2000)` | Streams rows without filling the cache |
| `save()` in a loop | `bulk_create()`, `bulk_update()` | One statement for many rows |
| full objects for one column | `values_list("id", flat=True)` | No model instances built |
#pit
`order.total += 10; order.save()` :: Two requests read the same number, and one change is lost. Use `F()` in an `update()`, or lock the row with `select_for_update()`.
`.filter()` on prefetched data :: It ignores the prefetch and runs a new query each time. Filter in Python, or use `Prefetch(..., queryset=..., to_attr=...)`.
`update()` and `bulk_create()` :: They don't call `save()` and send no `pre_save`/`post_save` signals, so logic in those is skipped.
Two aggregates over different relations :: The joins multiply rows: counts and sums come back too high. Use `distinct=True` for counts and a `Subquery` for sums.
`select_for_update()` outside a transaction :: Django raises `TransactionManagementError`. Wrap it in `transaction.atomic()`.
#iq
When is a QuerySet evaluated? :: When the rows are needed: iterating, `list()`, `len()`, `bool()`, `repr()`, slicing with a step, or methods like `get()`, `first()`, `count()` and `exists()`. Until then each `.filter()` just builds a new query object. After evaluation the QuerySet caches its rows, so a second loop over the same object is free, but a new `.filter()` on it is a new query. I check this with `connection.queries` or Debug Toolbar rather than guessing.
`select_related` vs `prefetch_related`? :: `select_related` follows ForeignKey and one-to-one fields with a SQL join, so it's one query. `prefetch_related` handles reverse ForeignKeys and many-to-many: it runs a second query with `WHERE id IN (…)` and connects the rows in Python. I don't join for "many" relations because the parent's columns would repeat once per child. In Django 6.1, `fetch_mode(FETCH_PEERS)` gives a similar result on demand.
What is an F expression? :: A reference to a column's current value in the database. `update(stock=F("stock") - 1)` becomes one `UPDATE … SET stock = stock - 1`, so there's no gap between reading and writing where another request can sneak in. Without it, reading in Python and saving back loses updates under load. After `save()` with an F, the Python object holds the expression, so call `refresh_from_db()` if you need the number.
`annotate` vs `aggregate`? :: `annotate` adds a computed value to every row, like `n_orders` per customer, and returns a QuerySet you can still filter and order. `aggregate` computes one value over the whole set, like the total revenue, and returns a dictionary, so the query ends there. The trap is combining two aggregates over different relations: the joins multiply rows, so I use `distinct=True` for counts and a `Subquery` for sums.
How do you find slow queries? :: In development, Django Debug Toolbar shows every query, its time and duplicates. In tests, `assertNumQueries` fails when a change adds queries, and `FETCH_RAISE` blocks unplanned lazy loads. For one query, `queryset.explain()` shows the database plan. In production I look at the database's slow query log or `pg_stat_statements` and APM traces, then add the missing index, `select_related`, or caching.
How do you stop two requests from selling the last ticket? :: Inside `transaction.atomic()`, load the row with `select_for_update()` so the second request waits for the first to commit, then check and decrement. Or skip the lock with one conditional statement: `filter(pk=id, left__gt=0).update(left=F("left") - 1)` and treat a result of 0 as sold out. The conditional update scales better; the lock is clearer when the check involves several rows.
#take
- A QuerySet is a query description; it runs when you need the rows, then caches them.
- `select_related` joins one object; `prefetch_related` runs a second `IN` query for many.
- `FETCH_RAISE` in tests turns a hidden N+1 into an error.
- `F()` for read-modify-write in one statement; `select_for_update()` when you must check first.
- Two aggregates over different relations multiply rows.
#check
How many queries: qs = Order.objects.all(); list(qs); list(qs)? || 0 || *1 || 2 || It depends on the rows :: The QuerySet caches its result after the first evaluation.
Each customer has many orders. Which avoids N+1 for customer.orders.all()? || select_related || *prefetch_related || annotate || iterator :: A join would repeat the customer for every order; prefetch_related runs one extra IN query.
#cards
Add 1 in the database without a race :: `update(n=F("n") + 1)`
Fail a test that runs too many queries :: `assertNumQueries`
Load one related object with a join :: `select_related`

@@ dj-views | Views, forms and templates
#why
"Function or class-based views?" is asked for the reasoning, not the answer. Forms follow, because they show how Django validates input, and the security questions hide in the details: a `ModelForm` with `fields = "__all__"` lets a user make themselves an admin, a mixin in the wrong place switches off the login check, and a template loop can run a query per row without anyone seeing it in the view.
#model
A Django view is any callable that takes an `HttpRequest` and returns an `HttpResponse`. A function view does that directly. A class-based view becomes a function through `as_view()`, which on each request creates an instance and calls `dispatch()`, which picks `get()` or `post()`. Generic views are built from mixins, and Python's method resolution order decides whose `dispatch()` runs first, so mixins like `LoginRequiredMixin` go on the left; on the right their check is silently skipped. A form is a validator: it converts and checks each field, runs `clean_<field>` for fields that passed, then `clean()` for cross-field rules, and fills `cleaned_data` or `errors`.

**If they ask for an analogy:** a function view is a recipe you read top to bottom; a class-based view is a ready meal, fast if you want what's in it.

#body
### The same view twice

```
from django.contrib.auth.decorators import login_required
from django.contrib.auth.mixins import LoginRequiredMixin
from django.shortcuts import render
from django.views.generic import ListView

@login_required
def order_list(request):
    orders = Order.objects.filter(customer__email=request.user.email).select_related("customer")
    return render(request, "orders/list.html", {"orders": orders})

class OrderList(LoginRequiredMixin, ListView):
    template_name = "orders/list.html"
    context_object_name = "orders"
    paginate_by = 20

    def get_queryset(self):
        return Order.objects.filter(customer__email=self.request.user.email).select_related("customer")
```

| | Function | Class |
|---|---|---|
| Reading | Everything in one place | You must know the parent classes |
| Standard lists and forms | You write it | Done, with pagination |
| Sharing behaviour | Decorators | Mixins, always on the **left** |

### Why the mixin goes on the left

I called both versions as an anonymous user:

| Class definition | Result |
|---|---|
| `class V(LoginRequiredMixin, ListView)` | 302 to `/accounts/login/?next=/orders/` |
| `class V(ListView, LoginRequiredMixin)` | **The list was rendered** |

Python looks up `dispatch()` from left to right. With `ListView` first, its `dispatch()` runs and the mixin's check never happens. No error, no warning.

### Forms: what runs, in which order

```
from django import forms

class BookingForm(forms.Form):
    start = forms.DateField()
    end = forms.DateField()
    guests = forms.IntegerField(min_value=1)

    def clean_guests(self):
        return self.cleaned_data["guests"]

    def clean_end(self):
        return self.cleaned_data["end"]

    def clean(self):
        data = super().clean()
        if data.get("start") and data.get("end") and data["end"] < data["start"]:
            raise forms.ValidationError("End must be after start")
        return data
```

With `start=2027-01-10`, `end=2027-01-05` and `guests=0`, `is_valid()` called `clean_end` and `clean()`, but **not** `clean_guests`: the guests field had already failed its own `min_value` check. `clean()` still ran and added "End must be after start". So in `clean()`, use `data.get()`: a field that failed earlier isn't in `cleaned_data`.

| Step | Runs | Puts errors on |
|---|---|---|
| Field conversion and validators (`min_value`, `max_length`) | Every field | That field |
| `clean_<field>()` | Only if that field passed | That field |
| `clean()` | Always | The whole form (`__all__`) |

### ModelForm and `fields = "__all__"`

I gave a normal user a profile form built on the user model, once with `fields = "__all__"` and once with `fields = ["first_name", "phone"]`, and posted the extra fields `is_superuser=on` and `is_staff=on`:

| Form | After saving |
|---|---|
| `fields = "__all__"` | `is_superuser: True`, `is_staff: True`. The user made themselves an admin. It also blanked the email, because that field wasn't in the post |
| `fields = ["first_name", "phone"]` | Both still `False`; extra keys were ignored |

List the fields by name, always.

### Post, then redirect

```
def edit_order(request, pk):
    order = get_object_or_404(Order, pk=pk, customer__email=request.user.email)
    form = OrderForm(request.POST or None, instance=order)
    if request.method == "POST" and form.is_valid():
        form.save()
        return redirect("order-detail", pk)     # a reload now repeats a GET, not the POST
    return render(request, "orders/edit.html", {"form": form})
```

### Templates: escaping and hidden queries

`{{ name }}` with `<script>alert(1)</script>` rendered as `&lt;script&gt;alert(1)&lt;/script&gt;`: escaped, safe. With `{{ name|safe }}` the script came out as real HTML.

The view can look perfect while the template runs the queries. A loop of `{{ o.customer.email }}` over 50 orders ran **51 queries**; with `select_related("customer")` in the view, 1. Templates can't be profiled by reading the view, so count queries in a test or with the debug toolbar.
#pit
`fields = "__all__"` in a `ModelForm` :: A user posted `is_superuser=on` and became an admin. List fields by name.
`|safe` or `mark_safe` on user input :: It turns escaping off. Clean the HTML with an allow list first, or don't allow it.
`LoginRequiredMixin` on the right :: `ListView.dispatch()` runs first and the page is shown to anonymous users.
Reading `cleaned_data["x"]` in `clean()` :: A field that failed earlier is missing and you get a `KeyError`. Use `.get()`.
Related objects in template loops :: 50 orders ran 51 queries. Use `select_related` or `prefetch_related` in the view.
Rendering after a successful POST :: A reload sends the form again. Redirect.
#iq
Function-based or class-based views? :: Function views are explicit: everything is visible in one place, which suits special logic. Generic class-based views save code for standard lists, detail pages and form handling, with pagination and hooks such as `get_queryset`, but you must know the parent classes and the method resolution order, as a misplaced mixin silently skips checks. I use classes for plain CRUD and functions when the flow is unusual.
How does form validation work? :: `is_valid()` triggers `full_clean()`. First each field converts the raw string and runs its validators; then `clean_<field>()` runs, but only for fields that passed; then `clean()` runs for rules across fields, even if some fields failed, so it must use `cleaned_data.get()`. Valid values end up in `cleaned_data`, errors in `form.errors`, with cross-field errors under `__all__`. A `ModelForm` also validates the model's constraints.
`Form` vs `ModelForm`? :: A `ModelForm` builds its fields from a model, validates the model's constraints and unique fields, and can `save()` an instance. A plain `Form` is for input that doesn't map to one model, such as a search or a contact form. With `ModelForm` I always list `fields` by name: in my test `"__all__"` let a user set `is_superuser` on their own account.
Why redirect after a POST? :: If the view renders a page directly after a successful POST, a browser reload or back button sends the POST again and can create a duplicate order or payment. Redirecting (Post/Redirect/Get) makes the last request a GET, so a reload is harmless. On a failed POST you render the form again with errors, without redirecting, so the user sees what to fix.
What is a context processor? :: A function listed in the template settings that receives the request and returns a dictionary added to every template rendered with a `RequestContext`, for example `request`, `user`, `messages` or a site-wide setting. It saves passing the same values from each view. Because it runs for every render, keep it cheap, and make anything expensive lazy, or every page pays for a query.
#take
- Mixins go on the left; on the right they're silently skipped.
- Field checks, then `clean_<field>` for fields that passed, then `clean()` always.
- List `ModelForm` fields by name; `"__all__"` exposed `is_superuser`.
- Redirect after a successful POST.
- Templates escape by default, but can hide N+1 queries.
#check
class Orders(ListView, LoginRequiredMixin) shows orders to anonymous users. Why? || ListView has no user || *The mixin must be on the left || login_required is missing in the URLs || Sessions are off :: The method order calls ListView.dispatch first.
Where do you check that the end date is after the start date? || clean_end only || In the template || *In clean() || In the URL :: It needs both fields, and clean() runs even if one field failed.
#cards
Validated values of a form :: `form.cleaned_data`
Does `clean_<field>()` run if the field's own check failed? :: No, but `clean()` still runs
Prevent a double submit on reload :: Redirect after POST

@@ dj-auth | Users, permissions and security
#why
Two questions come up nearly every time: "how do you add fields to the user?" and "what does Django protect you from?" Seniors are expected to go further: why a custom user model must exist from day one, what `login()` does to the session, how slow password hashing is on purpose, and which one-line shortcut switches each protection off.
#model
I split Django auth into three parts. Authentication checks credentials: `authenticate()` asks each backend, and `login()` stores the user's id in the session and gives the session a new key, which stops session fixation. On each request, the middleware loads `request.user` from that id. Authorisation is permission strings per model, add, change, delete and view, given to groups, while per-object rules like "only your own orders" go in the query. And protection is built into other layers: templates escape, the ORM sends parameters, the CSRF middleware checks tokens. So almost every Django security hole I've seen is one of those defaults switched off, like `|safe`, `raw()` with an f-string or `@csrf_exempt`.

**If they ask for an analogy:** Django is a car with the airbags built in. Most accidents happen because someone switched one off.

#body
### The user model, from day one

```
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    phone = models.CharField(max_length=20, blank=True)
```

`AUTH_USER_MODEL = "accounts.User"`, set **before the first migration**. Many tables (admin log, sessions you build, every foreign key to the user) point at it, and swapping it later means rewriting those migrations by hand. In code use `get_user_model()`, and in foreign keys `settings.AUTH_USER_MODEL`.

### Passwords, measured

| Call | What was stored |
|---|---|
| `User(username="ravi", password="abc123").save()` | `'abc123'`, **plain text** |
| `User.objects.create_user("meera", "m@x.in", "abc123")` | `pbkdf2_sha256$1500000$sPZf...`, a salted hash |

Django 6.1 uses PBKDF2-SHA256 with **1,500,000 iterations**. One hash took **394 ms** on my machine. That's deliberate: an attacker with a stolen table pays the same cost per guess. It also means a login endpoint is CPU-heavy, so rate-limit it. Old hashes with fewer iterations are upgraded automatically at the user's next login. Argon2 is available as a stronger option.

### Sign-in and the session

I put an item in an anonymous session, then logged in: the **session key changed**, and the cart value was kept. A new key at login stops session fixation, where an attacker plants a known session id and waits for the victim to sign in with it. Call `login()` (not your own "set the id") so you get this.

### Permissions

- Each model gets four permissions: `add_`, `change_`, `delete_` and `view_order`. Give them to **groups**, not to single users.
- `@permission_required("orders.change_order", raise_exception=True)` protects a view with a 403.
- These are for the **whole model**. "Only your own orders" is a filter in the query, or a package such as django-guardian for per-object rules.
- `LoginRequiredMiddleware` (Django 5.1) makes every page require login. Anonymous `/form/` got a 302 to the login page; a view marked `@login_not_required`, such as a health check, answered 200.

### What's protected, and how it gets switched off

| Attack | Protection | How people switch it off |
|---|---|---|
| XSS | Templates escape | `|safe`, `mark_safe`, `format_html` misused |
| SQL injection | The ORM sends values as parameters | `raw()` or `cursor.execute()` with an f-string |
| CSRF | Token in each form, checked by middleware | `@csrf_exempt` |
| Clickjacking | `X-Frame-Options: DENY` | Removing the middleware |
| Stolen password table | Slow salted hashes | `User(password=...)` |
| Inline script injection | `ContentSecurityPolicyMiddleware` (Django 6.0) | Not enabling it |

A test client with `enforce_csrf_checks=True` posting without a token got **403** ("CSRF cookie not set"). The fix is `{% csrf_token %}` in the form, and behind a proxy or on another subdomain `CSRF_TRUSTED_ORIGINS`, never `@csrf_exempt`.

### Before you go live

`python manage.py check --deploy` on a fresh project reported **7 issues**, including `DEBUG` on, an insecure secret key, no HTTPS redirect, no HSTS, and session and CSRF cookies without `Secure`. Run it in CI so a settings change can't quietly undo one.
#pit
`from django.contrib.auth.models import User` :: It breaks with a custom user model. Use `get_user_model()`.
`User(password="abc")` :: I saw the password stored as plain text. Use `create_user` or `set_password`.
Adding a custom user model in month six :: Existing migrations and foreign keys point at `auth.User`. Start with one on day one.
`@csrf_exempt` to make a form work :: Add `{% csrf_token %}`, or `CSRF_TRUSTED_ORIGINS` behind a proxy.
Hiding a button instead of checking the permission :: The URL still works for anyone who knows it.
No rate limit on login :: Each attempt costs about 0.4 s of CPU, so a guessing script is also a cheap denial of service.
#iq
`AbstractUser` vs `AbstractBaseUser`? :: `AbstractUser` is Django's full user (username, names, email, staff flags, permissions) and you add fields; that's what I use most of the time, set before the first migration. `AbstractBaseUser` gives only the password, last login and the hashing methods, so you define the identifying field, such as email, `USERNAME_FIELD`, `REQUIRED_FIELDS`, and a manager with `create_user` and `create_superuser`, plus `PermissionsMixin` for permissions.
How does Django's CSRF protection work? :: Django sets a secret in the `csrftoken` cookie and puts a masked version of it in each form with `{% csrf_token %}`. `CsrfViewMiddleware` rejects any unsafe request (POST, PUT, DELETE) whose token doesn't match the cookie, with a 403, and on HTTPS also checks the `Origin` or `Referer` against trusted origins. Another site can make the browser send the cookie, but can't read it to copy the token. `SameSite` cookies add a second layer.
How does Django store passwords? :: As `algorithm$iterations$salt$hash`, by default PBKDF2-SHA256 with 1,500,000 iterations in Django 6.1; one hash took about 394 ms on my machine, which is the point. Each password has its own random salt, so identical passwords look different. When the iteration count goes up in a new release, Django re-hashes a user's password at their next successful login. Argon2 can be made the first hasher.
How do you check permissions per object? :: Model permissions are all-or-nothing, so for "your own orders" I filter the queryset by owner, or use `get_object_or_404` with the owner in the filter, which returns 404 for someone else's object. For richer rules, such as sharing with specific users, a package like django-guardian stores per-object permissions, or a DRF permission class with `has_object_permission`.
Is Django's ORM safe against SQL injection? :: Yes for normal queries: values are sent as parameters, separate from the SQL text. The risk is in escape hatches: `raw()`, `extra()`, `RawSQL` and `cursor.execute()` are safe only when values go in the parameter list, not into the string with an f-string. Column or table names from user input can't be parameters, so they need an allow list.
#take
- Custom user model before the first migration.
- `create_user` or `set_password`; never assign `password` directly.
- `login()` rotates the session key; slow hashing is a feature, so rate-limit login.
- Model permissions are per model; per-object checks belong in the query.
- `check --deploy` in CI.
#check
Which call stores a password correctly? || User.objects.create(password=p) || user.password = p || *User.objects.create_user(name, email, password=p) || user.save(password=p) :: create_user and set_password hash it; assigning the field stores plain text.
A form answers 403 "CSRF verification failed". What's the right fix? || @csrf_exempt || DEBUG = True || *{% csrf_token %} in the form || A GET form :: Also check CSRF_TRUSTED_ORIGINS behind a proxy.
#cards
Get the active user model :: `get_user_model()`
Check settings for production :: `manage.py check --deploy`
What `login()` does to the session key :: Gives it a new one, against session fixation

@@ dj-drf | REST framework: serializers and viewsets
#why
Most Django jobs are API jobs. Django REST framework (DRF) questions start with "what is a serializer?" and end with "why is this endpoint slow?" and "how do you stop a user from editing someone else's order?". Seniors know that a serializer field can hide a query per row, that the owner must come from the server, and that DRF itself has a real cost on large lists.
#model
A serializer has two jobs. Outwards, it reads attributes from model instances, following `source` paths like `customer.email`, and turns them into plain data for JSON. Each attribute access is ordinary Python, so a related object that wasn't loaded triggers a query per row, which is why I load relations in `get_queryset`. Inwards, it validates request data with field checks, `validate_<field>` and `validate`, and only then does `save()` call `create()` or `update()`. A viewset wires the serializer to a queryset and the standard actions, and a router builds the URLs. I filter by owner in `get_queryset`, so another user's object is a 404, and set the owner in `perform_create`, never from the request body.

**If they ask for an analogy:** a translator at the border. Outwards it turns objects into JSON; inwards it checks the papers before anyone gets in.

#body
### A typical serializer and viewset

```
from rest_framework import serializers, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

class OrderSerializer(serializers.ModelSerializer):
    customer_email = serializers.EmailField(source="customer.email", read_only=True)

    class Meta:
        model = Order
        fields = ["id", "status", "total", "note", "customer_email"]
        read_only_fields = ["status"]

    def validate_total(self, value):
        if value <= 0:
            raise serializers.ValidationError("Must be more than 0")
        return value

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer

    def get_queryset(self):
        return (Order.objects
                .filter(customer__email=self.request.user.email)
                .select_related("customer"))

    def perform_create(self, serializer):
        serializer.save(customer=Customer.objects.get(email=self.request.user.email))

    @action(detail=True, methods=["post"])
    def pay(self, request, pk=None):
        order = self.get_object()
        order.status = Order.Status.PAID
        order.save(update_fields=["status"])
        return Response(self.get_serializer(order).data)
```

```
from rest_framework.routers import DefaultRouter

router = DefaultRouter()
router.register("orders", OrderViewSet, basename="order")
urlpatterns = router.urls          # /orders/, /orders/5/, /orders/5/pay/
```

### What I measured (DRF 3.18, Django 6.1, PostgreSQL)

| Request | Result |
|---|---|
| `GET /orders/` for 50 orders, without `select_related` | 200, **51 queries**: one for the list, one per `customer.email` |
| The same with `select_related("customer")` | 200, **1 query** |
| `GET /orders/<id>/` of another user's order | **404**: it isn't in `get_queryset()`, so it doesn't exist for this user |
| `POST` with `"status": "paid"` and `"customer_email": "ravi@…"` in the body | 201, but saved as `open` and owned by the caller: read-only fields are ignored, and the owner came from `perform_create` |
| `POST` with `"total": "0"` | 400 `{"total": ["Must be more than 0"]}` |

The 404 is better than a 403 here: it doesn't confirm that order 5 exists.

### Where each rule goes

| Rule | Place |
|---|---|
| One field (`total > 0`) | `validate_total` |
| Several fields (`end > start`) | `validate` |
| Values from the server (owner, created by) | `perform_create`, via `serializer.save(...)` |
| Which rows a user may see or change | `get_queryset` |

### Nested writes

A `ModelSerializer` with a nested serializer (`items = ItemSerializer(many=True)`) reads nicely but refuses to write. My POST failed with `AssertionError: The .create() method does not support writable nested fields by default.` Write `create()` yourself and wrap it in `transaction.atomic()`, so a failed item doesn't leave an order without items.

### What DRF costs on big lists

Turning 5,000 already-loaded orders into data with the `ModelSerializer` took **39 ms**. Fetching the same 5,000 rows as dictionaries with `.values()`, query included, took **8 ms**. DRF's field objects, `source` lookups and validation hooks run per field per row. For normal pages (20 to 100 rows) it doesn't matter; for exports or large internal endpoints, paginate, or serve `.values()` directly.

### From simple to ready-made

| Class | You write |
|---|---|
| `APIView` | `get`, `post` and so on, by hand |
| `ListCreateAPIView` and other generics | A queryset and a serializer |
| `ModelViewSet` | The same, for all five actions, plus a router |
#pit
`fields = "__all__"` :: New internal columns appear in the API, and become writable.
`source="customer.email"` without `select_related` :: 50 rows ran 51 queries. Load relations in `get_queryset`.
`SerializerMethodField` with a query inside :: One query per row. Use `annotate` or `prefetch_related`.
Taking the owner from the request body :: Anyone could create orders for someone else. Set it in `perform_create`.
Nested writes on a `ModelSerializer` :: They raise an `AssertionError`. Write `create()` yourself, in a transaction.
Serializing thousands of rows per request :: DRF took about 5 times as long as `.values()`. Paginate.
#iq
What is a serializer? :: It converts between model instances and plain data. Outwards, it reads each declared field, following `source` paths, and returns a dictionary for the renderer. Inwards, it validates request data with field checks, `validate_<field>` and `validate`, exposes `validated_data` and `errors`, and its `save()` calls `create()` or `update()`. It's the API equivalent of a Django form, and also where per-row queries hide.
`Serializer` vs `ModelSerializer`? :: With `Serializer` you declare every field and write `create()` and `update()` yourself, which suits input that isn't one model. `ModelSerializer` builds fields from the model, including validators for unique fields and choices, and provides default `create` and `update`. It doesn't handle writable nested serializers: that raises an `AssertionError` until you write `create()` yourself. I always list `fields` explicitly.
`APIView` vs generic views vs `ViewSet`? :: `APIView` gives full control: you write each method, with DRF's authentication, permissions and parsing around it. Generic views such as `ListCreateAPIView` add queryset, serializer, pagination and filtering for one or two actions. A `ModelViewSet` covers all five CRUD actions plus custom `@action` endpoints, and a router builds the URLs. I use viewsets for resources and `APIView` for endpoints that aren't a resource.
How do you speed up a slow list endpoint? :: Count the queries first with the debug toolbar or `assertNumQueries`. Add `select_related` for foreign keys and `prefetch_related` for many-related fields in `get_queryset` (my 50-row list went from 51 queries to 1), use `annotate` instead of per-row counts, paginate, and trim fields. For big exports, serializers themselves cost time; `.values()` was about 5 times faster for 5,000 rows. Cache last.
How do you use different serializers for reading and writing? :: Override `get_serializer_class()` and choose by `self.action`, for example a detailed read serializer for `list` and `retrieve`, and a smaller write serializer for `create` and `update`. Alternatively use one serializer with `read_only=True` and `write_only=True` fields. For the response after a write, I often serialize the saved instance with the read serializer so clients get a consistent shape.
What's the difference between `validate` and `perform_create`? :: `validate()` runs during `is_valid()` and checks the incoming data across fields; it shouldn't touch the database for writes. `perform_create()` is a viewset hook that runs after validation succeeded and calls `serializer.save()`, where I pass values that come from the server, such as `customer` or `created_by`. In my test a `customer_email` in the body was ignored and the owner came from `perform_create`.
#take
- Serializers translate outwards and validate inwards.
- Filter by owner in `get_queryset`: another user's object is a 404.
- Server values such as the owner go in through `perform_create`.
- Load relations in `get_queryset`, or each row runs a query.
- DRF has a per-row cost: paginate big lists.
#check
A list of 50 orders runs 51 queries. customer_email comes from the customer. Fix? || Pagination || *select_related("customer") in get_queryset || A bigger server || SerializerMethodField :: The customer is then loaded with a join: 1 query in my test.
A user requests another user's order. With the filter in get_queryset, the answer is… || 403 || 200 || *404 || 401 :: The order isn't in the queryset, so it doesn't exist for this user.
#cards
Extra endpoint on a viewset :: `@action`
Check one field in a serializer :: `validate_<field>`
Set the owner when creating :: `perform_create`

@@ dj-drfauth | REST framework: auth, permissions and pagination
#why
After serializers come the settings around them: who may call this, how many results, how often. Interviewers like to ask for a custom permission, then check the details that bite in production: DRF's default is to **allow everyone**, object permissions are never checked on lists, the same "not signed in" can be a 401 or a 403, and page-number pagination gets slower the deeper you go.
#model
Before a DRF view method runs, `initial()` does three checks in order. Authentication: each authentication class tries to identify the user, and the first that succeeds sets `request.user`. Permissions: every class's `has_permission()` must return true. Throttling: each throttle checks a request count in the cache. Only then does my `list()` or `retrieve()` run. The detail people miss is that `has_object_permission()` only runs when the view calls `get_object()`, which detail views do and list views don't, so lists must be protected by the queryset. I also set `IsAuthenticated` as the default, because DRF's own default is `AllowAny`.

**If they ask for an analogy:** three doors in a row (who are you, may you do this, not too fast), plus a fourth door for one object that only some rooms have.

#body
### The three doors

| Step | Class | Fails with |
|---|---|---|
| Authentication | Session, token, JWT | 401 or 403 (see below) |
| Permission | `IsAuthenticated`, your own | 403 |
| Throttling | `UserRateThrottle` | 429 |

```
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework.authentication.SessionAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.CursorPagination",
    "PAGE_SIZE": 20,
}
```

### What I measured (DRF 3.18)

| Setup | Anonymous request |
|---|---|
| No permission settings at all | **200**: the default is `AllowAny` |
| `TokenAuthentication` + `IsAuthenticated` | **401** with `WWW-Authenticate: Token` |
| `SessionAuthentication` + `IsAuthenticated` | **403**, no `WWW-Authenticate` header |
| `UserRateThrottle` at `3/min`, 4th request | **429** with `Retry-After: 60` |

The 401 vs 403 difference comes from HTTP: a 401 must say how to authenticate in a `WWW-Authenticate` header. Session login has no such scheme, so DRF answers 403. Clients that redirect to login on 401 need to know which one your API sends.

### Your own permission, and when it runs

```
from rest_framework.permissions import SAFE_METHODS, BasePermission

class IsOwnerOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        return request.method in SAFE_METHODS or request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        return request.method in SAFE_METHODS or obj.owner_id == request.user.id
```

I logged the calls with an object check that always returns false:

| View | Calls | Result |
|---|---|---|
| Detail (`RetrieveAPIView`) | `has_permission`, `has_object_permission` | 403 |
| List (`ListAPIView`) | `has_permission` only | **200 with all rows** |

So a list must be protected by its **queryset** (filter by owner), and a custom detail view that does `Order.objects.get(pk=pk)` instead of `self.get_object()` skips the object check too.

### Different rules per action

```
def get_permissions(self):
    if self.action in ("destroy", "refund"):
        return [IsAdminUser()]
    return [IsAuthenticated(), IsOwnerOrReadOnly()]
```

### Which authentication?

| | Session | Token (DRF's `authtoken`) | JWT (Simple JWT) |
|---|---|---|---|
| Good for | A browser app on the same site | Mobile apps, scripts, servers | Many services that verify without a database |
| Stored | Server session, `HttpOnly` cookie | One row per user | Nowhere on the server |
| Revoke | Delete the session | Delete the row | Hard: wait for expiry, or keep a deny list |
| Watch out for | CSRF tokens on writes | Token never expires by default | Keep access tokens short |

### Pagination, measured on 1 million rows

I read 20 orders at different depths from a 1,000,052-row PostgreSQL table with an index on `(created, id)`:

| Method | Time |
|---|---|
| Page 1 (`OFFSET 0`) | 1.0 ms |
| Page 1,000 (`OFFSET 19,980`) | 3.2 ms |
| Page 25,000 (`OFFSET 499,980`) | 55.8 ms |
| Page 50,000 (`OFFSET 999,980`) | 110.1 ms |
| Cursor (`WHERE created < last seen`) at the same depth | **1.4 ms** |
| The `COUNT(*)` page-number pagination runs on every page | 33.2 ms |

`OFFSET` makes the database walk and throw away every skipped row, so deep pages get linearly slower, and page-number pagination also counts the whole table each time. Cursor pagination continues from the last row through the index: constant time, and no skipped or repeated rows when new ones are inserted. The cost is that you can only go next and previous, not jump to page 7.
#pit
No `DEFAULT_PERMISSION_CLASSES` :: The default is `AllowAny`; my anonymous request got 200. Set `IsAuthenticated` and open views on purpose.
Relying on `has_object_permission` for lists :: It's never called there; the list returned every row. Filter the queryset.
`Order.objects.get(pk=pk)` in a view :: It skips `get_object()` and with it the object check.
Throttling with the local memory cache :: Each process counts alone. Use Redis.
No `max_page_size` :: `?page_size=100000` loads your whole table. Set a maximum.
Page-number pagination on huge tables :: Deep pages took 110 ms plus a 33 ms count. Use cursor pagination.
#iq
Authentication vs permission in DRF? :: Authentication identifies the caller: each class in `authentication_classes` inspects the request (session cookie, token header, JWT) and the first success sets `request.user` and `request.auth`. Permission decides whether that user may perform this action: every class's `has_permission` must pass. They run in that order in `initial()`, before throttling and before the handler. Failing authentication with a scheme like Token gives 401; failing permission gives 403.
`has_permission` vs `has_object_permission`? :: `has_permission` runs on every request before the handler, with only the request and view. `has_object_permission` runs only when the view calls `get_object()`, with the object loaded, so detail, update and delete views get it but list views don't. In my test a list with a deny-everything object check still returned all rows. So list protection belongs in `get_queryset`, and custom views must use `get_object()`.
How do you use different permissions per action? :: Override `get_permissions()` and return instances based on `self.action`, such as admin-only for `destroy` and owner checks for `update`. For extra endpoints, `@action(permission_classes=[...])` sets them per action. I keep the default `IsAuthenticated` in settings so that a new view is closed unless I open it, and test each action's status code as anonymous, other user, owner and admin.
Why cursor pagination? :: Offset pagination makes the database read and discard every skipped row and usually runs a `COUNT(*)` too: on 1 million rows, page 50,000 took 110 ms plus a 33 ms count, versus 1.4 ms with a cursor. A cursor continues after the last row's indexed sort key, so time stays constant, and inserts don't cause skipped or repeated rows. It needs a unique, indexed ordering and gives up jumping to a page number.
Token or session authentication? :: Session authentication fits a browser app on the same site: the `HttpOnly` cookie can't be read by scripts, but writes need CSRF tokens, and an anonymous user gets 403, not 401. Tokens fit mobile apps, scripts and other servers: sent in a header, so no CSRF, and revoked by deleting the token. DRF's built-in tokens never expire, so I add expiry or use short-lived JWTs with refresh tokens.
#take
- Authentication, permission, throttling, then the handler.
- DRF's default permission is `AllowAny`: set `IsAuthenticated` globally.
- `has_object_permission` runs only through `get_object()`, never on lists.
- Session auth answers 403, token auth 401.
- Cursor pagination stays fast at any depth.
#check
What's DRF's default permission without any settings? || IsAuthenticated || *AllowAny || IsAdminUser || DjangoModelPermissions :: My anonymous request got 200. Set DEFAULT_PERMISSION_CLASSES in every project.
A list view has a permission whose has_object_permission always returns False. What does GET /orders/ return? || 403 || 404 || *200 with every row || 401 :: Object checks only run through get_object(), which list views never call.
#cards
Read-only methods in DRF :: `SAFE_METHODS`: GET, HEAD, OPTIONS
When object permissions are checked :: Only in `get_object()`
Pagination for an endless feed :: Cursor pagination

@@ dj-signals | Signals, caching, async and background tasks
#why
These topics show whether you've run Django under load. Signals are a trap: they look asynchronous and decoupled, and they're neither. Background tasks bring the classic race where a worker can't find the row you just created. Seniors are expected to explain both with the transaction in mind, and to know what Django 6's new tasks framework does and doesn't do.
#model
I think of a signal as a normal function call that Django makes for me. When `save()` finishes, Django runs every `post_save` receiver one after another, in the same thread and the same transaction, before `save()` returns. So a slow receiver slows the request, an error in one rolls the save back, and bulk operations like `update()` don't send signals at all. A background task is the opposite: `enqueue()` puts a message on a queue and returns at once, and a separate worker with its own database connection runs it later. That worker can only see committed rows, which is why I queue tasks in `transaction.on_commit` and pass ids, not objects.

**If they ask for an analogy:** a signal is a doorbell that rings while you wait at the door; a task is a letter you post, read later by someone who only sees what's already been delivered.

#body
### Signals run in your request and your transaction

```
from django.db import transaction
from django.db.models.signals import post_save
from django.dispatch import receiver

@receiver(post_save, sender=Order)
def order_saved(sender, instance, created, **kwargs):
    if created:
        transaction.on_commit(lambda: send_receipt.enqueue(instance.pk))
```

What I measured on Django 6.1:

| Test | Result |
|---|---|
| A `post_save` receiver that sleeps 300 ms | `Order.objects.create()` took **308 ms**; the receiver ran in `MainThread` |
| A receiver that raises, inside `transaction.atomic()` | The exception reached the caller and the order was **rolled back**: 0 rows added |
| `update()` on 100 rows, then `bulk_create()` of 100 | `post_save` was called **0 times** |

So signals add their time to the request, can break the save, and are skipped by bulk operations. They're useful for reacting to models you don't own (third-party apps). For your own code, an explicit function call is easier to follow and to test.

### The on_commit race, measured

I created an order inside `transaction.atomic()` and had a "worker" on a second database connection look it up:

| When the worker started | Did it find the order? |
|---|---|
| Inside the transaction, right after `create()` | **No**: `exists()` was `False` |
| From `transaction.on_commit()` | Yes |

In production that shows up as occasional `Order matching query does not exist` errors in the worker, more often under load. `on_commit` also means a task is never sent for a transaction that rolls back.

### Background tasks: Django's framework and Celery

```
from functools import partial
from django.db import transaction
from django.tasks import task

@task
def send_receipt(order_id):
    order = Order.objects.get(pk=order_id)
    ...

with transaction.atomic():
    order = Order.objects.create(customer=c, total=10)
    transaction.on_commit(partial(send_receipt.enqueue, order.pk))
```

| Backend | What `enqueue()` did in my test |
|---|---|
| `ImmediateBackend` (the default) | Ran the task at once in the same process: status `SUCCESSFUL` |
| `DummyBackend` | Stored it and never ran it: status `READY` |

Django ships these two **for development and tests only**. It provides no worker; production needs a third-party backend with a queue and a worker process. Celery remains common, with retries, schedules and many brokers. Task arguments are serialized to JSON: passing an object raised `TypeError: Unsupported type`. Pass ids, and load fresh data in the task, so it never works on a stale copy.

### Caching

```
from django.core.cache import cache
from django.db.models import F, Sum
from django.views.decorators.cache import cache_page

def top_customers():
    return cache.get_or_set(
        "top-customers:v1",
        lambda: list(Customer.objects.annotate(spent=Sum("orders__total"))
                     .order_by(F("spent").desc(nulls_last=True))
                     .values("id", "email", "spent")[:10]),
        timeout=300,
    )
```

From small to large: one value, a template fragment with `{% cache %}`, or a whole view with `@cache_page(60)`. `cache_page` keys on the URL, so never use it on pages with personal data. The local memory cache is per process; with several workers use Redis, or each worker keeps its own stale copy.

### Async

- `async def` views help when a view mostly **waits on other services**, such as calling two HTTP APIs at once with `asyncio.gather`.
- The ORM has async methods (`aget`, `acreate`, `async for`), but `transaction.atomic()` has no async form, so transactional code goes through `sync_to_async`.
- The Django docs are clear that you get the full async benefit only with no synchronous middleware: a single one makes Django run each request in a thread to emulate a synchronous environment. Check your middleware before switching to ASGI for speed.
- Views that mostly hit the database or compute gain little or nothing from async.
#pit
Slow work in a signal :: My 300 ms receiver made `create()` take 308 ms. Put it into a task.
Enqueueing a task inside the transaction :: The worker's connection couldn't see the new row. Use `transaction.on_commit`.
Expecting signals from `update()` and `bulk_create()` :: I saw 0 calls for 200 rows.
`post_save` that saves the same object again :: It calls itself without end. Use `update()` or `update_fields` with a guard.
Passing a model object to a task :: Arguments are JSON; it fails, or works on stale data. Pass the id.
Using Django's built-in task backends in production :: They run tasks inline or never. Add a real backend with a worker.
#iq
What are signals, and when do you use them? :: A registry of receivers that Django calls when something happens, such as `post_save` or `pre_delete`. The sender calls them synchronously, so they add to the request time and share its transaction. I use them to react to models I don't own, like a third-party user model. In my own code I prefer an explicit service function, because the call is visible, ordered and easy to test.
Are Django signals asynchronous? :: No. `send()` calls every receiver in turn, in the same thread and inside the same transaction, before the sending code continues. In my test a 300 ms receiver made `create()` take 308 ms, and a receiver that raised rolled the save back. Bulk operations such as `update()` and `bulk_create()` send no model signals at all. For background work, a receiver should only enqueue a task in `on_commit`.
Why `transaction.on_commit`? :: A worker uses its own database connection and can't see uncommitted rows: my worker started inside the transaction didn't find the new order, while one started from `on_commit` did. `on_commit` runs the callback only after a successful commit and drops it if the transaction rolls back, so no email is sent for an order that was never saved. In tests use `captureOnCommitCallbacks`.
How would you cache in Django? :: First measure what's slow. Then cache the smallest piece that helps: a computed value with `cache.get_or_set` and a versioned key and timeout, a template fragment, or a whole public view with `cache_page`. Production uses Redis so all processes share it. I invalidate by deleting the key on writes, or by bumping the version, and never cache personal pages under a shared key.
Does async make Django faster? :: Only for views that spend their time waiting on other services, where `asyncio.gather` can overlap the waits and one process can hold many waiting requests. Database-heavy views gain little, since transactions still go through `sync_to_async`, and CPU-bound views gain nothing. A single synchronous middleware makes Django use a thread per request, so an ASGI move can even be slower. I'd measure before and after.
#take
- Signals are synchronous: same thread, same transaction, no bulk operations.
- Enqueue tasks in `transaction.on_commit`, or the worker may not see the row.
- Django's task backends are for development; production needs a worker.
- Task arguments are JSON: pass ids.
- Async helps views that wait on other services, not database-heavy ones.
#check
A task often fails with "Order matching query does not exist". Why? || The id is wrong || *It started before the transaction was committed || Celery is too slow || Signals are async :: Enqueue it in transaction.on_commit.
Order.objects.filter(…).update(status="paid") runs. Which signal is sent? || post_save for each || pre_save only || *None || m2m_changed :: update() is one SQL statement; I saw 0 post_save calls.
#cards
Run code after a successful commit :: `transaction.on_commit`
Django's default task backend :: `ImmediateBackend`, for development: runs the task at once
Async version of `get()` :: `aget()`

@@ dj-testing | Testing, admin and settings
#why
"How do you test a Django API?" and "how do you handle settings for different environments?" are the practical end of the interview. Seniors are expected to know why most tests should use `TestCase`, why `on_commit` code silently doesn't run in them, how to prove there's no N+1, and what `DEBUG = True` really costs in production.
#model
Django's test runner creates a separate test database once per run. `TestCase` wraps each test in a transaction and rolls it back at the end, and `setUpTestData` creates shared data once per class, so every test starts from the same clean state almost for free. The catch is that nothing is ever committed, so `transaction.on_commit` callbacks never fire unless I wrap the code in `captureOnCommitCallbacks(execute=True)`. `TransactionTestCase` really commits and then empties every table after each test, which I only use for code that needs real commits or locks, because it's much slower: about 40 times in my test. And on list endpoints I add `assertNumQueries` with several rows, so an N+1 fails the build.

**If they ask for an analogy:** each `TestCase` test writes on tracing paper laid over the same printed page, and the tracing paper is thrown away afterwards.

#body
### A test class for an API

```
from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

class OrderApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.user = get_user_model().objects.create_user("asha", "asha@example.com", "pw")
        cls.customer = Customer.objects.create(email="asha@example.com")
        Order.objects.bulk_create([Order(customer=cls.customer, total=10 + i) for i in range(3)])

    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def test_list_runs_one_query(self):
        with self.assertNumQueries(1):
            res = self.client.get("/orders/")
        self.assertEqual(res.json()[0]["customer_email"], "asha@example.com")

    def test_refuses_zero(self):
        res = self.client.post("/orders/", {"total": "0"})
        self.assertEqual(res.status_code, 400)
```

Create **more than one row** before `assertNumQueries`: with one row, an N+1 costs only one extra query, and an expected count of 2 looks reasonable.

### TestCase vs TransactionTestCase, measured

I ran the same 30 small tests (create a customer and an order) with each base class on PostgreSQL:

| Class | 30 tests took | Why |
|---|---|---|
| `TestCase` | **0.07 s** | Rollback after each test |
| `TransactionTestCase` | **3.1 s** | Real commits, then every table is emptied |
| `SimpleTestCase` | (no database allowed) | For code that needs none |

About 40 times slower, so use `TransactionTestCase` only for code that needs real commits: row locks, `select_for_update` across connections, or code that opens its own connection.

### Why on_commit callbacks don't run in TestCase

```
def place(customer):
    order = Order.objects.create(customer=customer, total=10)
    transaction.on_commit(lambda: send_receipt.enqueue(order.pk))
    return order
```

Called in a `TestCase`, the callback **never ran**, and the test passed without sending anything. Wrapping it fixes that:

```
with self.captureOnCommitCallbacks(execute=True) as callbacks:
    place(self.customer)
self.assertEqual(len(callbacks), 1)
```

### What assertNumQueries shows when it fails

With three orders and a loop over `o.customer.email`, the test failed with `AssertionError: 4 != 1 : 4 queries executed, 1 expected`, followed by every captured SQL statement: one `SELECT` from `shop_order`, then the same `SELECT` from `shop_customer` three times. The repeated query is the N+1, in plain sight.

### Admin

The admin is a tool for **your team**, not for customers. Three settings matter on real data: `list_display`, `search_fields`, and `list_select_related` against N+1 in the list. For foreign keys to big tables use `autocomplete_fields` or `raw_id_fields`, otherwise each change page loads every customer into a drop-down.

### Settings

One `settings.py` that reads differences from **environment variables** (database URL, secret key, allowed hosts, debug flag), or a base file plus a small file per environment. Secrets never go into the repository. Run `check --deploy` in CI with production settings.

`DEBUG = True` in production does two kinds of damage. Error pages show code, settings and local variables. And Django records every SQL query in `connection.queries`: after 12,000 queries in one process it held the last **9,000**, with a warning that the logging limit was exceeded, so memory grows with traffic until that cap.

### Static and media files

**Static** files are part of your code: `collectstatic` gathers them for a CDN or WhiteNoise. **Media** files are uploads from users: store them in object storage, serve them from another domain, and check type and size, because an uploaded HTML file served from your domain can run scripts with your cookies.
#pit
Tests that depend on each other :: The order isn't guaranteed. Each test starts from `setUpTestData` and creates what it needs.
`assertNumQueries` with one row :: An N+1 then runs just 2 queries, easy to accept as correct. Create several rows.
Testing code that uses `on_commit` in a plain `TestCase` :: The callback never runs and the test passes anyway. Use `captureOnCommitCallbacks(execute=True)`.
`TransactionTestCase` by default :: My 30 tests took 3.1 s instead of 0.07 s. Use it only for real commits or locks.
Large JSON fixtures :: They break with every model change. Use factories (factory_boy) or `setUpTestData`.
`DEBUG = True` in production :: Error pages show code and settings, and Django keeps up to 9,000 queries in memory per connection.
#iq
`TestCase` vs `TransactionTestCase`? :: `TestCase` wraps each test in a transaction (and `setUpTestData` in an outer one) and rolls back, so tests are isolated and fast: 30 tests took 0.07 s in my run. `TransactionTestCase` commits for real and empties all tables after each test, needed for locking, multiple connections or code that relies on commits; the same 30 tests took 3.1 s. `on_commit` callbacks don't fire in `TestCase` unless captured.
How do you test that there's no N+1? :: Create several related rows, then wrap the request or function in `assertNumQueries(n)` with the number of queries you expect. When it fails, Django prints every captured SQL statement, so a repeated `SELECT` on the related table shows the N+1 directly. In pytest, `django_assert_num_queries` does the same. I keep these tests on every list endpoint, so a new field without `select_related` breaks the build.
How do you handle settings per environment? :: The same code in every environment, with differences and secrets coming from environment variables or a secret manager: database URL, secret key, allowed hosts, debug flag, cache and storage settings. I validate them at startup so a missing value fails the deploy, keep a local `.env` out of git, and run `manage.py check --deploy` in CI with production settings so security settings can't silently regress.
Static vs media files? :: Static files ship with the code (CSS, JS, images): `collectstatic` copies them to one place at deploy time, and a CDN or WhiteNoise serves them with long cache headers. Media files are uploaded by users at run time, so they need durable storage such as S3, validation of type and size, and serving from a separate domain, because an uploaded HTML or SVG file on your own domain could run scripts with your users' cookies.
How do you deploy Django? :: A container image with Gunicorn (WSGI) or Uvicorn (ASGI) workers behind a proxy or load balancer, settings from the environment with `DEBUG = False`, migrations as a separate release step written to work with both old and new code, static files on a CDN, media in object storage, and `check --deploy` plus tests in the pipeline. Health checks, logging and error tracking are wired in before the first real traffic.
#take
- `TestCase` rolls back each test: about 40 times faster than `TransactionTestCase`.
- `on_commit` doesn't run in `TestCase` without `captureOnCommitCallbacks`.
- `assertNumQueries` with several rows catches N+1.
- The admin is for your team; `autocomplete_fields` for big foreign keys.
- Settings from the environment; `DEBUG = False` in production.
#check
In a TestCase, the on_commit callback never runs. Why? || on_commit is broken || *The test's transaction is never committed || Callbacks need Celery || assertNumQueries blocks it :: Use captureOnCommitCallbacks(execute=True).
#cards
Test data once for the whole class :: `setUpTestData`
Log in a DRF test client directly :: `force_authenticate`
Run `on_commit` callbacks in a `TestCase` :: `captureOnCommitCallbacks(execute=True)`
