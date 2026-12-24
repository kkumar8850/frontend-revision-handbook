@@ ae-sysrag | AI system design: a document assistant end to end
#why
"Design a chatbot over our company documents" is the most common AI system design question. This lesson walks through it the way an interviewer expects: requirements, architecture, data, quality, cost and failure handling.
#model
An AI system design answer is a **house tour**. Start at the front door with what the owner needs, then walk room by room: where data comes in, where it's stored, how answers are made, how you know they're good, and what happens when something breaks.
#body
### 1. Clarify requirements

- Users and scale: 5,000 employees, a few thousand questions a day?
- Sources: Confluence, Google Drive, PDFs, tickets. How often do they change?
- Access rules: must users see only what they're allowed to open?
- Quality bar: is a wrong answer an annoyance or a risk (HR, legal, security)?
- Latency and cost targets, languages, and whether answers must cite sources.

### 2. Architecture

**Ingestion (offline)**

1. Connectors pull documents and their **permissions**.
2. Parse and clean: PDFs, tables, headings.
3. Chunk by structure, add title and section to each chunk.
4. Embed and store in a vector index with metadata (source, date, access list), plus a keyword index.
5. Re-run on changes with incremental updates and deletes.

**Answering (online)**

1. Authenticate the user and load their groups.
2. Rewrite the question using chat history.
3. Hybrid retrieval with a **permission filter**, then re-rank.
4. Build the prompt: rules, chunks with ids, question.
5. Generate a streamed answer with citations, then check citations exist.
6. Log the trace: query, chunks, answer, tokens, latency, feedback.

### 3. Quality

- An eval set of real questions with known source documents, including unanswerable ones.
- Retrieval metrics (recall at k) and answer metrics (faithfulness, correctness).
- Run evals in CI on every prompt, model or chunking change.
- Thumbs up and down in the UI, and a weekly review of failures.

### 4. Cost and latency

Rough estimate: 3,000 questions a day × (4,000 input + 400 output tokens). Use a mid-size model for answers, a small model for query rewriting, prompt caching for the fixed instructions, and streaming. Track cost per answer.

### 5. Failure handling and safety

| Risk | Answer |
|---|---|
| Model provider down | Retries, a fallback model, a clear message |
| Answer not in documents | Say so and suggest who to ask |
| Prompt injection in a document | Treat chunks as data, no risky tools, output checks |
| Stale documents | Show document dates, re-index on change |
| Data leaks across teams | Permission filter at retrieval, tested regularly |

### 6. What to mention to stand out

- Start simple and measure before adding agents or graph RAG.
- Name the trade-offs: chunk size, model size, freshness against cost.
- Explain how you'd roll out: internal beta, feedback loop, then wider launch.
#pit
Jumping to the architecture without requirements :: You design for the wrong scale and risks. Ask first.
Forgetting document permissions :: The assistant leaks restricted documents. Filter at retrieval.
No plan for measuring quality :: You can't tell if changes help. Describe the eval set and metrics.
Ignoring updates and deletes :: Stale or deleted documents keep appearing. Design incremental re-indexing.
#iq
How would you design a chatbot over company documents? :: Clarify users, sources, access rules and quality bar, then build ingestion with permissions, structure-aware chunking and hybrid indexes, and an answering path with query rewriting, permission-filtered retrieval, re-ranking, cited streamed answers, evals and tracing.
How do you enforce document permissions in a RAG system? :: Ingest each document's access list with its chunks, load the user's groups at query time, filter retrieval by them, and test regularly that restricted content can't be retrieved.
How do you keep a RAG index up to date? :: Use connectors with change detection to re-embed changed documents, remove deleted ones, record document dates and versions, and show dates in answers.
How would you estimate the cost of an LLM feature? :: Multiply expected requests by average input and output tokens and the model's prices, then reduce with smaller models for simple steps, prompt caching and shorter outputs, and track cost per request in production.
What should an AI system design answer cover? :: Requirements, architecture for data and requests, evaluation, cost and latency, failure handling and safety, and a rollout plan, with the trade-offs named.
How do you handle questions the documents can't answer? :: Instruct the model to say the answer isn't in the sources, detect low retrieval scores, suggest who to contact, and log these questions to find gaps in the documents.
#take
- Requirements first: users, sources, access, quality.
- Ingestion with permissions, answering with citations.
- Evals, cost per answer, tracing.
- Plan for failures, staleness and leaks.
#check
What's the first thing to do in an AI system design interview? || Draw the vector database || *Ask about users, data sources, access rules and quality needs || Pick a model || Write a prompt :: Requirements shape every later choice.
Where should document permissions be enforced in a RAG chatbot? || In the prompt only || *At retrieval, by filtering chunks on the user's access || After the answer is shown || Nowhere, the model knows :: The model must never see chunks the user can't access.
#cards
Pulling documents and their permissions into the index :: Ingestion
Filter applied at retrieval for access rules :: Permission filter
Cost formula for an LLM feature :: Requests × (input + output tokens) × price

@@ ae-sysagent | AI system design: a customer support agent
#why
The second classic design question is an agent that acts: "Design an AI agent that handles customer support for our e-commerce app." It tests tool design, safety, human hand-off and how you measure success.
#model
A support agent is a **new team member on the help desk**. They get a handbook, access to the order system and a rule: refunds above a limit, angry customers and anything unusual go to a supervisor.
#body
### 1. Requirements

- Channels: chat in the app, email, WhatsApp?
- Volume and peak load, languages (English, Hindi, Hinglish).
- What it may do alone: track orders, explain policies, start returns, issue small refunds?
- What needs a person: large refunds, fraud, legal threats, very upset customers.
- Success metrics: resolution rate, customer satisfaction, handle time, cost per conversation, escalation quality.

### 2. Architecture

1. **Router**: classify intent (order status, return, refund, product question, complaint) and urgency.
2. **Agent loop** with tools: `get_order`, `get_policy`, `create_return`, `issue_refund`, `escalate_to_human`.
3. **Knowledge**: RAG over help articles and policies.
4. **Guardrails**: input checks for abuse and injection, output checks for policy and tone.
5. **Hand-off**: escalate with a summary so the human doesn't start over.
6. **Tracing and analytics**: every step, tool call, token count and outcome.

### 3. Tools and permissions

- Tools act only on the **signed-in customer's** orders. The user id comes from the session, never from the model.
- Refunds have a hard limit in code, for example ₹2,000. Above it, the tool creates a request for a person.
- Writes are idempotent, so a retry doesn't refund twice.
- Every action is logged with the reason the agent gave.

### 4. Conversation design

- Short, friendly answers in the customer's language.
- Confirm before actions: "I'll start a return for the blue kurta from order 4417. Shall I go ahead?"
- Never promise what policy doesn't allow.
- Offer a human at any time.

### 5. Evaluation

| Offline | Online |
|---|---|
| Simulated conversations from real tickets, scored on correct tool use, policy compliance and tone | Resolution without a human, satisfaction scores, re-contact within 7 days |
| Red-team cases: injection, abuse, refund fraud attempts | Escalation rate and reasons, cost per resolved conversation |

Start in **shadow mode** (the agent drafts, humans send), then let it handle low-risk intents alone, and widen as metrics hold.

### 6. Risks

| Risk | Mitigation |
|---|---|
| Refund abuse | Limits in code, fraud signals, human review |
| Wrong policy answers | RAG with dated policies, citations, evals |
| Prompt injection in messages | Untrusted input, tools scoped to the user |
| Outage of the model provider | Fallback model, queue for humans |
| Angry customer loops | Detect frustration and escalate early |
#pit
Letting the model choose which customer's order to act on :: It could act on someone else's account. Take the user id from the session.
Refund limits written only in the prompt :: Prompts can be talked around. Enforce limits in code.
Launching fully autonomous on day one :: Mistakes reach customers at once. Start in shadow mode, then widen.
Escalation without context :: Customers repeat everything to the human. Hand over a summary.
#iq
How would you design an AI customer support agent? :: Clarify channels, volume and what it may do alone, then build an intent router, an agent with scoped tools and RAG over policies, guardrails, human hand-off with a summary, tracing and evals, and launch in shadow mode first.
How do you stop an AI agent from issuing wrong refunds? :: Enforce limits and eligibility in the tool code, act only on the signed-in user's orders, make writes idempotent, confirm with the customer and send larger or unusual refunds to a person.
When should an AI support agent hand over to a human? :: On request, for actions above set limits, for fraud or legal issues, when the customer is frustrated or the agent fails repeatedly, passing a summary of the conversation.
How do you measure a support agent's success? :: Resolution rate without a human, customer satisfaction, re-contact rate, handle time, escalation rate and reasons, policy compliance and cost per resolved conversation.
What is shadow mode for an AI agent? :: The agent drafts responses or actions but humans review and send them, so you can measure quality on real traffic before letting it act alone.
Why must tool permissions come from the session, not the model? :: The model can be confused or manipulated by injected text. Taking the user id and limits from the authenticated session ensures it can only act on that user's data.
#take
- Router, agent with scoped tools, RAG, guardrails, hand-off.
- Limits and identity enforced in code.
- Confirm before actions, offer a human anytime.
- Shadow mode first, widen as metrics hold.
#check
Where should a refund limit be enforced? || In the system prompt only || *In the refund tool's code || In the user's message || In the model's memory :: Code can't be talked around.
What's a safe way to launch a support agent? || Fully autonomous for all intents || *Shadow mode, then low-risk intents, then wider || Only on weekends || Without evals :: Widen autonomy as metrics prove it works.
#cards
Agent drafts, humans send :: Shadow mode
Where the user id for tool calls must come from :: The authenticated session
Passing a summary when escalating :: Hand-off with context
