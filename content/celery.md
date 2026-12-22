@@ cl-basics | Celery basics: broker, workers and tasks
#why
Sending emails, building reports and resizing images shouldn't make a user wait. Backend interviews ask how you move that work out of the request, how Celery is put together, and when a simpler tool is enough.
#model
Celery is a **restaurant order rail**. The waiter (your web app) pins an order slip to the rail (the broker) and goes back to the guests. Cooks (workers) take slips from the rail in the kitchen. The waiter never waits at the stove.
#body
### The parts

| Part | What it does | Usual choice |
|---|---|---|
| **Producer** | Your app. Sends a message: task name and arguments. | Django, FastAPI, Flask |
| **Broker** | Holds the messages until a worker takes them | Redis or RabbitMQ |
| **Worker** | A process that runs tasks | `celery -A shop worker` |
| **Result backend** | Stores return values and states, if you need them | Redis, a database, or none |
| **Beat** | Sends scheduled tasks | `celery -A shop beat` |

### A first task

```
# shop/celery_app.py
from celery import Celery

app = Celery("shop", broker="redis://localhost:6379/0")
app.conf.task_ignore_result = True          # most tasks don't need a result

@app.task
def send_welcome_email(user_id: int) -> None:
    user = load_user(user_id)
    mailer.send(user.email, "Welcome!")
```

```
# in a view
send_welcome_email.delay(user.id)
send_welcome_email.apply_async(args=[user.id], countdown=60, queue="email")
```

`delay(...)` is the short form. `apply_async` adds options: `countdown` or `eta` to wait, `queue`, `priority` and `expires`.

### Pass ids, not objects

The message is serialised, usually as JSON. Sending a whole user object fails or sends old data, because the row may change before the task runs. Send the id and load fresh data inside the task.

### With Django and FastAPI

- **Django**: a `celery.py` next to `settings.py` that calls `app.config_from_object("django.conf:settings", namespace="CELERY")` and `app.autodiscover_tasks()`. Tasks live in each app's `tasks.py`.
- **FastAPI**: a separate Celery app module that both the API and the worker import. The worker doesn't need FastAPI running.

### Redis or RabbitMQ?

| | Redis | RabbitMQ |
|---|---|---|
| Setup | Simple, often already there | A separate system to run |
| Delivery | Good. Unacknowledged tasks come back after the visibility timeout | Built for messaging, acknowledgements per message |
| Routing | Basic | Exchanges, rich routing, quorum queues |
| Common in | Small and medium apps | Large systems, many queues |

Both are fine for most teams. The choice usually follows what the team already runs.

### Do you need Celery at all?

| Need | Lighter option |
|---|---|
| A tiny job after the response, losing it is fine | FastAPI `BackgroundTasks` |
| Simple jobs, Redis only | RQ, Dramatiq, arq or Taskiq for async code |
| Long workflows that must survive days | Temporal, or a cloud workflow service |
| Cloud-native | SQS with a worker, or Cloud Tasks |

`BackgroundTasks` runs in the same process as the web server, so a restart loses the job. Celery keeps jobs in the broker, so they survive.

### States of a task

`PENDING` → `STARTED` (only if `task_track_started` is on) → `SUCCESS` or `FAILURE`, with `RETRY` in between. `PENDING` also means "unknown id", which surprises people.
#pit
Passing model objects as arguments :: They can't be serialised or are stale by the time the task runs. Pass ids.
Calling `task.delay(...).get()` in a view :: The request waits for the worker, which defeats the point and can deadlock under load.
Storing every result :: The result backend fills up. Turn results off unless someone reads them.
Putting long work in `BackgroundTasks` :: A deploy or crash loses it with no retry.
#iq
What problem does Celery solve? :: It moves slow or unreliable work out of the request. The app sends a message to a broker, and separate worker processes run the task, with retries and scheduling.
What are the main parts of Celery? :: Producers that send tasks, a broker such as Redis or RabbitMQ that holds messages, workers that run them, an optional result backend, and Beat for scheduled tasks.
`delay` vs `apply_async`? :: `delay(*args)` is a shortcut. `apply_async` takes the same arguments plus options such as `countdown`, `eta`, `queue`, `priority` and `expires`.
Why pass ids instead of objects to a task? :: Arguments are serialised and may wait in the queue. An id lets the task load current data, while an object could be stale or impossible to serialise.
Would you use Redis or RabbitMQ as the Celery broker? :: Redis is simple and often already running. RabbitMQ is a full message broker with per-message acknowledgements and rich routing. Both work, the team's existing setup usually decides.
When would you use Celery instead of FastAPI's `BackgroundTasks`? :: `BackgroundTasks` runs in the web process after the response and is lost on a restart. Celery stores tasks in a broker and runs them in separate workers with retries.
Why does a task show `PENDING` forever? :: `PENDING` also means unknown. The id may be wrong, results may be turned off, or no worker is listening on that queue.
#take
- App sends, broker holds, worker runs.
- Pass ids, load fresh data.
- Don't wait for results in a request.
- Results off unless needed.
- Small jobs may not need Celery.
#check
A task gets a Django model instance as its argument. The likely problem? || It runs twice || *It fails to serialise or uses stale data || It's too fast || Beat ignores it :: Send the id and load the row inside the task.
FastAPI BackgroundTasks lose a job when… || The user logs out || *The server process restarts || Redis is full || The job succeeds :: They run in the web process, not in a broker.
#cards
Start a worker :: `celery -A shop worker`
Run a task in 60 seconds :: `apply_async(countdown=60)`
Celery's scheduler :: Celery Beat

@@ cl-reliable | Reliable tasks: retries, idempotency and acknowledgements
#why
The questions that separate mid-level from senior are about failure: what happens when a worker dies halfway, when a task runs twice, or when it's sent before the database commit. "At-least-once delivery" and "idempotent" should be part of your answer.
#model
A task is a **parcel with a signature on delivery**. If the courier crashes before the signature, the depot sends the parcel again. So the customer may get it twice, and the shop must make sure two deliveries don't mean two charges.
#body
### Retries

```
@app.task(
    bind=True,
    autoretry_for=(ConnectionError, TimeoutError),
    retry_backoff=True,          # 1 s, 2 s, 4 s, ...
    retry_backoff_max=600,
    retry_jitter=True,           # spread retries so they don't all hit at once
    max_retries=5,
)
def charge_order(self, order_id: int) -> None:
    ...
```

Or by hand: `raise self.retry(exc=exc, countdown=30)`. Retry only errors that can heal, such as timeouts. A validation error will fail again, so retrying it wastes time.

### When is a message acknowledged?

| Setting | The broker forgets the message… | If the worker dies mid-task |
|---|---|---|
| Default (`acks_late=False`) | when the worker **takes** it | The task is lost |
| `acks_late=True` | when the task **finishes** | It's delivered again |

With `acks_late=True`, also set `task_reject_on_worker_lost=True`, so a killed worker returns the message. The cost: a task can run **more than once**. That's called at-least-once delivery.

### Idempotent tasks

Running a task twice must give the same result as running it once.

```
@app.task(bind=True, acks_late=True)
def send_invoice(self, order_id: int) -> None:
    with db.transaction():
        order = Order.select_for_update(order_id)
        if order.invoice_sent_at:
            return
        mailer.send_invoice(order)
        order.invoice_sent_at = now()
```

Other ways: a unique key in the database, an idempotency key sent to the payment provider, or `INSERT ... ON CONFLICT DO NOTHING`.

### Sent before the commit

```
with transaction.atomic():
    order = Order.objects.create(...)
    send_invoice.delay(order.id)        # the worker may run before the commit
```

The worker looks for the order and doesn't find it. In Django use `transaction.on_commit(lambda: send_invoice.delay(order.id))`, or `send_invoice.delay_on_commit(order.id)` in Celery 5.4 and later. If the message must never be lost, use the **outbox pattern**: write the message into a table in the same transaction, and a separate process sends it.

### Time limits

```
@app.task(soft_time_limit=50, time_limit=60)
def build_report(report_id): ...
```

The soft limit raises `SoftTimeLimitExceeded` inside the task, so it can clean up. The hard limit kills the process.

### The Redis visibility timeout

With Redis, an unacknowledged message is given to another worker after the **visibility timeout**, one hour by default. A task scheduled with `eta` further in the future than that, or a task that runs longer, can be delivered twice. Keep long delays in a database and let Beat pick them up, or raise the timeout.

### Prefetching

Each worker process reserves a few messages in advance (`worker_prefetch_multiplier`, default 4). With long tasks, one process can hold short tasks that others could run. For long tasks use `worker_prefetch_multiplier=1` together with `acks_late=True`.
#pit
Retrying every exception :: Bugs and bad data fail five times instead of once, and hide in the logs.
`acks_late` on a task that isn't idempotent :: A restart during a deploy charges a customer twice.
Calling `delay` inside a transaction :: The worker can't find the new row. Send after the commit.
No time limits :: One stuck call to another service blocks a worker forever.
#iq
How do you retry a failing Celery task? :: With `autoretry_for` and `retry_backoff`, or `self.retry(exc=..., countdown=...)`, only for errors that can heal, with a maximum number of retries and jitter.
What does `acks_late` change? :: The message is acknowledged after the task finishes instead of when it's received, so a crashed worker's task is delivered again. Tasks must then be idempotent.
What does at-least-once delivery mean for your code? :: A task can run more than once, so it must be idempotent, for example by checking a flag, using a unique key or an idempotency key with outside services.
A Celery task says "object does not exist" for a row that's definitely there. Why? :: It was queued inside a transaction and ran before the commit. Send it with `transaction.on_commit`, `delay_on_commit`, or an outbox table.
What is the outbox pattern? :: The app writes the message into an outbox table in the same transaction as the data. A separate process sends rows from that table to the broker, so a message is never lost or sent for data that was rolled back.
Soft vs hard time limit? :: The soft limit raises an exception inside the task, so it can clean up. The hard limit kills the worker process.
Why can a delayed task run twice with Redis as the broker? :: Redis gives an unacknowledged message to another worker after the visibility timeout. An `eta` or a run time longer than that timeout leads to a second delivery.
How do you configure workers for long tasks? :: `worker_prefetch_multiplier=1` and `acks_late=True`, so a process doesn't reserve tasks it can't start soon.
#take
- Retry only errors that can heal, with backoff and jitter.
- `acks_late` means at-least-once, so be idempotent.
- Send tasks after the commit.
- Always set time limits.
- Mind the Redis visibility timeout.
#check
Customers sometimes get two invoice emails after a deploy. Most likely… || Redis is too slow || *acks_late redelivered a task that isn't idempotent || Beat ran twice || The result backend is full :: Make the task check whether the invoice was already sent.
Which error is worth retrying? || ValueError from bad input || *A timeout from a payment service || KeyError in your code || A failed assertion :: Only errors that can heal on their own.
#cards
Acknowledge after the task finishes :: `acks_late=True`
Exception raised by the soft time limit :: `SoftTimeLimitExceeded`
Send a task only after the transaction commits :: `transaction.on_commit` / `delay_on_commit`

@@ cl-canvas | Workflows, queues and rate limits
#why
Real jobs come in steps: download, process, notify. Interviewers ask how you chain tasks, run many in parallel and collect the results, keep slow jobs from blocking urgent ones, and respect another service's rate limit.
#model
Celery's canvas is a **production line**. A chain is a conveyor belt from one station to the next. A group is several workers at the same table. A chord is the group plus one supervisor who checks everything at the end.
#body
### Signatures

A signature is a task call that hasn't been sent yet:

```
from celery import chain, group, chord

sig = resize.s(image_id=7)       # .s() makes a signature
sig.delay()                      # send it later
```

`.si()` makes an **immutable** signature that ignores the result of the previous step.

### chain: one after another

```
chain(download.s(url), parse.s(), store.s()).delay()
```

Each task gets the previous result as its first argument. If one fails, the rest don't run.

### group: in parallel

```
group(resize.s(i) for i in image_ids).delay()
```

### chord: in parallel, then one callback

```
chord(
    (count_sales.s(shop_id) for shop_id in shop_ids),
    build_report.s(),
).delay()
```

`build_report` gets the list of all results. Chords need a result backend. Large chords are heavy, so for thousands of items, batch them first.

### Never wait for a task inside a task

```
@app.task
def bad():
    return other.delay().get()     # blocks a worker while it waits for another worker
```

If every worker waits like this, nobody is left to run the inner tasks, and everything stops. Celery raises an error for it by default. Use a chain or chord instead.

### Queues and routing

```
app.conf.task_routes = {
    "shop.tasks.send_*": {"queue": "email"},
    "shop.tasks.build_report": {"queue": "reports"},
}
```

```
celery -A shop worker -Q email --concurrency 8
celery -A shop worker -Q reports --concurrency 2
```

A slow report then never holds up a password reset email. Separate queues also let you scale each kind of work on its own.

### Priorities

RabbitMQ supports real priorities per queue (`x-max-priority`). Redis only approximates them. Separate queues with their own workers are usually clearer than priorities.

### Rate limits

```
@app.task(rate_limit="10/m")
def call_partner_api(order_id): ...
```

The limit applies **per worker process**, not across all workers. For a real limit across the whole system, use a shared counter in Redis (a token bucket) or a single worker for that queue.

### Big inputs

Don't put a 50 MB file into a message. Store it in object storage such as S3 and pass the key. Brokers are made for many small messages.
#pit
Calling `.get()` inside a task :: Workers wait for each other until nothing moves.
One queue for everything :: A batch of 10,000 reports delays every login email behind it.
Relying on `rate_limit` across many workers :: Each process has its own limit, so 10 workers send ten times as much.
Large files in messages :: The broker's memory fills. Pass a storage key.
#iq
What is a Celery signature? :: A task call with its arguments that hasn't been sent yet. `.s()` creates one, and `.si()` creates one that ignores the previous result in a chain.
chain vs group vs chord? :: A chain runs tasks one after another, passing results on. A group runs tasks in parallel. A chord runs a group and then one callback with all the results.
Why shouldn't a task wait for another task's result? :: It blocks a worker while it waits. If all workers do that, no worker is free to run the inner tasks, and the system stops. Use chains or chords.
How do you stop slow tasks from delaying urgent ones? :: Route them to separate queues and run separate workers for each queue, so urgent queues always have free workers.
How does `rate_limit` work in Celery? :: It limits how often one worker process starts the task. Across many workers you need a shared limiter, for example a token bucket in Redis.
How do you pass a large file to a task? :: Upload it to object storage or the database and pass the key or id. Messages should stay small.
#take
- Signatures, then chain, group and chord.
- Never `.get()` inside a task.
- Separate queues for separate kinds of work.
- `rate_limit` counts per process.
- Small messages, big data in storage.
#check
Ten worker processes run a task with rate_limit="10/m". At most how many calls per minute? || 10 || 1 || *100 || unlimited :: The limit applies to each process.
You need to count sales for 50 shops in parallel and then build one report. Use… || chain || group || *chord || Beat :: A chord runs the group, then one callback with all results.
#cards
Signature that ignores the previous result :: `.si()`
Group plus a callback :: chord
Limit how often a task runs :: `rate_limit="10/m"`

@@ cl-beat | Scheduled jobs with Celery Beat
#why
Nightly reports, reminders and clean-ups are in almost every backend. The interview questions are about running exactly one scheduler, time zones, and making sure a job that runs late or twice does no harm.
#model
Beat is an **alarm clock** that drops an order slip on the rail at the right time. It doesn't cook anything. If you put two alarm clocks in the kitchen, every order arrives twice.
#body
### A schedule

```
from celery.schedules import crontab

app.conf.timezone = "Asia/Kolkata"
app.conf.beat_schedule = {
    "nightly-sales-report": {
        "task": "shop.tasks.build_sales_report",
        "schedule": crontab(hour=2, minute=30),
    },
    "expire-carts": {
        "task": "shop.tasks.expire_old_carts",
        "schedule": 300.0,                 # every 5 minutes
    },
}
```

```
celery -A shop beat
```

Beat only **sends** tasks. Workers run them as usual.

### Exactly one Beat

Two Beat processes send every scheduled task twice. That happens easily with several containers or pods that each start Beat. Run Beat as **one separate** process or deployment with one replica. If you need high availability, use a scheduler with a lock, such as RedBeat, which keeps the schedule in Redis.

### Schedules in the database

`django-celery-beat` stores schedules in the database, so admins can change them without a deploy:

```
celery -A shop beat --scheduler django_celery_beat.schedulers:DatabaseScheduler
```

### Time zones

`crontab(hour=2)` uses Celery's `timezone` setting, which is UTC unless you set it. In countries with daylight saving time, a job at 02:30 may run twice or not at all on the night the clocks change. Pick a time outside the change, or schedule in UTC.

### Jobs that overlap

A job every 5 minutes that sometimes takes 7 minutes runs twice at the same time. Protect it with a lock:

```
@app.task(bind=True)
def expire_old_carts(self):
    lock = redis.lock("lock:expire-carts", timeout=600, blocking=False)
    if not lock.acquire():
        return                      # the previous run is still busy
    try:
        do_the_work()
    finally:
        lock.release()
```

### Write jobs that catch up

Don't write "process yesterday's orders". Write "process every order not yet processed". Then a job that was skipped during an outage, or ran twice, still gives the right result.

### Cron, Beat or something else?

| Option | Good when |
|---|---|
| Linux cron | One server, a simple script |
| Celery Beat | You already run Celery and want retries and monitoring |
| Kubernetes CronJob | Each job is its own container, with `concurrencyPolicy: Forbid` |
| Cloud schedulers | Serverless setups |
#pit
Starting Beat inside every web container :: Every job runs as often as there are containers.
Forgetting the time zone setting :: The 2 a.m. report runs at 7:30 a.m. in India.
Jobs that process "yesterday" :: A missed or repeated run gives wrong numbers. Process what's still open.
No lock on frequent jobs :: Runs overlap and work on the same rows.
#iq
What does Celery Beat do? :: It's a scheduler that sends tasks to the broker at set times or intervals. Normal workers run them.
What happens if you run two Beat processes? :: Every scheduled task is sent twice. Run exactly one, or use a scheduler with a lock such as RedBeat.
How do you change schedules without a deploy? :: Store them in the database with `django-celery-beat` and its `DatabaseScheduler`, so they can be edited in the admin.
How do you stop a scheduled job from overlapping with its previous run? :: Take a lock in Redis or the database at the start and return if it's held. Give the lock a timeout so a crash doesn't keep it forever.
Why can daylight saving time break a schedule? :: On the night the clocks change, a local time may happen twice or not at all, so a job runs twice or is skipped. Schedule outside that hour or in UTC.
How do you make a nightly job safe to repeat? :: Make it process everything that's still open instead of a fixed date range, and mark what's done, so a skipped or repeated run still gives the right result.
#take
- Beat sends, workers run.
- Exactly one Beat.
- Set the time zone.
- Lock frequent jobs.
- Process what's open, not "yesterday".
#check
Three pods each run Beat. The nightly email goes out… || once || *three times || never || at random :: Each Beat sends the task.
A job runs every 5 minutes and sometimes takes 8. What do you add? || More workers || *A lock with a timeout || A longer schedule only || A result backend :: Otherwise two runs overlap.
#cards
Start the scheduler :: `celery -A shop beat`
Schedules stored in the Django database :: `django-celery-beat`
Kubernetes setting to stop overlapping CronJobs :: `concurrencyPolicy: Forbid`

@@ cl-prod | Running Celery in production: pools, monitoring and testing
#why
"Our Celery workers eat memory and tasks pile up. What do you check?" Production questions test whether you have run workers for real: concurrency, memory, graceful shutdown, monitoring, and how to test tasks.
#model
Workers are **delivery riders**. Prefork gives each rider their own scooter, which is heavy but robust. Threads or gevent put many parcels on one scooter, which is great for waiting at doors but bad for heavy lifting.
#body
### Pools

| Pool | How | Good for |
|---|---|---|
| `prefork` (default) | Several processes | CPU work, and isolating crashes |
| `threads` | Threads in one process | Waiting on I/O |
| `gevent` / `eventlet` | Thousands of green threads | Many slow HTTP calls |
| `solo` | One task at a time | Debugging, some Windows setups |

```
celery -A shop worker --pool prefork --concurrency 4
celery -A shop worker --pool gevent --concurrency 200 -Q webhooks
```

Because of the GIL, CPU-heavy tasks need processes. Tasks that mostly wait can use many threads or green threads.

### Memory

Libraries and caches can leak a little per task. Restart processes regularly:

```
celery -A shop worker --max-tasks-per-child 500 --max-memory-per-child 300000   # KB
```

### Graceful shutdown

On `SIGTERM` a worker stops taking new tasks and finishes the running ones. Give it enough time: in Kubernetes, set `terminationGracePeriodSeconds` longer than your longest task. Otherwise the task is killed, and only `acks_late` brings it back.

### Monitoring

- **Flower** is a web UI for workers, tasks and queues.
- Export metrics to Prometheus: queue length, task duration, failures and retries.
- The most useful alert is **queue length and the age of the oldest message**. A growing queue means workers can't keep up.
- Log the task id with every line, and pass a request id from the web app into the task headers so you can follow one action across both.

### Scaling

Scale on queue length, not CPU. A worker waiting for a slow API has low CPU and still can't keep up. KEDA in Kubernetes can scale workers on Redis or RabbitMQ queue length.

### Testing tasks

```
def test_send_invoice_marks_order(order, mocker):
    mail = mocker.patch("shop.tasks.mailer.send_invoice")
    send_invoice(order.id)                 # call the function directly
    order.refresh_from_db()
    assert order.invoice_sent_at is not None
    mail.assert_called_once()
```

- Test the task body by calling it as a normal function.
- Test that the view **sends** the task by patching `send_invoice.delay` and checking the arguments.
- `task_always_eager=True` runs tasks in the same process. It's simple but hides serialisation problems, retries and transaction timing. Celery's pytest plugin (`celery.contrib.pytest`) can start a real worker in a thread for integration tests.

### A checklist for "tasks are piling up"

1. Is any worker consuming that queue? (`celery -A shop inspect active_queues`)
2. Are workers busy or stuck? (`inspect active`, look for very long tasks)
3. Did a slow outside service make every task wait? Add timeouts.
4. Did a retry storm multiply the work? Check retry counts.
5. Is prefetching hiding tasks in busy processes?
6. Then add workers, and alert on queue age next time.
#pit
`prefork` with 200 processes for HTTP calls :: Memory runs out. Use `gevent` or threads for I/O-bound queues.
No `--max-tasks-per-child` :: Memory grows until the container is killed in the middle of tasks.
Scaling on CPU :: Workers waiting on I/O look idle while the queue grows.
Only `task_always_eager` in tests :: Problems with serialisation and commit timing appear first in production.
#iq
Which Celery pool would you choose, and why? :: `prefork` processes for CPU-heavy work and crash isolation, `threads` or `gevent` for tasks that mostly wait on the network, and `solo` for debugging.
How do you handle memory leaks in workers? :: Restart child processes with `--max-tasks-per-child` or `--max-memory-per-child`, watch memory, and find the leaking task.
How does a Celery worker shut down? :: On `SIGTERM` it stops taking new tasks and finishes running ones. The platform's grace period must be longer than the longest task.
How do you monitor Celery? :: Flower for a live view, plus metrics for queue length, oldest message age, durations, failures and retries, and alerts on queue age.
How do you test Celery tasks? :: Call the task function directly in unit tests, check that views send the right task by patching `delay`, and run a few integration tests with a real worker. Eager mode alone hides real problems.
Tasks are piling up in a queue. What do you check? :: Whether workers consume that queue, whether they're stuck on slow calls, retry storms, prefetching and long tasks, then add workers and alert on queue age.
How should Celery workers be scaled? :: On queue length or message age, for example with KEDA, because I/O-bound workers can be overloaded while their CPU is low.
#take
- Processes for CPU, green threads for waiting.
- Restart children to contain leaks.
- Grace period longer than the longest task.
- Alert on queue age.
- Test the function, the sending, and a little with a real worker.
#check
A queue of webhook tasks that mostly wait for HTTP responses. Best pool? || prefork with 200 processes || *gevent with high concurrency || solo || threads with concurrency 1 :: Green threads wait cheaply.
The most useful alert for Celery is… || CPU above 80% || *The age of the oldest message in the queue || Number of tasks defined || Disk space only :: It shows directly that workers can't keep up.
#cards
Web UI for Celery :: Flower
Restart a worker process after N tasks :: `--max-tasks-per-child`
Scale workers on queue length in Kubernetes :: KEDA
