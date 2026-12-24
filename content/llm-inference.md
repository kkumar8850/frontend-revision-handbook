@@ ae-inference | Inference optimisation: faster and cheaper models
#why
Latency and GPU cost decide whether an AI feature ships. Interview questions cover quantization, the KV cache, batching and speculative decoding, and you should know which one fixes which bottleneck.
#model
Generating text is like a **printer that prints one letter at a time** and must re-read its notes before each letter. You speed it up by keeping the notes handy (KV cache), printing for many people at once (batching), using a lighter printer (quantization), or letting an apprentice draft ahead while the master only checks (speculative decoding).
#body
### Two phases

| Phase | What happens | Limited by |
|---|---|---|
| **Prefill** | The whole prompt is processed at once | Compute |
| **Decode** | Output tokens come one at a time | Memory bandwidth |

Prefill sets **time to first token**. Decode sets **tokens per second**. Different techniques help each.

### The main techniques

| Technique | What it does | Trade-off |
|---|---|---|
| **KV cache** | Keeps keys and values of earlier tokens | Uses a lot of GPU memory |
| **Paged attention** | Stores the KV cache in blocks, like virtual memory | Needs a serving engine that supports it |
| **Continuous batching** | New requests join the running batch | Slightly higher latency for single users |
| **Quantization** | Weights in 8 or 4 bits instead of 16 | Small quality loss, check with evals |
| **Speculative decoding** | A small draft model proposes tokens, the big model checks several at once | Extra complexity, gains depend on acceptance rate |
| **Prefix caching** | Reuses work for repeated prompt starts | Only helps with shared prefixes |
| **FlashAttention** | Exact attention with fewer memory reads | Needs supported hardware and kernels |
| **Distillation** | A smaller model trained to copy a larger one | Training effort, narrower skills |

### Quantization in practice

Common formats include INT8, FP8 and 4-bit methods such as GPTQ, AWQ and GGUF files for llama.cpp. 8-bit is usually close to full quality. 4-bit saves the most memory, with more risk on maths and code. Always compare on your evals.

### Cutting latency at the application level

- **Stream** the answer.
- Ask for **shorter outputs**: output tokens dominate generation time.
- **Parallelise** independent calls.
- Use a **smaller model** for simple steps, and route hard ones to a large model.
- **Cache** repeated prompts and answers.

### Throughput or latency

Larger batches raise throughput and lower cost per token, but each user waits a bit longer. A chat product cares about time to first token. A nightly batch job cares about cost per million tokens. Set the batch size and hardware for the goal.

### Measuring

Track time to first token, tokens per second per user, total throughput, GPU memory use, queue time and cost per 1,000 requests, at the 50th and 95th percentile.
#pit
Quantizing without evals :: Quality can drop on maths or code. Compare before and after on your test set.
Optimising decode when the prompt is the bottleneck :: Long prompts slow prefill. Shorten or cache the prompt.
Maximising batch size for a chat app :: Throughput rises but users wait longer. Balance for latency.
Ignoring output length :: Output tokens are the slowest part. Ask for concise answers.
#iq
What are the prefill and decode phases of LLM inference? :: Prefill processes the whole prompt at once and is compute-bound, setting time to first token. Decode generates one token at a time and is memory-bandwidth-bound, setting tokens per second.
What is speculative decoding? :: A small draft model proposes several next tokens, and the large model checks them in one pass, accepting the ones it agrees with. Output quality stays the same and generation gets faster when most drafts are accepted.
What does quantization do to a model? :: It stores weights with fewer bits, such as 8 or 4 instead of 16, which cuts memory and often speeds up inference, with a small quality loss that should be checked on evals.
What is paged attention? :: A way of storing the KV cache in fixed-size blocks instead of one large chunk per request, which reduces wasted memory and lets a server handle more requests at once.
How do you reduce LLM latency without changing the model? :: Stream output, shorten prompts and answers, cache repeated prefixes and answers, run independent calls in parallel and route simple steps to faster models.
What is the trade-off between throughput and latency in LLM serving? :: Bigger batches use the GPU better and lower cost per token, but each request waits longer, so chat products favour latency and batch jobs favour throughput.
#take
- Prefill sets first-token time, decode sets speed.
- KV cache, batching, quantization, speculative decoding.
- Shorter outputs are the easiest win.
- Measure p50 and p95, with cost.
#check
Users wait a long time before the first word appears, with very long prompts. What helps most? || Speculative decoding || *Shorter or cached prompts (prefill is the bottleneck) || Higher temperature || Longer outputs :: Time to first token comes from processing the prompt.
What does speculative decoding change about the output? || It lowers quality || *Nothing: the large model still checks every token || It makes answers shorter || It removes the KV cache :: It's an exact speed-up when drafts are verified.
#cards
Phase that sets time to first token :: Prefill
A small model drafts, the big model verifies :: Speculative decoding
4-bit format used by llama.cpp :: GGUF

@@ ae-serving | Self-hosting open models and GPU basics
#why
Teams with privacy rules or high volume host their own models. Interviewers ask how you'd serve an open model, which GPU it needs, and when hosting beats paying per token.
#model
Calling an API is **taking a taxi**: no car to maintain, pay per trip. Self-hosting is **owning a car**: cheaper when you drive all day, but you pay for parking, fuel and repairs even when it sits idle.
#body
### API or self-hosted

| Choose an API when | Choose self-hosting when |
|---|---|
| Volume is low or spiky | Volume is high and steady |
| You need the strongest models | An open model meets your quality bar |
| You have no GPU skills on the team | Data must stay in your network |
| Speed to launch matters most | You need full control of versions and fine-tuning |

Compare honestly: GPU hours, idle time, engineers' time, monitoring and redundancy, against token prices at your real volume.

### Serving tools

| Tool | Use |
|---|---|
| **vLLM** | High-throughput serving with paged attention and continuous batching, OpenAI-compatible API |
| **Hugging Face TGI** | Production text generation server |
| **TensorRT-LLM, Triton** | Maximum speed on NVIDIA GPUs |
| **llama.cpp, Ollama** | Local and CPU or laptop use, GGUF quantized models |
| **SGLang** | Fast serving with prefix caching for structured, multi-call workloads |

Most expose an **OpenAI-compatible** endpoint, so your app code barely changes between providers and self-hosting.

### Sizing a GPU

1. Weights: about 2 bytes per parameter in 16-bit, 1 byte in 8-bit, about 0.5 bytes in 4-bit.
2. KV cache: grows with context length, number of layers and concurrent requests.
3. Headroom for activations and the runtime.

A 7B model in 16-bit (about 14 GB) fits on a 24 GB GPU with room for some KV cache. A 70B model in 16-bit (about 140 GB) needs several GPUs, or quantization. Large models are split across GPUs with **tensor parallelism**.

### Running it in production

- Containers on Kubernetes with GPU node pools, or a managed GPU service.
- **Autoscaling** on queue length or GPU use, with warm replicas, because loading weights takes time.
- Health checks, timeouts, request limits and a fallback to an API model.
- Monitoring: time to first token, tokens per second, queue time, GPU memory and errors.
- Version the model and the serving config, and roll out new versions with canaries.

### Local models for developers

Ollama or llama.cpp let developers run small models on a laptop for prototyping, offline work and privacy-sensitive experiments. Results on a small local model don't predict how a large production model behaves, so keep the real evals.
#pit
Comparing GPU price to token price only :: Idle time, engineers and redundancy cost money too. Compare total cost at real volume.
Sizing by weights alone :: The KV cache for long contexts and many users can exceed the weights. Leave headroom.
Scaling to zero for a chat product :: Loading weights makes the first request very slow. Keep warm replicas.
Assuming a laptop model behaves like production :: Small local models differ a lot. Evaluate on the real model.
#iq
When is self-hosting an LLM cheaper than using an API? :: When usage is high and steady enough to keep GPUs busy and an open model meets the quality bar, after counting idle time, engineering time, monitoring and redundancy.
What is vLLM? :: An open-source LLM serving engine that uses paged attention and continuous batching for high throughput, with an OpenAI-compatible API.
How do you estimate the GPU memory needed to serve a model? :: Weights at about 2 bytes per parameter in 16-bit, 1 in 8-bit and 0.5 in 4-bit, plus the KV cache for the expected context length and concurrent requests, plus headroom.
What is tensor parallelism? :: Splitting each layer's weights across several GPUs so they compute parts of the same operation together, which lets a model too large for one GPU be served.
What are Ollama and llama.cpp used for? :: Running quantized open models locally on laptops or CPUs, mainly for prototyping, offline work and privacy-sensitive experiments.
How do you autoscale self-hosted model servers? :: Scale on queue length or GPU utilisation, keep warm replicas because loading weights is slow, and fall back to an API model when capacity runs out.
#take
- API for spiky volume, self-host for steady volume or data rules.
- vLLM and an OpenAI-compatible API.
- Weights plus KV cache plus headroom.
- Warm replicas, canaries and a fallback.
#check
Which tool suits running a small quantized model on a developer laptop? || TensorRT-LLM on a cluster || *Ollama or llama.cpp || A managed API only || Triton with 8 GPUs :: They run GGUF models locally.
A 70B model in 16-bit doesn't fit on one 80 GB GPU. What are the options? || Raise temperature || *Quantize it or split it across GPUs with tensor parallelism || Use a longer context || Remove the KV cache :: About 140 GB of weights needs more memory than one GPU.
#cards
Splitting each layer across several GPUs :: Tensor parallelism
API shape most serving engines copy :: OpenAI-compatible API
Why chat servers keep warm replicas :: Loading model weights takes a long time
