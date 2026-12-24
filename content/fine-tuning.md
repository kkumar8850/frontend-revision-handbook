@@ ae-finetune | Fine-tuning, RAG or prompting?
#why
"Should we fine-tune?" comes up in nearly every AI engineering round. The expected answer is usually "not first", and you should be able to say why and when it does pay off.
#model
Prompting is giving **instructions**. RAG is giving **reference books**. Fine-tuning is **training a habit**. You don't send someone on a training course to learn today's prices: you hand them the price list.
#body
### Pick the lightest tool that works

| Need | Best tool |
|---|---|
| Follow a task, format or tone | Prompting with examples |
| Know private or changing facts | RAG |
| A consistent style or format the prompt can't hold | Fine-tuning |
| The same quality from a smaller, cheaper, faster model | Fine-tuning or distillation |
| A new skill on a narrow task with lots of examples | Fine-tuning |

The usual order is: prompt well, add RAG, build evals, and fine-tune only when the evals show a gap that prompting can't close.

### Kinds of fine-tuning

- **Supervised fine-tuning (SFT)**: train on input and ideal output pairs.
- **Preference tuning** (DPO, RLHF): train on pairs of better and worse answers.
- **Distillation**: a large model creates answers, a small model is trained to copy them.

### Full or parameter-efficient

Full fine-tuning updates all weights: best fit, but needs lots of GPU memory and a full copy of the model per task.

**LoRA** freezes the model and trains small extra matrices added to some layers. It uses far less memory, the adapter is small, and you can keep many adapters for one base model. **QLoRA** does the same on a model quantised to 4 bits, so large models fit on one GPU.

### What it takes

1. **Data**: hundreds to thousands of high-quality, varied examples. Quality matters more than size.
2. A **held-out eval set** that isn't in the training data.
3. Training runs with tracked settings and results.
4. Comparison with the prompted baseline on the same evals.
5. A plan to **retrain** when the base model or the task changes.

### Risks

- **Overfitting**: great on training data, worse on new inputs.
- **Catastrophic forgetting**: the model loses general skills it had before.
- Leaking private or personal data from the training set in answers.
- Lock-in to one base model version.

### Distillation and small models

A common production path: get it working with a large model, log good outputs, then train a small model on them. The small one can be several times cheaper and faster, for one narrow task.
#pit
Fine-tuning to teach facts :: Facts change and the model still mixes them up. Use RAG for knowledge.
Fine-tuning before having evals :: You can't tell whether it helped. Build the eval set first.
Testing on the training data :: Scores look great and mean nothing. Keep a separate test set.
Small, messy datasets :: The model learns the mess. Fewer clean examples beat many poor ones.
#iq
When should you fine-tune an LLM instead of using prompting or RAG? :: When evals show that prompting and RAG can't reach the needed quality, for a consistent style or format, a narrow task with many examples, or to get a smaller, cheaper model to the same quality.
What is LoRA? :: A parameter-efficient fine-tuning method that freezes the base model and trains small low-rank matrices added to some layers. It needs much less memory and produces small adapters.
What is the difference between LoRA and QLoRA? :: QLoRA applies LoRA to a base model that's quantised to 4 bits, so even large models can be fine-tuned on one GPU with little loss in quality.
What is model distillation? :: Training a smaller student model on the outputs of a larger teacher model, so the small model reaches similar quality on a task at lower cost and latency.
What is catastrophic forgetting? :: When fine-tuning on a narrow task makes a model lose general abilities it had before. Mixing in general data and using adapters reduce it.
What do you need before starting a fine-tuning project? :: A clear gap shown by evals, a clean and varied training set, a separate test set, a baseline to beat, and a plan for retraining when the base model changes.
#take
- Prompt, then RAG, then fine-tune.
- RAG for facts, fine-tuning for behaviour.
- LoRA and QLoRA make it cheap.
- No fine-tuning without evals.
#check
The product team wants the bot to know this week's prices. What do you use? || Fine-tuning every week || *RAG over the price data || A higher temperature || A longer system prompt with old prices :: Prices change often, and RAG reads the current data.
What does LoRA train? || All weights of the model || *Small added matrices while the base model stays frozen || Only the tokenizer || The embedding database :: That's why it needs so little memory.
#cards
Training a small model to copy a large one :: Distillation
LoRA on a 4-bit quantised model :: QLoRA
Training on pairs of better and worse answers :: Preference tuning (DPO, RLHF)

@@ ae-data | Dataset engineering and synthetic data
#why
Whether you fine-tune or only evaluate, data quality decides the result. Interviewers ask how much data you need, how you check its quality, and when synthetic data from a stronger model is fine.
#model
A model trained on data is a **cook who learns from your recipes**. Ten clear, varied recipes teach more than a thousand copies of the same messy one, and one wrong recipe repeated many times becomes a habit.
#body
### What you need data for

| Use | Typical size | Notes |
|---|---|---|
| Eval set | 50 to a few hundred cases | Real inputs, expected outputs or criteria |
| Few-shot examples | 2 to 10 | Varied, close to real inputs |
| Supervised fine-tuning | Hundreds to tens of thousands | Quality and variety matter more than size |
| Preference tuning | Pairs of better and worse answers | Clear, consistent judgement |

Start small and measure. If doubling the data barely moves the eval score, more data isn't the fix.

### Quality checks

- **Correctness**: are the outputs actually right? Sample and review by hand.
- **Consistency**: do similar inputs get similar answers and formats?
- **Coverage**: are edge cases, languages, lengths and user types represented?
- **Duplicates**: remove near-duplicates, which overweight some patterns.
- **Leakage**: no test cases inside the training data.
- **Safety and privacy**: no personal data, secrets or harmful content that shouldn't be learned.

### Labelling

Write a **labelling guide** with examples and edge cases. Have two people label the same sample and measure agreement. Low agreement means the task or guide is unclear, and the model will be confused too.

### Synthetic data

A stronger model generates inputs, outputs or both.

| Good for | Watch out for |
|---|---|
| Covering rare cases and languages | Repetitive style and topics |
| Bootstrapping an eval or training set quickly | Errors copied from the generating model |
| Distilling a large model into a small one | Licence terms of the generating model |
| Creating varied paraphrases | Drifting away from real user inputs |

Mix synthetic data with real data, filter it with rules and an LLM judge, and always evaluate on **real** examples.

### Data from production

Logged inputs, user edits, thumbs up or down and escalations are the best source of new eval cases and training data. Get consent where required, remove personal data, and review before use.

### Versioning

Version datasets like code: each eval run and each training run records which dataset version it used, so results can be compared and reproduced.
#pit
Collecting lots of data before measuring :: You may not need it. Start small and watch the eval curve.
Training on synthetic data only :: The model learns the generator's habits and errors. Mix in real data and evaluate on real data.
Test cases leaking into training :: Scores look great and mean nothing. Keep sets separate and deduplicate.
No labelling guide :: Labellers disagree and the model learns noise. Write a guide and measure agreement.
#iq
How much data do you need to fine-tune an LLM? :: Often hundreds to a few thousand high-quality, varied examples for one task. Start small, measure on an eval set, and add data only while scores keep improving.
How do you check the quality of a training dataset? :: Review a sample for correctness, check consistency and coverage of edge cases, remove duplicates, make sure no test data leaked in, and remove personal or harmful content.
When is synthetic data a good idea? :: For covering rare cases, bootstrapping eval or training sets, paraphrasing and distillation, as long as it's filtered, mixed with real data and the model is evaluated on real examples.
What are the risks of synthetic data? :: Repetitive patterns, errors copied from the generating model, drift from real user inputs and licence limits on using a model's outputs.
What is inter-annotator agreement? :: A measure of how often different labellers give the same label to the same item. Low agreement shows the task or labelling guide is unclear.
How can production data improve an AI system? :: Logged failures, user edits and feedback become new eval cases and training examples, after consent checks, removing personal data and human review.
#take
- Quality and variety beat size.
- Check correctness, coverage, duplicates and leakage.
- Synthetic data: filter it, mix it, test on real data.
- Version every dataset.
#check
Doubling your fine-tuning data barely changes the eval score. What does it suggest? || Add ten times more data || *More data isn't the bottleneck; look at quality, task or method || The eval set is too small to matter || Lower the temperature :: Diminishing returns point elsewhere.
What must you always do when using synthetic training data? || Use it alone || *Evaluate the model on real examples || Avoid filtering it || Skip deduplication :: Real data shows whether it actually helped.
#cards
How often labellers give the same label :: Inter-annotator agreement
Training data generated by a stronger model :: Synthetic data
Test cases appearing in training data :: Leakage (contamination)
