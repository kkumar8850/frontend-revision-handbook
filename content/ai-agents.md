@@ ae-agents | Tool use and agents
#why
Agents are where most AI products are going, and where most of them break. Interviewers want to know how tool calling works, when an agent is the wrong choice, and how you keep one safe and affordable.
#model
A plain LLM call is someone who can only **talk**. Tool use gives them a **phone and a keyboard**. An agent is that person working in a loop: decide, act, look at the result, decide again, until the job is done.
#body
### How tool calling works

1. You describe the tools: name, purpose and a JSON schema for the arguments.
2. The model answers with a **tool call** instead of text, for example `get_order(order_id="A123")`.
3. **Your code** runs the tool. The model never runs anything itself.
4. You send the result back, and the model continues: another tool call or a final answer.

```python
messages = [{"role": "user", "content": "Where is order A123?"}]
while True:
    reply = llm(messages, tools=TOOLS)
    if not reply.tool_calls:
        break                                   # final answer
    for call in reply.tool_calls:
        result = run_tool(call.name, call.args)  # your code, your checks
        messages.append(tool_result(call.id, result))
```

Clear tool names and descriptions matter as much as the prompt. The model picks tools by reading them.

### Workflow or agent?

| | Workflow | Agent |
|---|---|---|
| Who decides the steps | Your code | The model |
| Predictable | Yes | Less |
| Cost and latency | Known | Can grow with each loop |
| Good for | Known steps: classify, route, extract | Open tasks: research, coding, multi-step support |

Start with the simplest thing that works: one call, then a fixed chain, and an agent only when the steps really can't be known in advance.

### Common patterns

- **Routing**: a cheap model picks which flow or model handles the request.
- **ReAct**: think, act with a tool, observe, repeat.
- **Plan and execute**: write a plan first, then do the steps.
- **Orchestrator and workers**: one agent splits the job and hands parts to sub-agents.
- **Evaluator loop**: one call writes, another checks against criteria, and it repeats until it passes.

### Memory

- **Short-term**: the conversation in the context window. Summarise or trim it as it grows.
- **Long-term**: facts saved to a database or vector store and retrieved when needed.

### MCP

The **Model Context Protocol** is an open standard for connecting AI apps to tools and data. A service exposes its tools once as an MCP server, and any app that supports MCP can use them, instead of a custom integration for each pair.

### Keeping agents safe and under control

- **Least privilege**: give only the tools and permissions the task needs. Read-only by default.
- **Human approval** before actions that send, pay, delete or can't be undone.
- **Limits**: maximum steps, tokens, time and money per task.
- Validate tool arguments in your code, and treat tool results as **untrusted** text.
- **Log every step** with a trace id, so you can replay what the agent did and why.
#pit
Building an agent when a fixed chain would do :: It's slower, costlier and harder to test. Use agents only for open-ended tasks.
Vague tool descriptions :: The model calls the wrong tool or passes bad arguments. Describe purpose, inputs and when to use it.
No step or budget limit :: A confused agent loops and burns money. Cap steps, tokens and time.
Letting the agent act without approval :: Irreversible actions need a human yes and strict permissions.
#iq
How does tool calling work in an LLM API? :: You describe tools with names and JSON schemas. The model returns a structured tool call, your code runs it and sends the result back, and the model continues until it gives a final answer.
What is the difference between an AI workflow and an agent? :: In a workflow your code fixes the steps and the model fills them in. In an agent the model decides which step or tool comes next in a loop. Workflows are more predictable, agents handle open tasks.
What is the ReAct pattern? :: The model alternates between reasoning about what to do, acting with a tool and observing the result, repeating until it can answer.
What is the Model Context Protocol? :: An open standard for exposing tools and data to AI applications. A service is wrapped once as an MCP server and any MCP client can use it.
How do you make an AI agent safe to run in production? :: Least-privilege tools, human approval for risky actions, limits on steps and cost, validation of tool arguments, treating tool output as untrusted, and full tracing of every step.
How do agents keep memory across a long task? :: Short-term memory is the context window, trimmed or summarised as it grows. Long-term memory is stored in a database or vector store and retrieved when relevant.
#take
- The model asks, your code acts.
- Simplest first: call, chain, then agent.
- Least privilege and human approval.
- Cap steps, tokens and money, and trace everything.
#check
In tool calling, who actually executes the tool? || The model provider || The model itself || *Your application code || The user's browser always :: The model only returns the name and arguments.
A support bot always follows the same three steps. What should you build? || A multi-agent system || *A fixed workflow || An autonomous agent with all tools || A fine-tuned model :: Known steps are cheaper and more reliable as a workflow.
#cards
Open standard for connecting AI apps to tools and data :: MCP (Model Context Protocol)
Think, act, observe, repeat :: ReAct
Minimum permissions an agent needs :: Least privilege

@@ ae-mcp | MCP and designing tools for agents
#why
The Model Context Protocol has become the common way to connect AI apps to tools and data, and agent quality depends heavily on tool design. Expect "explain MCP", "how would you expose our API to an agent?" and security questions.
#model
MCP is **USB-C for AI tools**. Before it, every app needed its own cable for every service. With one standard plug, a service is wrapped once as an MCP server and works with any app that speaks MCP.
#body
### How MCP is built

- **Host**: the AI application the user works in, such as a chat app or an IDE.
- **Client**: the part of the host that keeps a connection to one server.
- **Server**: a program that exposes capabilities from a service: a database, GitHub, a calendar.

Messages use JSON-RPC. Servers run locally over **stdio**, or remotely over **Streamable HTTP**. Remote servers usually use OAuth for sign-in.

### What a server exposes

| Primitive | Controlled by | Example |
|---|---|---|
| **Tools** | The model decides to call them | `create_ticket`, `search_orders` |
| **Resources** | The app or user chooses to attach them | A file, a database schema |
| **Prompts** | The user picks them | A "review this PR" template |

### Designing good tools

The model only knows a tool from its name, description and schema, so these are your prompt.

- **Clear names and descriptions**: what it does, when to use it and when not to.
- **Few, task-shaped tools** instead of one per API endpoint. `get_customer_summary` beats five calls the model must chain.
- **Simple arguments** with enums and examples. Avoid deep nesting.
- **Compact results**: return the fields that matter, with ids the model can use in the next call.
- **Helpful errors**: "Order not found. Search by email with search_orders" lets the model recover.
- **Idempotent writes** where possible, so a retry doesn't create two tickets.

### Security

- **Least privilege**: a read-only server by default, scoped tokens, per-user permissions.
- **Confirm risky actions**: the host should ask the user before writes, payments or deletes.
- **Untrusted output**: tool results can contain prompt injection, for example text in a web page or issue.
- **Trust the server source**: a malicious or compromised server can return poisoned tool descriptions. Install only servers you trust and pin versions.
- Combining a tool that reads private data with one that can send data out is the classic exfiltration path. Separate or gate them.

### MCP or plain function calling?

Function calling defines tools inside one app. MCP makes them reusable across apps and teams. For one internal feature, plain tool calling is fine. For tools many agents or clients should use, an MCP server saves repeated work.
#pit
One tool per REST endpoint :: The model must chain many calls and gets confused. Design fewer, task-shaped tools.
Returning huge JSON from tools :: Wastes context and hides the important fields. Return compact results.
Installing any MCP server you find :: Tool descriptions and results can carry injected instructions. Use trusted, pinned servers.
Write tools without confirmation :: The agent can act on a misunderstanding. Ask the user before risky actions.
#iq
What is the Model Context Protocol? :: An open standard for connecting AI applications to external tools and data. A service is exposed once as an MCP server, and any MCP-compatible host can use its tools, resources and prompts.
What are the roles of host, client and server in MCP? :: The host is the AI app the user works in, the client inside it manages a connection to one server, and the server exposes a service's tools, resources and prompts.
What is the difference between MCP tools and resources? :: Tools are actions the model decides to call, such as creating a ticket. Resources are data the app or user attaches as context, such as a file or a schema.
How do you design tools that agents use well? :: Few task-shaped tools with clear names and descriptions, simple typed arguments, compact results with usable ids, helpful error messages and idempotent writes.
What are the security risks of MCP servers? :: Over-broad permissions, prompt injection through tool results, poisoned tool descriptions from untrusted servers, and data exfiltration when a private-data tool is combined with one that sends data out.
When would you use MCP instead of plain function calling? :: When the same tools should work across several apps, agents or teams. For one feature inside one app, plain function calling is simpler.
#take
- Host, client, server over JSON-RPC.
- Tools, resources and prompts.
- Task-shaped tools with clear descriptions.
- Least privilege, confirmation and trusted servers.
#check
In MCP, which primitive does the model decide to call? || Resources || Prompts || *Tools || Hosts :: Resources and prompts are chosen by the app or user.
An agent keeps chaining five API calls to answer one common question. Best fix? || A bigger model || *Add one task-shaped tool that returns the summary || More examples in the prompt || Disable tools :: Fewer, task-shaped tools make agents more reliable.
#cards
Transport for a local MCP server :: stdio
MCP primitive chosen by the user, like a template :: Prompts
Message format used by MCP :: JSON-RPC

@@ ae-multiagent | Multi-agent systems and orchestration
#why
"Would you use one agent or several?" separates people who have built agents from people who have read about them. Interviewers want the patterns, the failure modes and a clear reason before adding more agents.
#model
A multi-agent system is a **small team with a lead**. The lead splits the work, specialists do their part, and the lead puts it together. Like any team, it can do more in parallel, and it can also waste time talking to itself.
#body
### When several agents help

- The task splits into **independent parts** that can run in parallel, such as researching five companies.
- Parts need **different tools, permissions or prompts**, such as a read-only researcher and a writer that can file a ticket.
- One context window can't hold everything, so each sub-agent works with its own focused context.

When none of these is true, one agent with good tools is simpler, cheaper and easier to debug.

### Common patterns

| Pattern | How it works | Good for |
|---|---|---|
| **Orchestrator and workers** | A lead plans, hands sub-tasks to workers, merges results | Research, large code changes |
| **Pipeline** | Fixed sequence of specialised agents | Extract, then check, then write |
| **Router** | A first step picks which agent handles the request | Support with billing, tech and sales flows |
| **Evaluator and optimiser** | One agent produces, another critiques, repeat | Writing, code that must pass checks |
| **Hand-off** | An agent passes the conversation to another with the context | Moving from triage to a specialist |

### What goes wrong

- **Lost context**: a worker gets a vague brief and solves the wrong problem. Write briefs like you would for a colleague: goal, inputs, limits, expected output.
- **Cost explosion**: every agent reads its own context. Several agents can cost many times one agent.
- **Loops and disagreement**: agents pass work back and forth. Cap rounds and give one agent the final say.
- **Error spread**: one wrong fact from a worker is repeated confidently by the lead. Ask workers for sources and check key facts.
- **Hard debugging**: without tracing you can't see who decided what.

### Making it work in production

- Give each agent a narrow role, its own tools and least privilege.
- Pass **structured** results between agents, not free text, so the next step can validate them.
- Keep shared state (task list, findings) in a store, not only in messages.
- Trace every call with a shared trace id, and record tokens and cost per agent.
- Evaluate the whole system end to end, and each agent on its own sub-task.

### Frameworks

LangGraph, CrewAI, AutoGen, the OpenAI Agents SDK and the Claude Agent SDK provide building blocks: graphs of steps, hand-offs, memory and tracing. They speed up building, but the design questions stay the same. Know what the framework does under the hood, because you'll debug it.
#pit
Several agents for a simple task :: More cost, latency and failure points. Start with one agent and good tools.
Vague briefs to sub-agents :: Workers solve the wrong problem. Give goal, inputs, limits and output format.
Free-text hand-offs :: The next agent can't check what it got. Pass structured results.
No cap on rounds between agents :: They loop and burn tokens. Limit rounds and give one agent the final say.
#iq
When should you use multiple agents instead of one? :: When the task splits into independent parts that can run in parallel, when parts need different tools or permissions, or when one context can't hold everything. Otherwise one agent is simpler and cheaper.
What is the orchestrator-worker pattern? :: A lead agent plans the task, sends sub-tasks with clear briefs to worker agents, and combines their results into the final answer.
What are common failure modes of multi-agent systems? :: Workers misunderstanding vague briefs, high token cost, agents looping or disagreeing, errors from one agent spreading through the others, and difficult debugging without tracing.
How should agents pass information to each other? :: As structured results with clear fields and sources, validated by the receiving step, with shared state kept in a store rather than only in messages.
What is the evaluator-optimiser pattern? :: One model produces a result, another checks it against criteria and gives feedback, and the loop repeats until the result passes or a round limit is reached.
What do agent frameworks such as LangGraph provide? :: Building blocks like step graphs, state, hand-offs between agents, memory and tracing. They speed up building but don't remove the need for good design and evaluation.
#take
- One agent first; split only for parallel or different roles.
- Clear briefs and structured hand-offs.
- Cap rounds, track cost per agent.
- Trace everything with one id.
#check
A task has three steps that always run in the same order. What fits best? || A swarm of autonomous agents || *A fixed pipeline or one agent || An evaluator loop with no limit || Five orchestrators :: Fixed steps don't need agents deciding the order.
What's the main reason multi-agent systems cost more? || They use smaller models || *Each agent reads and writes its own context || They don't use tools || They skip caching by law :: Tokens multiply with every agent.
#cards
A lead agent that splits work and merges results :: Orchestrator
One agent produces, another critiques :: Evaluator-optimiser
What to pass between agents instead of free text :: Structured results
