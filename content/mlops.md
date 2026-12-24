@@ ml-lifecycle | The ML lifecycle and MLOps maturity
#why
MLOps interviews open with "what is MLOps and why is it hard?". The answer that lands explains why a model is more than code, and shows that you know the steps from data to a model in production.
#model
Normal software is a **recipe**: same code, same result. An ML system is a recipe plus **ingredients that change every week**. The data shifts, so a model that was good in March can be wrong in June without a single line of code changing.
#body
### Why ML in production is hard

A model depends on three things that all change: **code**, **data** and the **model** itself (weights and settings). Most of the work in a real ML system isn't the training code: it's data collection, checks, features, serving, monitoring and the glue between them.

| Software | ML system |
|---|---|
| Behaviour comes from code | Behaviour comes from code and data |
| Tests check exact outputs | Quality is a metric on a dataset |
| Fails loudly with errors | Often fails silently with worse predictions |
| Version the code | Version code, data, features and models |

### The lifecycle

1. **Frame the problem**: what decision does the model support, and which business metric shows success?
2. **Data**: collect, label, check and version it.
3. **Features**: turn raw data into model inputs.
4. **Train and experiment**: try models, track every run.
5. **Evaluate**: offline metrics on a held-out set, plus checks for fairness and edge cases.
6. **Register and deploy**: store the approved model with its metadata, then serve it.
7. **Monitor**: data quality, drift, latency and real outcomes.
8. **Retrain**: on a schedule or when monitoring says so, and go round again.

### Maturity levels

| Level | What it looks like |
|---|---|
| **0: Manual** | Notebooks, a model file handed to engineers, deployed by hand, rarely updated |
| **1: Pipeline automation** | Training is a pipeline that can rerun on new data. Continuous training |
| **2: CI/CD for pipelines** | Pipeline code is tested and deployed automatically. Many models, fast changes |

Most teams don't need level 2 for every model. Say what level fits the problem.

### Roles

Data engineers own pipelines, data scientists own modelling, ML engineers own training and serving in production, and platform teams build the shared tools. MLOps is the set of practices that lets these people hand work to each other without losing anything.

### Typical tools

| Need | Examples |
|---|---|
| Pipelines | Airflow, Kubeflow Pipelines, Prefect, Dagster |
| Tracking and registry | MLflow, Weights and Biases |
| Data versioning | DVC, lakeFS, Delta Lake |
| Features | Feast, Tecton, platform feature stores |
| Serving | KServe, BentoML, Seldon, managed endpoints |
| Monitoring | Evidently, WhyLabs, Arize, Prometheus |
| Managed platforms | SageMaker, Vertex AI, Azure ML, Databricks |
#pit
Treating the model file as the product :: The product is the whole pipeline. Without it you can't rebuild or retrain the model.
Measuring only accuracy :: Pick the business metric first, then a model metric that follows it.
Aiming for full automation on day one :: Automate the steps that hurt most, usually data checks and retraining, and grow from there.
Assuming no errors means it works :: Models fail silently. Monitor predictions and outcomes.
#iq
What is MLOps? :: Practices and tools for taking machine learning models to production and keeping them working: versioning data and models, automated pipelines, deployment, monitoring and retraining.
Why is deploying an ML model harder than deploying normal software? :: Its behaviour depends on data as well as code, quality is a statistical metric rather than a pass or fail test, and it can get worse silently when the data changes.
What are the stages of the ML lifecycle? :: Problem framing, data collection and checks, feature engineering, training and experiments, evaluation, registration and deployment, monitoring, and retraining.
What are the MLOps maturity levels? :: Level 0 is manual notebooks and hand deployment. Level 1 automates the training pipeline for continuous training. Level 2 adds CI/CD for the pipelines themselves.
What does a model's behaviour depend on? :: Code, data and the model artefact with its settings. All three need versions to reproduce or roll back a model.
Which tools would you use to build an MLOps platform? :: An orchestrator such as Airflow or Kubeflow, MLflow for tracking and the registry, DVC or a lakehouse for data versions, a feature store, a serving layer such as KServe, and drift monitoring.
#take
- Code, data and model all change.
- Data, features, train, evaluate, deploy, monitor, retrain.
- Match the maturity level to the need.
- Models fail silently, so monitor them.
#check
Which is the biggest difference between an ML system and normal software? || ML uses Python || *Its behaviour also depends on data, which changes over time || It can't be tested || It doesn't need servers :: That's why versioning data and monitoring matter.
At maturity level 1, what is automated? || Nothing || *The training pipeline, so models can be retrained on new data || Only the notebooks || Only the dashboards :: Level 1 is continuous training.
#cards
Popular open-source tool for experiment tracking and a model registry :: MLflow
Level where pipelines themselves have CI/CD :: MLOps level 2
Retraining a model automatically on new data :: Continuous training

@@ ml-data | Data, features and feature stores
#why
Most ML failures are data failures. Interviewers ask about training-serving skew, data leakage, versioning and feature stores because those are what break real systems.
#model
A feature store is a **shared kitchen**. Ingredients are prepared once with one recipe, and both the training kitchen and the serving counter take from the same shelf. Nobody makes their own version of "average order value" that's slightly different.
#body
### Data quality checks

Check data **before** it trains a model, like tests before a merge:

- Schema: columns, types, allowed values.
- Completeness: share of missing values.
- Ranges and distributions: ages between 0 and 120, prices above 0.
- Freshness: did today's data arrive?
- Volume: sudden drops or spikes in row count.

Tools such as Great Expectations, Pandera or dbt tests can stop a pipeline when a check fails.

### Versioning data

To reproduce a model you need the exact data it was trained on. Options: **DVC** (data files tracked next to Git), **lakeFS** (Git-like branches for a data lake), or table formats with **time travel** such as Delta Lake or Apache Iceberg. Save the data version with every training run.

### Data leakage

**Leakage** means the model sees information during training that it won't have at prediction time. Scores look great offline and collapse in production.

| Kind | Example |
|---|---|
| Target leakage | Predicting loan default with a feature "number of collection calls", which only exists after a default |
| Time leakage | Random train and test split on time series, so the model trains on the future |
| Train-test contamination | Scaling or filling missing values using statistics from the whole dataset, test set included |

Fixes: split by time for anything time-based, fit preprocessing on the training set only, and ask of every feature "would I know this at the moment of prediction?".

### Training-serving skew

The model gets different inputs in production than in training. Causes:

- Features computed in Python for training and rewritten in Java for serving, with small differences.
- Different time windows, or a missing value filled differently.
- Data in production that has changed since training.

Fixes: one definition of each feature used by both paths, logging the features actually used at serving time, and comparing them with training data.

### Feature stores

A **feature store** keeps feature definitions and serves them in two ways:

| Offline store | Online store |
|---|---|
| History in a warehouse or lake | Latest values in a fast key-value store |
| Used to build training sets | Used at prediction time, in milliseconds |
| Batch reads | Single lookups by entity id |

Its key job is **point-in-time correct** joins: when building a training row for 3 March, use feature values as they were on 3 March, not today's values. That prevents time leakage.

A feature store is worth it when many models share features or real-time features are needed. For one batch model, a well-tested SQL table can be enough.

### Labels

Labels are often the bottleneck. Know the options: human labelling with clear guidelines and agreement checks, labels from user behaviour (clicks, returns), and weak labelling with rules or a model, checked by sampling.
#pit
Random splits on time-based data :: The model learns from the future. Split by time.
Fitting the scaler on all data :: Test-set statistics leak into training. Fit on the training set only.
Two code paths for the same feature :: Small differences cause training-serving skew. Define it once.
Not saving the data version :: You can't reproduce or explain the model later.
#iq
What is training-serving skew? :: A difference between the data a model was trained on and what it receives in production, often from features computed by different code or at different times. It lowers accuracy without any error.
What is data leakage in machine learning? :: When training uses information that won't be available at prediction time, such as future data or a feature caused by the target. It makes offline scores look better than real performance.
What is a feature store? :: A system that defines features once and serves them from an offline store for training sets and an online store for low-latency predictions, keeping both consistent.
What does point-in-time correctness mean for features? :: When building a training example for a past moment, only feature values known at that moment are used, which prevents leaking future information.
How do you version data for machine learning? :: With tools such as DVC or lakeFS, or table formats with time travel like Delta Lake or Iceberg, and by saving the data version with every training run.
Which data checks would you run before training a model? :: Schema and types, missing values, value ranges and distributions, freshness, row counts and duplicates, failing the pipeline when a check breaks.
#take
- Check data like code.
- Would I know this feature at prediction time?
- One feature definition for training and serving.
- Point-in-time joins prevent time leakage.
#check
A model scores 98% offline and 70% in production. Which cause should you check first? || The server is too slow || *Data leakage or training-serving skew || The model is too small || Too few epochs :: A big gap between offline and live results points at the data.
Why does a feature store have an online store? || To store history cheaply || *To serve the latest feature values quickly at prediction time || To train models || To label data :: Training uses the offline store.
#cards
Model sees information at training time it won't have when predicting :: Data leakage
Using feature values as they were at that past moment :: Point-in-time correctness
Git-like versioning for data files :: DVC

@@ ml-track | Experiment tracking and the model registry
#why
"Which data and settings produced the model in production?" If nobody can answer that, nobody can fix or roll back the model. Tracking and the registry are how teams answer it.
#model
Experiment tracking is a **lab notebook** that writes itself. The model registry is the **release shelf**: only models that passed their checks go there, each with a label saying where it's used.
#body
### What to track for every run

| Item | Example |
|---|---|
| Code version | Git commit |
| Data version | Dataset hash or table snapshot |
| Parameters | Learning rate, tree depth, features used |
| Metrics | AUC, F1, RMSE, per segment |
| Artefacts | Model file, plots, confusion matrix |
| Environment | Library versions, Docker image, hardware |

```python
import mlflow

with mlflow.start_run():
    mlflow.log_params({"max_depth": 6, "lr": 0.1})
    model = train(X_train, y_train)
    mlflow.log_metric("val_auc", evaluate(model, X_val, y_val))
    mlflow.sklearn.log_model(model, "model", registered_model_name="churn")
```

Tracking lets you compare runs in a table, see what changed and rebuild any model later.

### Reproducibility

Fix random seeds, pin library versions (lock files, Docker images), record the data version and keep training code in Git. Some randomness remains on GPUs, so aim for results that are reproducible within a small margin.

### Hyperparameter tuning

Grid search is simple but slow. Random search usually finds good values faster. **Bayesian optimisation** (for example Optuna) picks the next trial based on earlier results. Stop bad trials early. Always tune on a validation set and report on a test set you never tuned on.

### The model registry

A registry stores model **versions** with metadata and their stage:

1. A training run registers a new version with its metrics and lineage.
2. Automated checks run: better than the current model on the test set, no worse on important segments, latency within budget, fairness checks.
3. A person or a rule **approves** it.
4. It's promoted, for example labelled `staging`, then `production`. Serving loads "the production version", not a file path.
5. **Rollback** means pointing the label back at the previous version.

### Model cards and lineage

Document each model: purpose, training data, metrics by segment, known limits and owner. **Lineage** links a prediction back to the model version, the data and the code. Regulated domains such as lending and health often require this.
#pit
Tracking only the best run :: You lose what didn't work and why. Log every run.
Reporting the score you tuned on :: It's too optimistic. Keep a separate test set.
Serving a model from a file path on a laptop :: No history, no approval, no rollback. Serve from the registry.
Comparing runs with different data :: The difference may come from the data, not the model. Record and fix the data version.
#iq
What is experiment tracking in machine learning? :: Recording the code version, data version, parameters, metrics and artefacts of every training run so runs can be compared and any model rebuilt.
What is a model registry? :: A central store of model versions with metadata, lineage and stages such as staging and production, used for approval, deployment and rollback.
How do you make an ML training run reproducible? :: Pin code, library and data versions, fix random seeds, run in a fixed environment such as a Docker image, and log everything with a tracking tool.
How would you decide whether a new model can replace the current one? :: Compare both on the same held-out test set, check important segments and edge cases, check latency and cost, then run it in shadow or as a canary before full rollout.
What is Bayesian hyperparameter optimisation? :: A search that uses the results of earlier trials to choose the next settings to try, finding good values with fewer runs than grid or random search.
What is a model card? :: A short document for a model that records its purpose, training data, metrics by segment, limits and owner, so others can use it safely.
#take
- Log code, data, parameters, metrics and artefacts.
- Tune on validation, report on test.
- Serve from the registry, roll back with a label.
- Document with model cards and lineage.
#check
A model in production behaves oddly. What lets you find the exact data it was trained on? || The serving logs || *The tracked run linked from the registry version || The Git history alone || The monitoring dashboard :: Lineage connects the version to its run, code and data.
How do you roll back a bad model with a registry? || Retrain from scratch || *Point the production label back to the previous version || Delete the registry || Edit the model file by hand :: Serving follows the label.
#cards
Library that picks the next hyperparameters using earlier trials :: Optuna (Bayesian optimisation)
Link from a prediction back to model, data and code :: Lineage
Document describing a model's purpose, data and limits :: Model card

@@ ml-cicd | CI/CD and pipelines for ML
#why
"How would you automate retraining?" and "what do you test in an ML pipeline?" are standard MLOps questions. The trick is knowing that ML adds a third loop to CI and CD: continuous training.
#model
Software CI/CD is a **conveyor belt** for code. ML adds a second belt for **data**: new data arrives, the pipeline retrains, checks the model and only then sends it to the first belt for release.
#body
### CI, CD and CT

| Loop | Triggered by | Does |
|---|---|---|
| **CI** | A code change | Lint, unit tests, data and feature tests, a small training run |
| **CD** | A passed build or an approved model | Deploys the pipeline or the model service |
| **CT** (continuous training) | A schedule, new data or a drift alert | Retrains, evaluates, registers a candidate |

### A training pipeline

Each step is a separate, rerunnable task, usually a container:

1. Pull data for a time window.
2. Validate the data.
3. Build features.
4. Train.
5. Evaluate against the current production model.
6. Register the model if it passes the gates.

Orchestrators such as Airflow, Kubeflow Pipelines, Dagster, Prefect or managed pipelines run these steps, retry failures and cache steps whose inputs haven't changed.

### What to test

| Test | Example |
|---|---|
| Unit tests | A feature function handles nulls and odd values |
| Data tests | Schema and ranges of new data |
| Training smoke test | Trains on a small sample in CI, loss goes down |
| Model quality gate | AUC at least as good as production, per segment |
| Behaviour tests | Invariance (changing a name doesn't change a credit score), direction (higher income doesn't lower approval) |
| Serving tests | The API returns a prediction in the expected format and time |
| Fairness checks | Error rates across groups stay within limits |

### Packaging

Package the model with its preprocessing in one artefact or container, so serving can't apply different steps. Pin versions. Save a signature: the expected input fields and types.

### Promotion with gates

Automated gates decide whether a model **can** go out: metrics, latency, size, fairness. For high-risk models a person approves. Then a staged rollout (shadow, canary) decides whether it **stays**.

### GitOps for models

The deployed model version can live in a config file in Git. Promoting a model is a pull request that changes the version, and tools such as Argo CD apply it. You get review, history and easy rollback.
#pit
Only unit-testing the code :: Bad data passes every code test. Test the data and the model's behaviour too.
Retraining on a schedule without gates :: A broken dataset can ship a broken model automatically. Compare with production before registering.
Preprocessing written twice :: Training and serving drift apart. Package them together.
One giant notebook as the pipeline :: Steps can't be retried, cached or tested. Split it into tasks.
#iq
What is continuous training? :: Automatically retraining a model when new data arrives, on a schedule or after a drift alert, then evaluating it and registering it if it passes the checks.
How does CI/CD for ML differ from normal CI/CD? :: It tests data and models as well as code, adds continuous training triggered by data, and gates releases on model metrics rather than only passing tests.
What tests would you add to an ML pipeline? :: Unit tests for features, data validation, a small training smoke test, quality gates against the production model, behaviour tests such as invariance and direction, serving tests and fairness checks.
What is a model quality gate? :: An automated check that a candidate model meets thresholds, such as matching or beating production on key metrics and segments and meeting latency limits, before it's promoted.
Why package preprocessing together with the model? :: So training and serving apply exactly the same steps, which prevents training-serving skew.
What does an ML orchestrator such as Airflow or Kubeflow do? :: It runs pipeline steps in order as separate tasks, passes data between them, retries failures, caches unchanged steps and schedules or triggers runs.
#take
- CI for code, CD for releases, CT for data.
- Test data, models and behaviour, not only code.
- Gate promotion on metrics against production.
- Package preprocessing with the model.
#check
Which trigger is typical for continuous training? || A typo fix in the README || *New data or a drift alert || A user logging in || A change of colour on the dashboard :: CT reacts to data.
A behaviour test checks that changing a customer's name doesn't change their score. What kind is it? || Directional test || *Invariance test || Load test || Smoke test :: The output should stay the same.
#cards
Retraining triggered by new data or drift :: Continuous training (CT)
Expected inputs and types saved with a model :: Model signature
Test that a change in input moves the output the expected way :: Directional test

@@ ml-serve | Serving models: batch, online and rollout patterns
#why
Deployment questions are where ML meets system design: "Batch or real-time?", "How do you roll out a new model safely?", "How do you serve at low latency?". Clear trade-offs win here.
#model
Batch prediction is **cooking for the week** on Sunday and reheating. Online prediction is **cooking to order**. Cooking ahead is cheaper and simpler, cooking to order handles requests you couldn't predict.
#body
### Ways to serve

| Pattern | How | Good for | Watch out |
|---|---|---|---|
| **Batch** | Predict for everyone on a schedule, store results | Daily recommendations, risk scores | Results go stale, wasted predictions |
| **Online (real-time)** | An API predicts on request | Fraud checks, search ranking | Latency, scaling, feature freshness |
| **Streaming** | Predict on events from Kafka or similar | Real-time alerts, sensors | More moving parts |
| **On device** | The model runs in the app or browser | Offline use, privacy, no server cost | Model size, updates |

Choose batch unless the prediction depends on information you only have at request time.

### Rollout patterns

| Pattern | How | Answers |
|---|---|---|
| **Shadow** | New model gets a copy of live traffic, its answers aren't used | Does it work and behave as expected on real data? |
| **Canary** | A small share of traffic, growing step by step | Does it break anything for real users? |
| **A/B test** | Split users randomly, compare business metrics | Is it actually better? |
| **Blue-green** | Two environments, switch all traffic at once | Fast switch and fast rollback |
| **Multi-armed bandit** | Sends more traffic to the better model as results come in | Less lost value during the test |

A good path: offline evaluation, then shadow, then canary, then an A/B test on the business metric.

### Making it fast

- Keep the model warm in memory, and load it once at start-up.
- **Batch requests** together on GPUs.
- Smaller models: **quantisation** (8-bit or 4-bit weights), **distillation**, pruning.
- Optimised runtimes: ONNX Runtime, TensorRT, Triton Inference Server.
- Cache predictions for repeated inputs.
- Precompute heavy features and fetch them from an online store.

### Scaling

Model servers run as containers, often on Kubernetes with KServe, Seldon or BentoML, or on managed endpoints. Scale on requests or GPU use. **Scale to zero** saves money for rarely used models but adds a cold start. Separate CPU and GPU workloads.

### A serving API

Validate input against the model signature, return the **model version** with every prediction, set timeouts, and have a fallback: the previous model, a simple rule or a default. Log inputs, outputs and the version for monitoring and later training.
#pit
Real-time serving for everything :: It's more expensive and harder to run. Use batch when predictions can be computed ahead.
Shipping straight to 100% of traffic :: A bad model hurts every user at once. Shadow and canary first.
Not logging the model version :: You can't tell which model made a bad prediction.
No fallback :: When the model service is down, the product stops. Have a simple default.
#iq
When would you use batch prediction instead of online prediction? :: When predictions can be computed ahead for known entities and a delay is acceptable, such as daily recommendations. It's cheaper and simpler. Online is needed when the prediction depends on data only known at request time.
What is shadow deployment for a model? :: The new model receives a copy of real traffic and its predictions are logged but not used, so you can compare it with the current model safely.
What is the difference between a canary release and an A/B test for models? :: A canary sends a small, growing share of traffic to check that nothing breaks. An A/B test splits users randomly to measure whether the new model improves a business metric.
How do you reduce model inference latency? :: Keep the model loaded, batch requests on GPUs, quantise or distil the model, use optimised runtimes such as ONNX Runtime or TensorRT, cache results and precompute heavy features.
What is quantisation of a model? :: Storing weights with fewer bits, such as 8 or 4 instead of 16 or 32. The model gets smaller and faster with a small loss in accuracy.
What should a model serving API return and log? :: The prediction with the model version, and logs of inputs, outputs, latency and version, plus input validation, timeouts and a fallback when the model fails.
#take
- Batch unless you need request-time data.
- Offline, shadow, canary, then A/B.
- Quantise, batch and cache for speed.
- Log the model version with every prediction.
#check
A bank wants a fraud score while the card payment is happening. Which serving pattern? || Weekly batch || *Online or streaming prediction || On a laptop || Monthly report :: The score depends on the live transaction.
Which rollout answers "is the new model actually better for the business"? || Shadow || *A/B test || Blue-green || Scale to zero :: Only a randomised comparison measures the effect.
#cards
New model gets a copy of traffic, but its answers aren't used :: Shadow deployment
Fewer bits per weight for a smaller, faster model :: Quantisation
Kubernetes tool for serving models :: KServe

@@ ml-monitor | Monitoring, drift and retraining
#why
"How do you know a model is still good?" is the core MLOps question. You need to name the kinds of drift, how to detect them without labels, and when to retrain.
#model
A model is a **map** drawn at one moment. Drift means the roads have changed since. You notice it either because travellers get lost (outcomes get worse) or because you see new roads that aren't on the map (inputs look different).
#body
### What to monitor

| Layer | Examples |
|---|---|
| **Service** | Latency, errors, throughput, CPU and GPU use |
| **Data quality** | Missing values, schema changes, out-of-range values |
| **Input drift** | Feature distributions compared with training |
| **Prediction drift** | Share of each predicted class, score distribution |
| **Model quality** | Accuracy, precision, recall once true labels arrive |
| **Business** | Conversion, losses from fraud, complaints |

### Kinds of drift

- **Data drift (covariate shift)**: the inputs change. New customer groups, a new app version, a sensor replaced.
- **Concept drift**: the link between inputs and the answer changes. Fraudsters change tactics. During a sale, the same behaviour means something else.
- **Label drift (prior shift)**: the share of each outcome changes, such as more fraud overall.

Data drift doesn't always hurt the model, and concept drift can happen with inputs that look the same. That's why you watch outcomes too.

### Detecting drift

| Method | For |
|---|---|
| **PSI** (population stability index) | Binned distributions. Common rule of thumb: below 0.1 stable, 0.1 to 0.25 some change, above 0.25 significant |
| **KS test** | Numeric features |
| **Chi-squared test** | Categories |
| **KL or Jensen-Shannon divergence** | Comparing distributions |

With large traffic, statistical tests flag tiny, harmless changes. Alert on the size of the change and on features that matter to the model, not on every p-value.

### The label delay problem

True labels often arrive late: whether a loan defaults takes months. Until then, use **proxies**: input and prediction drift, early signals such as first payment missed, and a small sample labelled by people.

### When to retrain

| Strategy | Pros | Cons |
|---|---|---|
| **Scheduled** (weekly, monthly) | Simple, predictable | May be too late or unneeded |
| **Triggered** by drift or a quality drop | Reacts to change | Needs reliable monitoring |
| **Online learning** | Always fresh | Hard to control and test |

Whichever you choose, retraining goes through the same pipeline, gates and rollout as any new model. Retraining on bad data only bakes the problem in.

### Feedback loops

A model can change the data it later trains on. A recommender only learns from items it showed. A fraud model blocks transactions, so you never learn whether they were fraud. Keep a small random **exploration** or holdout share to get unbiased data.
#py Population stability index
import math

def psi(expected, actual):
    # expected and actual: share of rows in each bin, each list sums to 1
    total = 0
    for e, a in zip(expected, actual):
        e, a = max(e, 1e-6), max(a, 1e-6)
        total += (a - e) * math.log(a / e)
    return total

train = [0.10, 0.20, 0.40, 0.20, 0.10]   # age bins at training time
week1 = [0.11, 0.19, 0.39, 0.21, 0.10]
week9 = [0.30, 0.30, 0.25, 0.10, 0.05]   # many younger users joined

for name, dist in [("week 1", week1), ("week 9", week9)]:
    v = psi(train, dist)
    label = "stable" if v < 0.1 else "some change" if v < 0.25 else "significant"
    print(f"{name}: PSI = {v:.3f} ({label})")
#pit
Only monitoring latency and errors :: A model can be fast, error-free and wrong. Monitor inputs, predictions and outcomes.
Alerting on every significant p-value :: With big data everything is significant. Alert on size and importance.
Waiting for labels before acting :: They may take months. Use drift and early proxies.
Retraining automatically without checks :: A bad week of data becomes a bad model. Use the same gates as any release.
#iq
What is the difference between data drift and concept drift? :: Data drift is a change in the input distribution. Concept drift is a change in the relationship between inputs and the target, so the same inputs should now give different answers.
How do you detect drift without labels? :: Compare live input and prediction distributions with training data using measures such as PSI, KS or chi-squared tests, and watch business proxies and a small labelled sample.
What is the population stability index? :: A measure of how much a distribution has shifted between two samples, computed over bins. Roughly, below 0.1 is stable, 0.1 to 0.25 is a moderate shift and above 0.25 is significant.
When should a model be retrained? :: On a schedule that matches how fast the data changes, or when monitoring shows significant drift or a drop in quality, always through the normal evaluation gates and rollout.
What is a feedback loop in a production ML system? :: When the model's own decisions shape the data it's later trained on, such as a recommender only seeing clicks on items it chose to show. A random holdout or exploration share reduces the bias.
What would you put on a dashboard for a production model? :: Latency and errors, data quality, input and prediction drift, model metrics as labels arrive, the business metric, and the current model version.
#take
- Monitor service, data, predictions, outcomes and business.
- Data drift, concept drift, label drift.
- Proxies while labels are late.
- Retrain through the normal gates.
#check
Fraudsters change tactics, so the same patterns now mean something else. What drift is this? || Data drift || *Concept drift || Schema drift || Latency drift :: The relationship between inputs and the label has changed.
Loan defaults are only known after months. How do you monitor the model meanwhile? || You can't || *Track input and prediction drift and early proxy signals || Retrain every hour || Turn off the model :: Proxies give a warning before labels arrive.
#cards
Inputs change, the relationship stays the same :: Data drift (covariate shift)
PSI above about 0.25 :: A significant shift
Keeping a random share of decisions to get unbiased data :: Exploration or holdout

@@ ml-llmops | LLMOps: running LLMs in production
#why
Many MLOps roles now include LLMs. Interviewers ask what changes when the model is a large language model: GPUs, serving engines, prompt versions, tracing and cost per request.
#model
Classic MLOps manages models **you train**. LLMOps mostly manages models **you call or host**, plus everything you wrap around them: prompts, retrieval, tools and guardrails. The prompt is now part of the code.
#body
### What's different from classic MLOps

| Classic ML | LLMs |
|---|---|
| You train the model | You usually call an API or host an open model |
| Versioned artefact: the model | Versioned artefacts: model, prompt, retrieval settings, tools |
| Metrics such as AUC | Evals with graders and LLM judges |
| Cheap CPU inference | Expensive GPU inference or per-token prices |
| Drift in input features | Drift in user questions, model updates by the provider |

### API or self-hosted

| API | Self-hosted open model |
|---|---|
| No GPUs to manage, strongest models | Data stays in your network |
| Pay per token | Pay for GPUs, cheaper at steady high volume |
| Provider updates and limits | Full control of version and settings |

Many teams use both: an API for the hardest tasks, a small hosted model for high-volume simple ones.

### Serving open models

- Engines such as **vLLM**, Hugging Face TGI, TensorRT-LLM or llama.cpp.
- **Continuous batching**: new requests join a running batch instead of waiting, which raises GPU use a lot.
- **KV cache**: stores attention data for tokens already processed. It uses lots of GPU memory, and paged attention manages it in blocks so more requests fit.
- **Quantisation** to 8 or 4 bits so a model fits on fewer GPUs.
- Watch **time to first token**, tokens per second, GPU memory and queue length.

### Versioning and releases

Treat prompts, model names, retrieval settings and tool definitions as **versioned config**. Every change runs the eval set in CI. Release with the same patterns as models: shadow, canary, A/B. Pin the provider's model version, and run evals before moving to a new one.

### Observability

Trace every request end to end: the prompt version, retrieved chunks, each model and tool call, tokens, latency, cost and the final answer. Tools such as Langfuse, LangSmith, Arize Phoenix or OpenTelemetry-based tracing do this. Remove personal data before storing.

### Cost control

Track **cost per request** and per feature. Use routing to cheaper models, prompt caching, response caching, shorter context, output limits, batch APIs for offline jobs, and budgets with alerts per team or customer.

### Monitoring quality

Sample live traces and score them with your graders, track user feedback, refusal rates, guardrail hits and topics users ask about that the system wasn't built for. Feed failures into the eval set.
#pit
Not versioning prompts :: A small wording change can break answers, and nobody knows what changed. Keep prompts in Git with evals.
Letting the provider update the model under you :: Behaviour can change. Pin versions and test before upgrading.
Measuring GPU use but not cost per request :: You can't tell which feature or customer is expensive.
Logging full prompts with personal data :: Traces become a privacy risk. Mask data before storing.
#iq
What is LLMOps? :: The practices for running applications built on large language models: versioning prompts and models, evals in CI, serving or calling models, tracing, cost control and quality monitoring.
What is continuous batching in LLM serving? :: Adding new requests to a batch that's already running on the GPU, token by token, instead of waiting for the batch to finish. It greatly increases throughput.
What is the KV cache? :: Memory that stores the attention keys and values for tokens already processed, so each new token doesn't recompute them. It speeds up generation but uses a lot of GPU memory.
When would you self-host an open model instead of using an API? :: When data must stay in your network, when volume is high and steady enough that GPUs are cheaper than per-token prices, or when you need full control of the model version.
What would you trace for each LLM request? :: Prompt and model version, retrieved documents, every model and tool call with tokens, latency and cost, guardrail results and the final answer, with personal data masked.
How do you safely move to a new version of an LLM? :: Pin the current version, run the full eval set on the new one, compare quality, latency and cost, then release it with shadow or canary traffic.
#take
- Prompts, models, retrieval and tools are versioned config.
- vLLM, continuous batching and quantisation for hosting.
- Trace every request with tokens and cost.
- Pin model versions and run evals before upgrading.
#check
Why does continuous batching help LLM serving? || It makes answers longer || *Requests join a running batch, so the GPU stays busy || It removes the need for GPUs || It caches answers :: Without it, short requests wait for long ones.
What should happen before switching to a provider's new model version? || Nothing, it's always better || *Run the eval set and compare quality, latency and cost || Delete the old prompts || Raise the temperature :: New versions can change behaviour.
#cards
Popular open-source LLM serving engine :: vLLM
Stored attention data for tokens already processed :: KV cache
Metric for how quickly an answer starts :: Time to first token
