@@ dj-request | How Django handles a request | viz=djreq
#why
"What happens between the request and the response in Django?" checks whether you know the parts and their order. It's also the base for every debugging question.
#model
Django is an **airport terminal**. Security and passport control (middleware) see everyone, on the way in and on the way out. The departure board (URLs) sends you to the right gate (view).
#body
### The journey

1. The server (Gunicorn or Uvicorn) calls Django through **WSGI** or **ASGI**.
2. **Middleware** runs from top to bottom: security, sessions, CSRF, authentication.
3. The **URL configuration** finds the view. The first match wins.
4. The **view** reads the request, uses **models** and returns a response.
5. A **template** or a serializer turns data into HTML or JSON.
6. Middleware runs again **from bottom to top**.

### MTV

| Django | Elsewhere | Job |
|---|---|---|
| Model | Model | Data and its rules |
| Template | View | What the user sees |
| View | Controller | What to do with the request |

### Project and app

A **project** is the whole site with its settings. An **app** is one part, such as `orders`, with its own models, views and tests. A good app can be described in one sentence.

```
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.urls import path

def order_detail(request, order_id):
    order = get_object_or_404(Order, pk=order_id, user=request.user)
    return JsonResponse({"id": order.pk, "total": order.total})

urlpatterns = [
    path("orders/<int:order_id>/", order_detail, name="order-detail"),
]
```

`reverse("order-detail", args=[5])` gives `/orders/5/`. Use names instead of writing URLs by hand.
#pit
Wide patterns before narrow ones :: The first match wins, so `<str:name>/` hides everything after it.
Authentication above sessions in `MIDDLEWARE` :: `request.user` needs the session, so the order matters.
Business rules in views :: They're hard to reuse in a command or a task. Put them in functions or on the model.
One app for everything :: Migrations and tests get slow and tangled.
#iq
Explain the request cycle in Django. :: Server, WSGI or ASGI, middleware, URL configuration, view, model and template or serializer, then the middleware again in reverse.
What is MTV? :: Model, template, view. Django's view is what others call the controller, and the template is what others call the view.
Project vs app? :: The project holds the settings and the root URLs. An app is a part with one purpose that a project includes in `INSTALLED_APPS`.
What does `get_object_or_404` do? :: It runs the query and raises `Http404` when nothing matches, so the client gets a 404 instead of a 500.
Why name your URLs? :: You can build links with `reverse` or `{% url %}`. If the path changes, you change it in one place.
#take
- Middleware in, URL, view, middleware out.
- The first matching URL wins.
- Views are Django's controllers.
- An app has one purpose.
#check
In which order does middleware see the response? || Top to bottom || *Bottom to top || Random || It doesn't :: It's an onion: the first one in is the last one out.
Which part of Django matches the "controller" in MVC? || Template || Model || *View || URL file :: The template is the MVC view.
#cards
Object or 404 in one line :: `get_object_or_404`
Build a URL from its name :: `reverse("name", args=[…])`
First match or best match in URLs? :: First match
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
Models are the centre of a Django app. Expect questions about relations, `on_delete`, `null` and `blank`, and how you change a big table without stopping the site.
#model
Models are the **plan of the house**, and migrations are the **list of building steps**. Everyone who follows the same list gets the same house.
#body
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
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created"]
        indexes = [models.Index(fields=["customer", "-created"])]
        constraints = [models.CheckConstraint(condition=Q(total__gte=0), name="total_not_negative")]
```

### on_delete

| Option | When the customer is deleted |
|---|---|
| `CASCADE` | Delete the orders too |
| `PROTECT` | Refuse |
| `SET_NULL` | Keep the orders, with no customer (needs `null=True`) |

These run in **Python**: Django loads the rows and sends signals. Django 6.1 added `DB_CASCADE` and `DB_SET_NULL`, which leave the work to the database. They're faster, but send no signals.

### null and blank

`null` is about the **database**, `blank` is about **validation**. For text use only `blank=True`. Otherwise there are two kinds of empty: `NULL` and `""`.

### Migrations

`makemigrations` compares your models with the last migration and writes a file. `migrate` runs it. Commit the files.

To add a required column to a big table that's in use:

1. Add it as nullable.
2. Deploy code that fills it for new rows.
3. Fill the old rows in batches.
4. Make it required.
#pit
`default=[]` on a JSONField :: All rows could share one list. Pass the function: `default=list`.
Floats for money :: 0.1 + 0.2 isn't 0.3. Use `DecimalField`.
Editing a migration that has run :: Other databases keep the old version. Write a new one.
Renaming a field without reading the question :: Django asks whether it's a rename. "No" means drop and create, and the data is gone.
#iq
`null=True` vs `blank=True`? :: `null` allows NULL in the database. `blank` allows an empty value in forms and validation. A text field usually needs only `blank`.
What does `on_delete` do? :: It decides what happens to a row when the row it points to is deleted: delete it, refuse, or set it to null.
`ForeignKey`, `OneToOneField`, `ManyToManyField`? :: Many orders to one customer, one profile to one user, and many students to many courses. Many-to-many uses a table in between, which you can define with `through` to add fields.
What are migrations? :: Files that describe changes to the database step by step. They live in version control, so every environment gets the same structure.
Abstract model, multi-table and proxy inheritance? :: Abstract copies fields into each child. Multi-table makes a table per class with a join. Proxy changes only Python behaviour, such as ordering, on the same table.
How do you change a large table without downtime? :: In small compatible steps: add a nullable column, write to it, fill old rows in batches, then add the constraint. Old and new code must both work in between.
#take
- `null` for the database, `blank` for forms.
- `on_delete` is a decision, not a formality.
- Constraints protect the data even outside Django.
- Never edit a migration that has run.
#check
Deleting a customer with orders must fail. Which on_delete? || CASCADE || SET_NULL || *PROTECT || DO_NOTHING :: It raises ProtectedError.
What's special about DB_CASCADE in Django 6.1? || It's slower || *The database deletes the rows, without Django signals || It needs no migration || It only works on SQLite :: CASCADE does the same work in Python.
#cards
Default for a JSON list :: `default=list`
Field for money :: `DecimalField`
Extra data on a many-to-many relation :: `through` model

@@ dj-orm | QuerySets: lazy queries, F, Q and N+1
#why
This is where Django interviews are decided. "How many queries does this code run?" separates people who have watched their SQL log from people who have only read the tutorial. Senior rounds go further: why two `Count`s give wrong numbers, how to stop two requests overwriting each other, and how you'd find the slow endpoint in production.
#model
A QuerySet is **a description of a SQL query, not its result**. Each `.filter()`, `.exclude()` or `.order_by()` returns a new QuerySet with one more clause. Nothing is sent to the database until you need the rows. After that, the QuerySet keeps the rows in its cache, so using the same object again is free, but building a new one is a new query.

Like a shopping list: you can add and cross out items as long as you like, and you only go to the shop when you need the food.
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
"Function or class-based views?" is asked for the reasoning. Forms follow, because they show how Django validates and protects input.
#model
A function view is a **recipe you read from top to bottom**. A class-based view is a **ready meal**: fast, if you want what's in it.
#body
### The same view twice

```
from django.contrib.auth.decorators import login_required
from django.contrib.auth.mixins import LoginRequiredMixin
from django.shortcuts import redirect, render
from django.views.generic import ListView

@login_required
def order_list(request):
    orders = Order.objects.filter(customer__email=request.user.email)
    return render(request, "orders/list.html", {"orders": orders})

class OrderList(LoginRequiredMixin, ListView):
    template_name = "orders/list.html"
    context_object_name = "orders"
    paginate_by = 20

    def get_queryset(self):
        return Order.objects.filter(customer__email=self.request.user.email)
```

| | Function | Class |
|---|---|---|
| Reading | Everything in one place | You must know the parent classes |
| Standard lists and forms | You write it | Done, with pagination |
| Sharing behaviour | Decorators | Mixins, always on the **left** |

### Forms

```
from django import forms

class OrderForm(forms.ModelForm):
    class Meta:
        model = Order
        fields = ["note", "total"]

    def clean_total(self):
        total = self.cleaned_data["total"]
        if total > 100_000:
            raise forms.ValidationError("Please contact sales")
        return total

def edit_order(request, pk):
    order = get_object_or_404(Order, pk=pk)
    form = OrderForm(request.POST or None, instance=order)
    if request.method == "POST" and form.is_valid():
        form.save()
        return redirect("order-detail", pk)
    return render(request, "orders/edit.html", {"form": form})
```

`is_valid()` runs the field checks, then `clean_total`, then `clean()` for rules across fields. After a successful POST you **redirect**, so a reload doesn't send the form again.

### Templates

Templates **escape** values, so `{{ name }}` is safe against XSS. `{% extends %}` and `{% block %}` share the layout.
#pit
`fields = "__all__"` :: A new internal field becomes editable by users without anyone noticing.
`|safe` on user input :: It turns the protection off. Clean the HTML first, or don't allow it.
`LoginRequiredMixin` on the right :: Python calls `ListView` first, and the check never happens.
Queries in templates :: `{{ order.customer.email }}` in a loop is an N+1 that nobody sees in the view.
#iq
Function-based or class-based views? :: Functions are explicit and easy to read. Generic classes save code for standard lists and forms. I use classes for CRUD and functions when the logic is special.
How does form validation work? :: `is_valid` runs each field's checks, then the `clean_<field>` methods, then `clean`. Correct values are in `cleaned_data` and errors in `form.errors`.
`Form` vs `ModelForm`? :: A `ModelForm` gets its fields from a model and can save it. A plain `Form` is for input that doesn't match a model, such as a search.
Why redirect after a POST? :: So that a reload repeats a GET and not the POST. It avoids duplicate orders.
What is a context processor? :: A function that adds values to every template, such as the current user.
#take
- Functions for special logic, classes for standard pages.
- Mixins on the left.
- List form fields by name.
- Redirect after POST.
#check
class Orders(ListView, LoginRequiredMixin) shows orders to anonymous users. Why? || ListView has no user || *The mixin must be on the left || login_required is missing in the URLs || Sessions are off :: The method order calls ListView.dispatch first.
Where do you check that the end date is after the start date? || clean_end only || In the template || *In clean() || In the URL :: It needs both fields.
#cards
Validated values of a form :: `form.cleaned_data`
Rule across several fields :: `clean()`
Prevent a double submit on reload :: Redirect after POST

@@ dj-auth | Users, permissions and security
#why
Two questions come up nearly every time: "how do you add fields to the user?" and "what does Django protect you from?"
#model
Django is a car with **airbags already built in**. Most accidents happen because someone switched one off.
#body
### The user model

Start every project with your own user model, even if it's empty. Changing it later is very hard, because many tables point to it.

```
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    phone = models.CharField(max_length=20, blank=True)
```

`AUTH_USER_MODEL = "accounts.User"`. In code, use `get_user_model()`, and in foreign keys `settings.AUTH_USER_MODEL`.

### Sign-in and permissions

- `authenticate()` checks the password. `login()` stores the user's id in the **session** and creates a new session key.
- Each model has four permissions: add, change, delete and view. Give them to **groups**, not to single users.
- `@permission_required("orders.change_order", raise_exception=True)` protects a view.
- These are for the **whole model**. "Only your own orders" is a filter in the query.
- `LoginRequiredMiddleware` makes every page need a login, and you open single views with `@login_not_required`.

### What's protected

| Attack | Protection | How it gets switched off |
|---|---|---|
| XSS | Templates escape | `|safe`, `mark_safe` |
| SQL injection | The ORM uses parameters | `raw()` with an f-string |
| CSRF | Token in every form | `@csrf_exempt` |
| Clickjacking | `X-Frame-Options` | |
| Stolen passwords | Slow salted hashes | |

Django 6 also has a built-in **Content Security Policy** middleware.

### Before you go live

`python manage.py check --deploy` lists what's missing: `DEBUG = False`, `ALLOWED_HOSTS`, a secret key from the environment, HTTPS redirect, secure cookies and HSTS.
#pit
`from django.contrib.auth.models import User` :: It breaks with your own user model. Use `get_user_model()`.
`User(password="abc")` :: The password is saved as plain text. Use `create_user` or `set_password`.
`@csrf_exempt` to make a form work :: Add `{% csrf_token %}` instead.
Hiding a button instead of checking the permission :: The URL still works for anyone who knows it.
#iq
`AbstractUser` vs `AbstractBaseUser`? :: `AbstractUser` keeps Django's user and lets you add fields. `AbstractBaseUser` has only the password part, for example to sign in by email with your own fields. Then you also write a manager.
How does Django's CSRF protection work? :: The form has a secret token that must match the one in the cookie. Another website can send a request but can't read the token.
How does Django store passwords? :: As a salted hash with many rounds, by default PBKDF2. Argon2 is available. Old hashes are upgraded at the next login.
How do you check permissions per object? :: Filter the query by the owner, or use a package such as django-guardian for detailed rules.
Is Django's ORM safe against SQL injection? :: Yes, because values are sent as parameters. `raw()`, `extra()` and `cursor.execute()` are safe only if you pass the values separately.
#take
- Own user model from day one.
- Permissions to groups.
- Owner checks belong in the query.
- `check --deploy` before going live.
#check
Which call stores a password correctly? || User.objects.create(password=p) || user.password = p || *User.objects.create_user(email, password=p) || user.save(password=p) :: create_user and set_password hash it.
A form answers 403 "CSRF verification failed". What's the right fix? || @csrf_exempt || DEBUG = True || *{% csrf_token %} in the form || A GET form :: Also check CSRF_TRUSTED_ORIGINS behind a proxy.
#cards
Get the active user model :: `get_user_model()`
Check settings for production :: `manage.py check --deploy`
Where the signed-in user's id is stored :: In the session

@@ dj-drf | REST framework: serializers and viewsets
#why
Most Django jobs are API jobs. Django REST framework (DRF) questions start with "what is a serializer?" and end with "why is this endpoint slow?"
#model
A serializer is a **translator at the border**. Outwards it turns objects into JSON. Inwards it checks the papers before anyone gets in.
#body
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
        return Order.objects.filter(customer__email=self.request.user.email).select_related("customer")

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
urlpatterns = router.urls
```

The router creates the list and detail URLs and `/orders/5/pay/`.

### From simple to ready-made

| Class | You write |
|---|---|
| `APIView` | `get`, `post` and so on |
| `ListCreateAPIView` and other generics | A queryset and a serializer |
| `ModelViewSet` | The same, for all five actions |

### Where each rule goes

- One field: `validate_total`.
- Several fields: `validate`.
- Data that comes from the server, such as the owner: `perform_create`.

`get_object()` uses `get_queryset()`. With the owner filter, another user's order is a **404**.
#pit
`fields = "__all__"` :: New internal columns appear in the API.
`SerializerMethodField` with a query inside :: One query per row. Use `annotate` or `prefetch_related`.
Taking the owner from the request body :: Anyone can create orders for someone else. Set it in `perform_create`.
Nested writes :: A `ModelSerializer` doesn't save nested objects. Write `create` yourself, in a transaction.
#iq
What is a serializer? :: It turns model objects into simple data for JSON, and checks incoming data before it becomes an object. It's like a form for APIs.
`Serializer` vs `ModelSerializer`? :: With `Serializer` you declare every field and write `create` and `update`. `ModelSerializer` takes them from the model.
`APIView` vs generic views vs `ViewSet`? :: From full control to the least code. I use a `ModelViewSet` for normal CRUD and an `APIView` for an endpoint that isn't about one resource.
How do you speed up a slow list endpoint? :: Count the queries first. Then `select_related` and `prefetch_related` in `get_queryset`, pagination, fewer fields, and a cache at the end.
How do you use different serializers for reading and writing? :: Return them from `get_serializer_class` depending on `self.action`.
What's the difference between `validate` and `perform_create`? :: `validate` checks the input. `perform_create` runs after that, saves, and adds values from the server.
#take
- Serializers translate and validate.
- Filter by owner in `get_queryset`.
- Set server values in `perform_create`.
- Watch queries in nested serializers.
#check
A list of 50 orders runs 51 queries. customer_email comes from the customer. Fix? || Pagination || *select_related("customer") in get_queryset || A bigger server || SerializerMethodField :: The customer is then loaded with a join.
A user requests another user's order. With the filter in get_queryset, the answer is… || 403 || 200 || *404 || 401 :: The order isn't in the queryset, so it doesn't exist for this user.
#cards
Extra endpoint on a viewset :: `@action`
Check one field in a serializer :: `validate_<field>`
Set the owner when creating :: `perform_create`

@@ dj-drfauth | REST framework: auth, permissions and pagination
#why
After serializers come the settings around them: who may call this, how many results, how often. Interviewers like to ask for a custom permission.
#model
A DRF endpoint has **three doors** in a row: Who are you? May you do this? Not too fast, please. Only then does the view start.
#body
### The three doors

| Step | Class | Fails with |
|---|---|---|
| Authentication | Session, token, JWT | 401 |
| Permission | `IsAuthenticated`, your own | 403 |
| Throttling | `UserRateThrottle` | 429 |

```
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework.authentication.SessionAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
}
```

With only `SessionAuthentication`, someone who isn't signed in gets a **403**. The 401 appears when the first authentication class sends a `WWW-Authenticate` header, as token login does.

Without any setting the default permission is **AllowAny**. Set `IsAuthenticated` for everything and open single views.

### Your own permission

```
from rest_framework.permissions import SAFE_METHODS, BasePermission

class IsOwnerOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        return request.method in SAFE_METHODS or request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        return request.method in SAFE_METHODS or obj.owner_id == request.user.id
```

`has_permission` runs for every request. `has_object_permission` runs only when the view calls `get_object()`, so **never for lists**. Lists are protected by the queryset.

### Which authentication?

- **Session**: the frontend is on the same site. It needs CSRF tokens.
- **Token**: one token per user in the database. Simple and easy to delete.
- **JWT** with a package such as Simple JWT: no lookup per request, but hard to take back.

### Pagination

| Type | Good | Bad |
|---|---|---|
| Page number | Jump to page 7 | Slow on far pages |
| Limit and offset | Flexible | The same |
| **Cursor** | Fast, and stable when rows are added | Only next and previous |
#pit
Relying on `has_object_permission` for lists :: It's never called there. Filter the queryset.
Writing `Order.objects.get(pk=pk)` in a view :: It skips `get_object()` and with it the object check.
Throttling with the local memory cache :: Each process counts alone. Use Redis.
No page size limit :: `?page_size=100000` takes your server down. Set `max_page_size`.
#iq
Authentication vs permission in DRF? :: Authentication finds out who the user is and sets `request.user`. Permission decides whether that user may do this action.
`has_permission` vs `has_object_permission`? :: The first checks the request before the view. The second checks one object, and only if `get_object` is called.
How do you use different permissions per action? :: Override `get_permissions` and decide by `self.action`, or pass `permission_classes` to `@action`.
Why cursor pagination? :: It continues after the last row with an index, so it stays fast and doesn't skip or repeat rows when new ones arrive.
Token or session authentication? :: Session cookies for a browser app on the same site, because the cookie can be `HttpOnly`. Tokens for mobile apps and other servers.
#take
- Authentication, permission, throttling, then the view.
- Deny by default.
- Object permissions don't cover lists.
- Cursor pagination for long lists.
#check
What's DRF's default permission without any settings? || IsAuthenticated || *AllowAny || IsAdminUser || DjangoModelPermissions :: Set DEFAULT_PERMISSION_CLASSES in every project.
A client gets 429. What happened? || Not signed in || No permission || *Too many requests || Wrong body :: Throttling refused it. The Retry-After header says when to try again.
#cards
Read-only methods in DRF :: `SAFE_METHODS`: GET, HEAD, OPTIONS
When object permissions are checked :: In `get_object()`
Pagination for an endless feed :: Cursor pagination

@@ dj-signals | Signals, caching, async and background tasks
#why
These topics show whether you've run Django under load. Signals in particular are a trap: the best answer is often "I'd call a function".
#model
A signal is a **doorbell that rings in another house**. Handy if you don't know who lives there. Confusing if you're the one who rang and wonder who opened.
#body
### Signals

```
from django.db import transaction
from django.db.models.signals import post_save
from django.dispatch import receiver

@receiver(post_save, sender=Order)
def order_saved(sender, instance, created, **kwargs):
    if created:
        transaction.on_commit(lambda: send_receipt.enqueue(instance.pk))
```

- Signals run **in the same request**, not in the background.
- They're useful to react to code that you don't own. For your own code, a function call is easier to follow.
- `on_commit` waits until the transaction is saved. Otherwise the worker may look for an order that doesn't exist yet.

### Background tasks

Django 6 has an official interface for tasks:

```
from django.tasks import task

@task
def send_receipt(order_id):
    order = Order.objects.get(pk=order_id)
    print("Receipt for", order.pk)
```

`send_receipt.enqueue(5)` puts it in a queue. Django itself ships only backends for development and tests, which run the task at once or just record it. For real work you add a backend with a worker. **Celery** is still common, with retries and schedules.

### Caching

```
from django.core.cache import cache
from django.views.decorators.cache import cache_page

def top_customers():
    return cache.get_or_set("top-customers", lambda: list(Customer.objects.order_by("pk")[:10]), timeout=300)
```

From small to large: one value, a part of a template, or a whole view with `@cache_page(60)`. Never cache a page with personal data under a shared key.

### Async

- `async def` views work, and they're useful when a view waits for **other services**.
- The ORM has async methods such as `aget`, `acreate` and `async for`. Transactions still need `sync_to_async`.
- One synchronous middleware makes Django use a thread for each request, and the gain is gone.
#pit
Slow work in a signal :: The user waits for it. Put it into a task.
`post_save` that saves the same object again :: It calls itself without end.
Passing a model object to a task :: It's old by the time it runs. Pass the id.
Expecting signals from `update()` and `bulk_create()` :: They aren't sent.
#iq
What are signals, and when do you use them? :: Functions that are called when something happens, such as after a save. I use them to react to third-party apps. In my own code I prefer an explicit call, because it's visible.
Are Django signals asynchronous? :: No. By default they run in the same thread and the same transaction as the code that sent them.
Why `transaction.on_commit`? :: A worker could start before the data is saved, or the transaction could be rolled back. `on_commit` runs the function only after a successful commit.
How would you cache in Django? :: Find the slow part first. Then cache a value with a clear key and time limit in Redis, and delete it when the data changes.
Does async make Django faster? :: Only when a view mostly waits for other services. Database-heavy views gain little, and calculations gain nothing.
#take
- Signals run in the request.
- Start tasks after the commit.
- Pass ids, not objects.
- Async is for waiting on other services.
#check
A task often fails with "Order matching query does not exist". Why? || The id is wrong || *It started before the transaction was committed || Celery is too slow || Signals are async :: Enqueue it in transaction.on_commit.
Order.objects.filter(…).update(status="paid") runs. Which signal is sent? || post_save for each || pre_save only || *None || m2m_changed :: update() is one SQL statement.
#cards
Run code after a successful commit :: `transaction.on_commit`
Get or calculate a cached value :: `cache.get_or_set`
Async version of `get()` :: `aget()`

@@ dj-testing | Testing, admin and settings
#why
"How do you test a Django API?" and "how do you handle settings for different environments?" are the practical end of the interview.
#model
Each test gets a **fresh sheet of paper**. Django writes on it inside a transaction and throws it away afterwards.
#body
### Tests

```
from django.test import TestCase
from rest_framework.test import APIClient

class OrderApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.user = get_user_model().objects.create_user("asha", "asha@example.com", "pw")
        cls.customer = Customer.objects.create(email="asha@example.com")
        cls.order = Order.objects.create(customer=cls.customer, total=100)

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

| Class | Use |
|---|---|
| `SimpleTestCase` | No database |
| `TestCase` | Each test in a transaction that's rolled back: fast |
| `TransactionTestCase` | Real commits, for locks: slow |

In a `TestCase` nothing is committed, so `on_commit` functions don't run. Use `captureOnCommitCallbacks(execute=True)`. Many teams use **pytest-django** with fixtures and factories.

### Admin

The admin is a tool for **your team**, not for customers. Three settings matter: `list_display`, `search_fields` and `list_select_related` against N+1. For big foreign keys use `autocomplete_fields`. Otherwise it loads every customer into a menu.

### Settings

One `settings.py` that reads the differences from **environment variables**, or a base file with one small file for each environment. Secrets never go into the repository.

### Static and media files

**Static** files are part of your code. `collectstatic` gathers them for the CDN or WhiteNoise. **Media** files are uploads from users and belong in object storage.
#pit
Tests that depend on each other :: The order isn't guaranteed. Each test creates what it needs.
Large JSON fixtures :: They break with every model change. Use factories.
`DEBUG = True` in production :: Error pages show code and settings, and Django keeps all queries in memory.
Serving uploads from the app's own domain :: An uploaded HTML file can run scripts there.
#iq
`TestCase` vs `TransactionTestCase`? :: `TestCase` wraps each test in a transaction and rolls it back, which is fast. `TransactionTestCase` commits for real and empties the tables, for code that needs real transactions.
How do you test that there's no N+1? :: With `assertNumQueries` and more than one row, so a query per row would show.
How do you handle settings per environment? :: The same code everywhere, with differences and secrets from environment variables.
Static vs media files? :: Static files belong to the code and are collected at deployment. Media files are uploaded by users and must be stored and checked separately.
How do you deploy Django? :: A container with Gunicorn or Uvicorn workers behind a proxy, migrations as their own step, static files on a CDN, and `check --deploy` in the pipeline.
#take
- `TestCase` rolls back after each test.
- `assertNumQueries` against N+1.
- The admin is for your team.
- Differences come from the environment.
#check
In a TestCase, the on_commit callback never runs. Why? || on_commit is broken || *The test's transaction is never committed || Callbacks need Celery || assertNumQueries blocks it :: Use captureOnCommitCallbacks(execute=True).
#cards
Test data once for the whole class :: `setUpTestData`
Log in a DRF test client directly :: `force_authenticate`
Gather static files for production :: `collectstatic`
