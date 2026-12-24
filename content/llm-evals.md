@@ ae-evals | Evaluating LLM applications
#why
"How do you know it works?" is the question that separates demos from products. Strong candidates talk about test sets, graders and online metrics, not about trying a few prompts by hand.
#model
Evals are the **unit tests** of an AI feature, except the answers are fuzzy. So instead of `assertEqual`, you need graders, a fixed set of cases and a score you can compare between versions.
#body
### Why evals

Every change, a new prompt, model, chunk size or tool, can fix some cases and break others. Without a test set you only notice the cases you happen to try. With evals you change something, run the set, and see the score move.

### Build a test set

- Start with **real inputs** from logs or from the people who will use the feature.
- Include easy cases, edge cases, adversarial ones and cases that should be refused.
- Write the expected answer or the criteria a good answer must meet.
- Add every bug you find in production as a new case.

50 to 200 good cases beat 10,000 random ones at the start.

### Graders

| Grader | Example | Good for |
|---|---|---|
| **Code checks** | Valid JSON, required field present, exact label, contains a citation | Structure and facts that can be checked |
| **Reference match** | Compare with a known answer | Extraction, classification |
| **LLM as judge** | Another model scores against a rubric | Tone, helpfulness, faithfulness |
| **Human review** | Experts rate a sample | Calibrating the judge, high-stakes tasks |

Use code checks wherever you can: they're fast, cheap and stable.

### LLM as judge, done well

- Give a **clear rubric** with specific criteria, not "rate from 1 to 10".
- Prefer **pass or fail** per criterion, or comparing two answers, over loose scores.
- Ask for the reason before the verdict.
- Watch for biases: judges favour longer answers, the first answer shown and their own style.
- **Check the judge against human labels** before you trust it.

### Offline and online

| Offline | Online |
|---|---|
| Fixed test set before release | Real traffic after release |
| Catches regressions | Catches what the test set missed |
| Scores per version | Thumbs up or down, edits, task completed, escalations, A/B tests |

Run offline evals in **CI** on every prompt or model change. Sample production traces for review and feed failures back into the test set.

### What else to measure

Quality isn't the only number. Track **latency** (time to first token and total), **cost per request**, refusal rate, tool error rate and how often guardrails fire.
#pit
Judging by trying a few prompts :: You see the cases you thought of. Use a fixed test set and compare scores.
Trusting an LLM judge without checking :: It has biases. Compare its verdicts with human labels first.
Only measuring quality :: A better answer that's three times slower or more expensive may be worse overall.
A test set that never changes :: Add production failures to it, or it stops reflecting real use.
#iq
What are evals for LLM applications? :: Automated tests that run a fixed set of inputs through the system and score the outputs, so you can compare versions and catch regressions when prompts or models change.
What is LLM as a judge? :: Using a model to grade outputs against a rubric, for qualities such as faithfulness or tone that code can't check. It needs a clear rubric and checking against human ratings.
What biases does an LLM judge have? :: It tends to prefer longer answers, answers in its own style and the option shown first. Pass or fail criteria, swapped order and human calibration reduce this.
What is the difference between offline and online evaluation? :: Offline runs a fixed test set before release to catch regressions. Online measures real traffic after release with user feedback, task success and A/B tests.
How do you build a good eval set for a new AI feature? :: Collect real inputs, cover easy, edge, adversarial and should-refuse cases, write expected answers or criteria, and keep adding production failures.
Which metrics besides answer quality do you track for an LLM app? :: Latency, especially time to first token, cost per request, error and refusal rates, tool failures and how often guardrails block something.
#take
- A fixed test set, run on every change.
- Code checks first, LLM judge where needed.
- Calibrate judges with human labels.
- Track quality, latency and cost together.
#check
You changed a prompt and three examples you tried look better. What's the right next step? || Ship it || *Run the full eval set and compare scores with the old prompt || Ask the model if it's better || Raise the temperature :: A few examples can hide regressions elsewhere.
Which check should be done with code instead of an LLM judge? || Is the tone friendly? || *Is the output valid JSON with all required fields? || Is the answer helpful? || Is it polite? :: Structure can be checked exactly and cheaply.
#cards
A model that scores another model's answers :: LLM as a judge
Tests run on real traffic after release :: Online evaluation
Time until the first word of the answer appears :: Time to first token (TTFT)

@@ ae-halluc | Hallucinations: causes, detection and fixes
#why
"Your model is confidently wrong. What do you do?" is one of the most common AI engineering questions. A good answer separates the kinds of hallucination, explains why they happen and gives layered fixes with a way to measure them.
#model
A hallucination is a **student who never says "I don't know"**. Asked something they didn't study, they write a confident, well-formed answer anyway, because a fluent answer is what they were trained to produce.
#body
### Kinds of hallucination

| Kind | Example |
|---|---|
| **Factual** | Invents a law, a statistic or a person's role |
| **Unfaithful to context** | The source says 30 days, the answer says 60 |
| **Fabricated citations** | Links or paper titles that don't exist |
| **Instruction errors** | Claims to have run a tool or checked something it didn't |

### Why they happen

- The model predicts likely text, not checked facts.
- Training data has gaps, errors and an end date.
- Training rewards confident, complete answers more than "I'm not sure".
- Long or noisy context hides the right fact.
- High temperature adds randomness.

### Reducing them

1. **Ground the answer**: retrieve the facts (RAG) or call a tool, and tell the model to answer only from them.
2. **Allow a way out**: "If the sources don't contain the answer, say so."
3. **Ask for citations** to specific chunks, then check in code that the cited chunk exists and contains the claim.
4. **Lower temperature** for factual tasks.
5. **Structured output** for facts, so each field can be validated against rules or databases.
6. **Verification step**: a second call checks each claim against the sources.
7. **Better models and fine-tuning** for domain style, never as the only fix for facts.

### Detecting them

- **Faithfulness checks**: an LLM judge or an entailment model checks each claim against the context.
- **Self-consistency**: ask several times. If the answers disagree, confidence is low.
- **Rules**: numbers, dates, prices and ids checked against the source system.
- **User signals**: thumbs down, corrections, escalations.

### Measuring

Build an eval set with questions whose answers are in the sources, questions whose answers aren't, and tricky near-misses. Track the share of faithful answers and the share of correct "I don't know" responses. Lowering hallucinations too hard can make the model refuse too often, so track both.

### In the product

Show sources next to answers, mark uncertainty, and keep a person in the loop for high-stakes outputs such as medical, legal or financial advice.
#pit
Treating fine-tuning as the cure :: It teaches style, not reliable facts. Ground answers in retrieved data.
Asking for citations without checking them :: Models can invent citations. Verify that the cited text exists and supports the claim.
Only measuring wrong answers :: A model that refuses everything looks safe. Track refusals too.
No "I don't know" option :: The model fills gaps with inventions. Allow and reward honest uncertainty.
#iq
Why do LLMs hallucinate? :: They predict likely text rather than checked facts, their training data has gaps and an end date, training rewards confident answers, and the right fact may be missing or buried in the context.
How do you reduce hallucinations in an LLM application? :: Ground answers in retrieved data or tools, instruct the model to answer only from sources and to say when it doesn't know, lower temperature, validate structured fields, and add a verification step.
How can you detect hallucinations automatically? :: Check each claim against the context with an LLM judge or entailment model, compare several sampled answers for consistency, validate numbers and ids against source systems, and watch user feedback.
What is a faithfulness check? :: A test of whether every claim in an answer is supported by the provided context, usually done by splitting the answer into claims and checking each one.
What is self-consistency checking? :: Asking the model the same question several times and comparing answers. Disagreement signals low confidence and possible hallucination.
How do you measure hallucination rate? :: Use an eval set with answerable, unanswerable and tricky questions, and track both the share of faithful answers and the share of correct "I don't know" answers.
#take
- Fluent isn't true.
- Ground, allow "I don't know", cite and verify.
- Detect with faithfulness checks and consistency.
- Measure hallucinations and refusals together.
#check
The source says the warranty is 1 year, but the answer says 2 years. Which kind is this? || Factual knowledge error || *Unfaithful to the context || A tokenization bug || A latency issue :: The fact was in the context, and the answer didn't follow it.
What's the risk of pushing hallucinations down too hard? || Higher temperature || *The model refuses or says "I don't know" too often || Faster answers || Lower cost :: Track refusals alongside accuracy.
#cards
Every claim supported by the given context :: Faithfulness
Sampling several answers and comparing them :: Self-consistency
Main fix for factual hallucinations :: Grounding with retrieved data or tools
