@@ ae-llm | How LLMs work: tokens, context and sampling
#why
Every AI engineering round starts here. If you can explain tokens, the context window and temperature in plain words, the interviewer trusts the rest of your answers.
#model
An LLM is a very well-read **autocomplete**. It reads everything so far and guesses the next piece of text, then adds that piece and guesses again, one token at a time.
#body
### Tokens

A model doesn't see letters or words. A **tokenizer** cuts text into tokens: common words are one token, rare words are split into pieces. In English, one token is roughly three quarters of a word. Hindi, code and long numbers often need more tokens for the same meaning.

Tokens matter because you **pay per token**, limits are counted in tokens, and odd behaviour often comes from them. Counting the letters in a word is hard for a model, because it never sees the single letters.

### How text is generated

1. The prompt is turned into tokens.
2. A **transformer** reads all of them at once. Its **attention** layers let every token look at every earlier token.
3. The model outputs a probability for every possible next token.
4. One token is picked, added to the input, and the loop starts again until a stop token or a length limit.

Reading the prompt can run in parallel, but the answer is written one token after another. That's why output tokens are slower and cost more than input tokens.

### The context window

The **context window** is everything the model can see in one call: system prompt, chat history, documents and its own answer. The model has **no memory** between calls. A chat app sends the whole conversation again every time.

| Problem | What happens | Fix |
|---|---|---|
| Too long | The call fails or old turns are cut | Summarise or trim history |
| Lost in the middle | Facts in the middle of a long input are used less | Put key facts at the start or end |
| Cost | You pay for every input token on every call | Prompt caching, shorter context |

### Sampling

| Setting | What it does | Use |
|---|---|---|
| **Temperature** | Low: the likely tokens win. High: more variety | 0 to 0.3 for extraction and code, higher for ideas |
| **Top-p** | Only picks from the smallest set of tokens that add up to p | Usually tune temperature or top-p, not both |
| **Max tokens** | Hard limit on the length of the answer | Stops runaway answers and cost |
| **Stop sequences** | Ends the answer when a string appears | Cut output at a marker |

Even at temperature 0 the output isn't always exactly the same, because of how the hardware batches and rounds numbers. Never build a test that expects identical text.

### Why models hallucinate

The model is trained to produce **likely** text, not true text. When it doesn't know, a confident wrong answer is still likely text. You reduce this by giving it the facts in the prompt (RAG), allowing "I don't know", asking for sources and checking the output.

### How a chat model is made

1. **Pre-training**: predict the next token on a huge amount of text. The model learns language and facts.
2. **Instruction tuning**: train on examples of good answers to instructions.
3. **Preference tuning** (RLHF and similar): people or another model rank answers, and the model learns to prefer the better ones.

The **knowledge cutoff** is the end of its training data. Anything newer must come from the prompt or a tool.
#pit
Saying the model "remembers" the last chat :: It doesn't. The app sends the history again, and you pay for it every time.
Counting words instead of tokens :: Limits and prices are in tokens, and other languages and code use more of them.
Temperature 0 means deterministic :: Usually close, but not guaranteed. Tests should check meaning, not exact text.
Stuffing the whole document into the prompt :: It costs more, is slower, and facts in the middle get lost. Retrieve the relevant parts.
#iq
What is a token in an LLM? :: A piece of text the model reads and writes, often a word or part of a word. Prices, speed and context limits are all counted in tokens.
What is the context window of a model? :: The maximum number of tokens in one call, input and output together. The model sees nothing outside it and keeps nothing between calls.
What does temperature control? :: How random the choice of the next token is. Low values pick the most likely tokens, which suits extraction and code. Higher values give more variety, which suits brainstorming.
Why do LLMs hallucinate? :: They're trained to write likely text, not to check facts. When the answer isn't in the prompt or well covered in training, a fluent wrong answer is still likely. Grounding with retrieved facts and checking the output reduce it.
Why are output tokens slower and more expensive than input tokens? :: The prompt is processed in parallel, but the answer is generated one token at a time, and each new token needs another pass through the model.
How is a chat model trained? :: First pre-training on a huge text corpus to predict the next token, then instruction tuning on example answers, then preference tuning such as RLHF so it prefers helpful and safe answers.
#take
- Text in, tokens out, one at a time.
- No memory: the app resends the history.
- Low temperature for facts, higher for ideas.
- Hallucination comes from predicting likely text.
#check
A chatbot gets slower and more expensive the longer a conversation runs. Why? || The model gets tired || *The whole history is sent as input on every call || Temperature rises over time || Tokens get longer :: The model is stateless, so each call pays for the full history.
Which setting suits pulling an invoice number out of an email? || Temperature 1.5 || *Temperature close to 0 || Top-p 1 with temperature 2 || No max tokens :: Extraction needs the most likely answer, not variety.
#cards
Roughly how many English words is 1,000 tokens? :: About 750.
The layers that let each token look at earlier tokens :: Attention
The date after which a model has no training data :: The knowledge cutoff

@@ ae-transformer | Transformers and attention, explained for engineers
#why
You don't need to derive the maths, but "how does attention work?", "why is long context expensive?" and "what is a mixture of experts?" come up in most AI engineering rounds. Clear answers show you understand the costs you'll design around.
#model
Attention is a room where every word can **ask every earlier word a question**. Each word sends out a query, every other word holds up a label (its key), and the word listens most to the ones whose labels match, taking in their content (their value).
#body
### The transformer in one pass

1. Text becomes tokens, and each token becomes a vector (an **embedding**).
2. **Position information** is added, so the model knows word order. Most current models use rotary position embeddings (RoPE).
3. The vectors go through many identical **layers**. Each layer has an attention block and a feed-forward block.
4. The last layer produces a score for every token in the vocabulary, and sampling picks the next one.

Chat models are **decoder-only**: each token can only look at tokens before it. That's what lets them generate text left to right.

### Attention

For each token the model computes three vectors: a **query**, a **key** and a **value**. It compares the token's query with every earlier key, turns the scores into weights with softmax, and takes a weighted mix of the values.

**Multi-head attention** runs several of these in parallel, so different heads can track different relations, such as grammar, coreference or code structure.

### Why long context costs so much

| Cost | Grows with context length |
|---|---|
| Attention compute while reading the prompt | Roughly quadratic: every token looks at every earlier token |
| **KV cache** memory while generating | Linear: keys and values for every token are kept |
| Price per call | Linear in input tokens |

Techniques that reduce it: **grouped-query attention** (several heads share keys and values, so the KV cache is smaller), **FlashAttention** (computes exact attention with far fewer memory reads), sliding-window attention, and prompt caching.

### Mixture of experts (MoE)

In an MoE model, each layer has many feed-forward "experts", and a small **router** sends each token to only a few of them. The model has a huge total number of parameters but uses only a fraction for each token. You get more knowledge for the compute, but all experts still have to sit in GPU memory.

### Parameters, layers and what "7B" means

"7B" means about 7 billion weights. A rough memory rule for serving: weights take about 2 bytes per parameter in 16-bit, 1 byte in 8-bit and half a byte in 4-bit. So a 7B model needs about 14 GB in 16-bit, plus memory for the KV cache.

### Reasoning models

Some models are trained to write a long chain of thought before the final answer. They do better on maths, code and planning, but they use many more output tokens, so they're slower and cost more. Use them where the task needs it, not for simple classification.
#pit
Saying attention is linear in context length :: Reading the prompt is roughly quadratic in compute. The KV cache grows linearly in memory.
Thinking an MoE model is cheap to host because few experts run :: All experts must be loaded, so memory needs are those of the full model.
Forgetting the KV cache when sizing GPUs :: Long contexts and many parallel users can need more memory than the weights.
Using a reasoning model for every call :: It's slower and costlier. Route simple tasks to a regular model.
#iq
How does self-attention work? :: Each token makes a query, key and value vector. Its query is compared with the keys of earlier tokens, the scores become weights through softmax, and the output is the weighted sum of their values.
Why is a long context expensive for an LLM? :: Processing the prompt costs roughly quadratic compute because every token attends to every earlier one, the KV cache grows with every token, and you pay for every input token on each call.
What is a decoder-only transformer? :: A transformer where each token can only attend to earlier tokens. It generates text left to right, which is how most chat models work.
What is a mixture of experts model? :: A model whose layers contain many expert networks, with a router that sends each token to a few of them. It has many parameters but uses only part of them per token, though all must stay in memory.
How much GPU memory does a 7B model need? :: About 14 GB for the weights in 16-bit, about 7 GB in 8-bit and about 4 GB in 4-bit, plus memory for the KV cache, which grows with context length and the number of parallel requests.
What is grouped-query attention? :: A variant where several query heads share one set of keys and values. It shrinks the KV cache and speeds up generation with little loss in quality.
#take
- Query, key, value: each token chooses what to listen to.
- Long context: quadratic compute, growing KV cache.
- MoE: few experts run, all experts stay in memory.
- About 2 bytes per parameter in 16-bit.
#check
Roughly how much memory do the weights of a 13B model need in 16-bit? || 6.5 GB || 13 GB || *26 GB || 52 GB :: About 2 bytes per parameter.
What does the KV cache store? || The final answers || *Keys and values of tokens already processed || The training data || The tokenizer vocabulary :: It avoids recomputing attention for earlier tokens.
#cards
The three vectors each token computes in attention :: Query, key and value
Model with a router that picks a few experts per token :: Mixture of experts (MoE)
Attention variant where heads share keys and values :: Grouped-query attention

@@ ae-models | Choosing a model: open or closed, big or small
#why
"Which model would you use, and why?" is one of the most practical interview questions. A strong answer weighs quality, cost, latency, privacy and lock-in, and backs the choice with your own evals, not a leaderboard.
#model
Choosing a model is like **hiring for a role**. A star hire is expensive and slower to schedule. For most tasks a capable, cheaper person does the job, and you only call the star for the hard cases.
#body
### Closed or open weights

| | Closed (API) | Open weights |
|---|---|---|
| Access | Through the provider's API | Download and run yourself, or through a host |
| Quality | Usually the strongest frontier models | Close behind for many tasks |
| Data | Sent to the provider (check terms and region) | Can stay in your network |
| Control | Provider sets versions and limits | You pin the version, can fine-tune fully |
| Cost model | Per token | Per GPU hour, or per token from a host |

"Open" models come with different licences. Some allow any commercial use, others limit it. Read the licence before you build on one.

### What to compare

1. **Quality on your task**, measured on your eval set.
2. **Latency**: time to first token and tokens per second.
3. **Cost** per request: input and output token prices times your typical sizes.
4. **Context window** and how well it actually uses long inputs.
5. **Features**: tool calling, structured output, vision, prompt caching, batch API.
6. **Data and compliance**: where data is processed, retention, certifications.
7. **Reliability**: rate limits, uptime, regional availability.

### Benchmarks, carefully

Public benchmarks (MMLU-style knowledge tests, coding and maths sets, arena rankings) help you build a shortlist. They don't decide: they may not match your task, and some test data has leaked into training sets. The final choice comes from your own evals.

### Small models and routing

A small model can be several times cheaper and faster. Common patterns:

- **Routing**: a classifier or a cheap model sends easy requests to a small model and hard ones to a large one.
- **Cascade**: try the small model first, check confidence or validate the output, and escalate if needed.
- **Distillation**: train a small model on the outputs of a large one for one task.

### Avoiding lock-in

Put model calls behind your own interface or a gateway, keep prompts and evals in your repository, and run your eval set on a second provider from time to time. Switching then takes days, not months.
#pit
Choosing by leaderboard rank :: Benchmarks may not match your task. Test the shortlist on your own evals.
Comparing price per token only :: A model that needs longer prompts or more retries can cost more overall.
Ignoring the licence of an open model :: Some licences limit commercial use. Check before building.
Calling the provider SDK all over the code :: Switching models becomes a rewrite. Wrap calls in one interface.
#iq
How do you choose an LLM for a new feature? :: Shortlist models by features, data rules and price, then compare them on my own eval set for quality, latency and cost per request, and pick the cheapest one that meets the quality bar.
What are the trade-offs between open and closed models? :: Closed models are often strongest and need no infrastructure but send data to a provider and change on their schedule. Open-weight models can run in your network with full control, at the cost of hosting and often slightly lower quality.
Why shouldn't you trust public LLM benchmarks alone? :: They test general skills that may not match your task, rankings shift quickly, and some test data has leaked into training sets. They're good for a shortlist, not a decision.
What is model routing? :: Sending each request to a different model based on difficulty or type, usually small and cheap models for easy requests and a large model for hard ones, to save cost and latency.
How do you avoid vendor lock-in with LLM providers? :: Call models through one internal interface or gateway, keep prompts and eval sets in the repository, avoid provider-only features where possible, and regularly test a second provider.
What is a model cascade? :: Trying a cheap model first, checking the result with validation or a confidence signal, and only calling a stronger model when the first answer isn't good enough.
#take
- Decide with your own evals, not leaderboards.
- Compare quality, latency, cost and data rules.
- Route easy requests to small models.
- One interface for all model calls.
#check
Two models score the same on your evals. One is three times cheaper. What do you pick? || The one higher on a public leaderboard || *The cheaper one, after checking latency and limits || The bigger one, to be safe || Both at random :: Same quality at lower cost wins.
Why might customer data rules push you towards an open-weight model? || Open models are always better || *The data can stay inside your own network || Open models have no licences || They don't need GPUs :: Hosting it yourself keeps data in your control.
#cards
Sending easy requests to small models and hard ones to large models :: Routing
Try a cheap model first and escalate if needed :: Cascade
What decides the final model choice :: Your own eval set
