@@ ae-prompt | Prompt engineering and structured output
#why
Most AI features are a good prompt plus good plumbing. Interviewers ask how you design a prompt, how you get reliable JSON back, and how you know a change made it better.
#model
Write the prompt like a brief for a **smart new colleague** on their first day: who they are, what the task is, what good looks like, what to do when unsure, and the exact format you need back.
#body
### Parts of a good prompt

| Part | Example |
|---|---|
| **Role and context** | "You answer support emails for a bank's credit card team." |
| **Task** | "Classify the email and draft a reply." |
| **Rules** | "Never promise a refund. If the email mentions fraud, set urgent to true." |
| **Examples** | Two or three input and output pairs |
| **Output format** | A JSON schema or a fixed template |
| **Way out** | "If the email isn't about cards, return category: other." |

The **system prompt** holds the stable rules and persona. The **user message** holds the request for this call. Keep user data clearly separated, for example inside tags such as `<email>…</email>`, so the model doesn't confuse data with instructions.

### Techniques

- **Zero-shot**: instructions only. Fine for simple, clear tasks.
- **Few-shot**: add examples. The best way to show tone, format and edge cases. Use varied examples, or the model copies one pattern.
- **Step-by-step reasoning**: ask the model to think before it answers, or use a model with built-in reasoning. It helps maths, logic and multi-step tasks, and costs more tokens and time.
- **Prompt chaining**: split a big job into steps, such as extract, then check, then write. Each step is easier to test.
- **Prefill or format hints**: start the answer for the model, for example with `{`, so it continues in the format.

### Getting structured output

Parsing free text with regex breaks. Better options, from weak to strong:

1. Ask for JSON in the prompt and validate it.
2. **JSON mode**: the API guarantees valid JSON, but not your fields.
3. **Structured outputs or tool calling with a schema**: the API forces the answer to match a JSON schema.

Always validate anyway, for example with Pydantic or Zod, and retry once with the error message if it fails.

```python
from pydantic import BaseModel

class Ticket(BaseModel):
    category: str      # "billing", "fraud", "other"
    urgent: bool
    summary: str

ticket = Ticket.model_validate_json(llm_output)   # raises if fields are wrong
```

### Treat prompts like code

- Keep prompts in **version control**, not pasted in a dashboard.
- Keep a **test set** of real inputs with expected results, and run it on every change.
- Change one thing at a time and compare scores, not single examples.
- Note which model version a prompt was tuned for. A new model can change behaviour.
#pit
Testing a prompt on two examples :: It feels better but may be worse elsewhere. Run a fixed test set and compare scores.
Mixing instructions and user data :: Text inside an email can look like a command. Put data in tags and say it's data.
Only saying what not to do :: Say what to do instead. "Write in plain English" beats "don't use jargon".
Trusting JSON from the model :: Validate against a schema and handle failures, even with JSON mode.
#iq
What is few-shot prompting? :: Putting a few example inputs and outputs in the prompt so the model copies the format, tone and edge-case handling. The examples should be varied and match real inputs.
What is the difference between a system prompt and a user message? :: The system prompt sets lasting rules, role and format for the whole conversation. The user message carries the request and data for this turn.
How do you get reliable JSON out of an LLM? :: Use the API's structured output or tool calling with a JSON schema, validate the result with a library such as Pydantic, and retry with the validation error if it fails.
When does step-by-step reasoning help a model? :: On tasks with several steps, such as maths, logic, planning or code. It costs more tokens and latency, so simple classification doesn't need it.
How do you know a prompt change is an improvement? :: Run the old and new prompt on the same test set of real cases and compare the scores, including edge cases. One good example proves nothing.
What is prompt chaining? :: Splitting a task into several smaller calls, where each output feeds the next, such as extract, then verify, then write. Each step is simpler, testable and can use a cheaper model.
#take
- Role, task, rules, examples, format, a way out.
- Separate instructions from data.
- Schemas and validation for structured output.
- Version prompts and test them on a fixed set.
#check
Your model sometimes returns JSON with a missing field. What's the most reliable fix? || Ask more politely || Raise the temperature || *Use structured output with a schema and validate the result || Parse it with a regex :: The API enforces the schema, and validation catches the rest.
Why put a customer's email inside tags in the prompt? || It saves tokens || *So the model treats it as data, not as instructions || Tags make the model faster || It's required by every API :: Clear separation reduces confusion and prompt injection.
#cards
Examples of input and output inside a prompt :: Few-shot prompting
Splitting one task into several LLM calls :: Prompt chaining
A Python library often used to validate LLM JSON :: Pydantic

@@ ae-context | Context engineering and memory
#why
As apps grow, the prompt is no longer one string but an assembled context: instructions, history, retrieved documents, tool results and memory. Interviewers ask how you decide what goes in, how you keep it within limits, and how a chat "remembers" a user.
#model
The context window is a **desk**. Everything the model needs must be on it right now, and the desk is small. Context engineering is deciding what goes on the desk, in what order, and what goes back in the drawer.
#body
### What goes into the context

| Part | Example | Changes how often |
|---|---|---|
| System instructions | Role, rules, format | Rarely |
| Tool definitions | Names and schemas | Rarely |
| Long-term memory | "Prefers Hindi, vegetarian" | Sometimes |
| Retrieved documents | Top chunks for this question | Every turn |
| Conversation history | Recent turns, or a summary | Every turn |
| Current request | The user's message | Every turn |

Put the stable parts first and the changing parts last. That order makes **prompt caching** work, because providers cache the longest unchanged prefix.

### Keeping the context small

- **Trim** old turns, or **summarise** them into a short running summary.
- Retrieve only the few most relevant chunks, after re-ranking.
- Shorten tool results: return the fields the model needs, not a whole API response.
- Remove duplicates and boilerplate from documents.

More context isn't always better. Irrelevant text distracts the model, and facts in the middle of a long input are used less reliably.

### Memory

The model has no memory between calls. Apps add it:

| Kind | How | Example |
|---|---|---|
| **Short-term** | Recent messages in the context | The last 10 turns |
| **Summary** | A running summary of older turns | "User is planning a Goa trip in March" |
| **Long-term** | Facts saved to a database or vector store, retrieved when relevant | Preferences, past orders |

Long-term memory needs rules: what may be saved, how users can see and delete it, and how stale facts get corrected. Never store secrets or sensitive data without a clear reason.

### Conversation state in production

- Store messages server-side with a conversation id.
- Count tokens before each call, and trim to a budget.
- Version the prompt template, so old conversations keep working after a change.
- For agents, keep a scratchpad or task list outside the context and add only what the next step needs.
#pit
Sending the whole history every time :: Costs grow with every turn and the window fills. Trim or summarise.
Putting changing data before stable instructions :: Prompt caching stops working. Stable first, changing last.
Dumping full API responses into the prompt :: Wastes tokens and distracts the model. Pass only the needed fields.
Long-term memory with no way to delete :: Users can't fix wrong or private facts. Make memory visible and editable.
#iq
What is context engineering? :: Deciding what information goes into the model's context for each call, such as instructions, history, retrieved documents, tool results and memory, and how to order and trim it within the token budget.
How do you handle conversations longer than the context window? :: Keep recent turns, summarise older ones into a running summary, retrieve relevant past facts from long-term memory, and count tokens before each call to stay within a budget.
How do chat applications give an LLM memory? :: Short-term memory is recent messages resent in the context, a running summary covers older turns, and long-term memory stores facts in a database or vector store and retrieves them when relevant.
Why does the order of content in a prompt matter for cost? :: Providers cache the longest unchanged prefix, so stable content like instructions and tool definitions should come first and changing content last to get cheaper, faster cached calls.
Why can adding more context make answers worse? :: Irrelevant text distracts the model, facts in the middle of long inputs are used less reliably, and the cost and latency go up.
What rules should long-term memory in an AI app follow? :: Save only useful, non-sensitive facts, let users see, correct and delete them, expire or update stale facts, and keep memory per user so it never leaks across accounts.
#take
- The context is a small desk: choose what goes on it.
- Stable parts first, changing parts last.
- Trim, summarise and retrieve instead of sending everything.
- Memory needs rules for saving and deleting.
#check
Why place the system prompt and tool definitions before the chat history? || The model reads backwards || *So prompt caching can reuse the unchanged prefix || It's required by every API || It reduces hallucination to zero :: Caching works on the longest unchanged start.
A support chat has 200 turns and the window is full. What's the best fix? || Start a new chat silently || *Summarise older turns and keep recent ones || Raise max tokens || Remove the system prompt :: A summary keeps the key facts in fewer tokens.
#cards
Deciding what goes into each model call :: Context engineering
Memory stored in a database and retrieved when relevant :: Long-term memory
Order that makes prompt caching work :: Stable content first, changing content last
