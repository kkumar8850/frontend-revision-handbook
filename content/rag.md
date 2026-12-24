@@ ae-embed | Embeddings and vector databases
#why
Search, recommendations and RAG all rest on embeddings. Expect "what is an embedding?", "cosine or dot product?" and "how does a vector database find neighbours so fast?".
#model
An embedding puts every text on a **map of meaning**. Texts about the same thing land close together, even when they share no words. "Car" and "automobile" are neighbours. "Car" and "carpet" are far apart.
#body
### What an embedding is

An **embedding model** turns a text (or an image) into a list of numbers, a **vector**, often with a few hundred to a few thousand numbers. Similar meaning gives similar vectors. You compare vectors with a distance measure:

| Measure | Idea | Note |
|---|---|---|
| **Cosine similarity** | Angle between vectors | Ignores length. Most common for text |
| **Dot product** | Angle and length | Same as cosine when vectors are normalised |
| **Euclidean (L2)** | Straight-line distance | Common for images |

Use the measure the embedding model was trained for, and the **same model** for documents and queries. Vectors from two different models can't be compared.

### Semantic search in four steps

1. Split documents into chunks and embed each chunk.
2. Store the vectors with the text and metadata.
3. Embed the user's query with the same model.
4. Return the chunks whose vectors are nearest to it.

### Why a vector database

Comparing a query with every vector is exact but slow for millions of vectors. Vector databases use **approximate nearest neighbour (ANN)** indexes: a little accuracy for a lot of speed.

| Index | How it works | Trade-off |
|---|---|---|
| **Flat** | Compare with everything | Exact, slow at scale |
| **HNSW** | A layered graph you walk towards the nearest points | Fast and accurate, uses a lot of memory |
| **IVF** | Cluster vectors, only search the closest clusters | Less memory, tune how many clusters to search |
| **Quantisation (PQ)** | Store compressed vectors | Much smaller, a bit less accurate |

Options range from **pgvector** in Postgres (fine for millions of vectors, and you keep one database) to dedicated stores such as Pinecone, Weaviate, Qdrant or Milvus, and libraries such as FAISS.

### Hybrid search

Embeddings are good at meaning but weak at exact terms: an error code, a product id, a person's name. **Keyword search** (BM25) is the opposite. **Hybrid search** runs both and merges the results, for example with reciprocal rank fusion. It's the usual answer when someone asks how to improve retrieval.

### Metadata filters

Store fields such as tenant, language, date or access level with each vector and filter on them. In a multi-tenant app this is also a **security** rule: a user must never get another customer's chunks.
#py Cosine similarity by hand
import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))

# Tiny made-up "embeddings": [about cars, about money, about food]
docs = {
    "How to change a car tyre":  [0.9, 0.1, 0.0],
    "Best car loan interest":    [0.6, 0.8, 0.0],
    "Paneer butter masala":      [0.0, 0.1, 0.95],
}
query = [0.8, 0.5, 0.0]   # "cheap way to buy a vehicle"

for text, vec in sorted(docs.items(), key=lambda d: -cosine(query, d[1])):
    print(f"{cosine(query, vec):.2f}  {text}")
#pit
Embedding queries with a different model than documents :: The vectors live on different maps, so results are random. Re-embed everything when you change the model.
Pure vector search for ids and codes :: Embeddings blur exact strings. Add keyword search.
No tenant filter :: One customer can retrieve another customer's data. Filter on every query.
Assuming the nearest chunk is the right answer :: Nearest only means most similar. It may not contain the answer at all.
#iq
What is an embedding? :: A vector of numbers that represents the meaning of a text or image, produced by an embedding model, so that similar meanings are close together.
What is cosine similarity? :: A measure of how close two vectors point in the same direction, from -1 to 1, ignoring their length. It's the usual way to compare text embeddings.
Why use approximate nearest neighbour search? :: Exact search compares the query with every vector, which is too slow for millions. ANN indexes such as HNSW or IVF find almost the same neighbours much faster.
How does an HNSW index work? :: It builds a graph in layers. The top layers have few, long links for big jumps, the lower layers have many short links. A search starts at the top and moves greedily closer at each layer.
What is hybrid search and why use it? :: Combining keyword search such as BM25 with vector search and merging the results. Vectors catch meaning, keywords catch exact terms such as error codes and names.
When is pgvector enough instead of a dedicated vector database? :: When you have up to a few million vectors and already use Postgres. You keep one system with joins, transactions and backups. Very large scale or heavy filtering at high traffic may need a dedicated store.
#take
- Same model for documents and queries.
- Cosine for text, ANN for speed.
- Hybrid search for exact terms.
- Filter by tenant on every query.
#check
Users search for an error code like "E1043" and vector search returns unrelated pages. Best fix? || A bigger embedding model || *Add keyword search and merge the results || Lower the temperature || Use Euclidean distance :: Keyword search matches exact strings that embeddings blur.
You switch to a new embedding model. What must you do? || Nothing || Only embed new documents with it || *Re-embed all documents with the new model || Change the distance measure :: Old and new vectors can't be compared.
#cards
A popular graph-based ANN index :: HNSW
Postgres extension for vectors :: pgvector
Classic keyword ranking used in hybrid search :: BM25

@@ ae-rag | Retrieval-augmented generation (RAG)
#why
RAG is the most common AI system design question: "Build a chatbot over our documents." You need the pipeline, the chunking choices and, above all, how you'd find out why an answer was wrong.
#model
RAG is an **open-book exam**. The model doesn't need to know your company's documents. You find the right pages, put them on the desk, and it answers from them.
#body
### Why RAG

The model doesn't know your private or recent data, and fine-tuning facts into it is expensive and hard to update. RAG adds the relevant text to the prompt at question time. It's cheaper, always up to date, and lets you show **sources**.

### The pipeline

**Indexing (offline)**

1. Load documents: PDFs, wiki pages, tickets.
2. Clean and **chunk** them.
3. Embed each chunk and store it with metadata.

**Answering (online)**

1. Optionally rewrite the question, for example to resolve "what about the second one?" from chat history.
2. **Retrieve** the top chunks, often with hybrid search.
3. **Re-rank** them with a cross-encoder or a re-ranking model and keep the best few.
4. Put them in the prompt with the question and the rule "answer only from these sources, and say if the answer isn't there".
5. Return the answer with **citations**.

### Chunking

| Choice | Too small | Too large |
|---|---|---|
| Chunk size | Missing context, a fact cut in half | Many topics in one chunk, wasted tokens |

Good defaults: split along headings and paragraphs, a few hundred tokens per chunk, a small **overlap** between chunks, and keep the title and section name in each chunk. Tables and code need their own handling.

### When the answer is wrong, find which step failed

| Symptom | Likely cause | Fix |
|---|---|---|
| The right chunk wasn't retrieved | Retrieval | Hybrid search, better chunks, query rewriting, more results before re-ranking |
| It was retrieved but cut off | Too few chunks kept | Re-rank, raise the limit |
| It was in the prompt, the answer still wrong | Generation | Clearer instructions, better model, put the best chunk first |
| The documents themselves are wrong or old | Data | Fix the source, add dates and versions |

Measure retrieval and generation **separately**. Retrieval: is the right chunk in the top k (recall@k, MRR)? Generation: is the answer **faithful** to the sources and does it answer the question?

### Beyond basic RAG

- **Agentic RAG**: the model decides when and what to search, and may search several times.
- **Graph RAG**: build a graph of entities and links for questions about relationships across many documents.
- **Long context instead of RAG**: for a few documents, putting everything in the prompt can be simpler. RAG wins on large, changing collections, on cost and on access control.

### Access control

Index permissions with each chunk and filter retrieval by the user's rights. Otherwise RAG becomes a way to read documents the user was never allowed to open.
#pit
Blaming the model for every wrong answer :: Check first whether the right chunk was retrieved. Most RAG failures are retrieval failures.
Fixed-size chunks that cut tables and sentences :: Split on structure, keep headings, add overlap.
No "I don't know" rule :: The model fills gaps with plausible inventions. Tell it to say when the sources don't answer.
Ignoring permissions in the index :: Users can get answers from documents they can't open.
#iq
What is retrieval-augmented generation? :: A pattern where you search your own data for text relevant to the question and add it to the prompt, so the model answers from those sources instead of from memory.
Why choose RAG over fine-tuning to add company knowledge? :: RAG is cheaper, updates as soon as a document changes, can show sources and can respect access rights. Fine-tuning is better for teaching a style or format than facts.
How do you choose a chunk size for RAG? :: Split along the document's structure, aim for a few hundred tokens with some overlap, keep headings in each chunk, then test on real questions and compare retrieval scores.
What does a re-ranker do in a RAG pipeline? :: It scores each retrieved chunk together with the question, which is slower but more accurate than vector distance, and keeps only the best few for the prompt.
How do you debug a RAG system that gives a wrong answer? :: Check whether the right chunk was retrieved, whether it reached the prompt, and whether the model used it. Then fix the failing step: retrieval, ranking, the prompt or the data.
How do you evaluate a RAG system? :: Retrieval with recall at k and MRR on questions with known source chunks, and generation with faithfulness to the sources and answer relevance, using a labelled test set and an LLM judge checked against human ratings.
#take
- Retrieve, re-rank, then generate with sources.
- Chunk by structure, with overlap.
- Debug retrieval before blaming the model.
- Filter by permissions in the index.
#check
The correct paragraph is never in the top 5 results. Which step should you fix first? || The prompt wording || The model temperature || *Retrieval: chunking, hybrid search or query rewriting || The output format :: If the right text never reaches the prompt, no model can use it.
What does "faithfulness" measure in RAG evaluation? || How fast the answer is || *Whether the answer is supported by the retrieved sources || How many sources were used || Whether the user liked it :: An answer can sound good and still not come from the sources.
#cards
A slower, more accurate second scoring step after retrieval :: Re-ranking
Share of questions where the right chunk is in the top k :: Recall@k
Letting the model decide when and what to search :: Agentic RAG

@@ ae-ragadv | Advanced RAG: query rewriting, re-ranking and graph RAG
#why
Basic RAG is the starting point in an interview. The follow-up is "the answers are still bad, what next?". Knowing the advanced techniques, and which failure each one fixes, is what makes a senior answer.
#model
Basic RAG is asking a **librarian** one exact question. Advanced RAG is a librarian who first asks what you really mean, searches several shelves, checks the books before handing them over, and goes back for more when the first book isn't enough.
#body
### Fix the query

| Technique | What it does | Fixes |
|---|---|---|
| **Query rewriting** | An LLM rewrites the question using chat history | "What about the second one?" has no meaning alone |
| **Multi-query** | Generate several versions of the question and merge results | One wording misses relevant chunks |
| **HyDE** | Write a hypothetical answer and search with its embedding | Short questions that look nothing like the documents |
| **Decomposition** | Split a complex question into sub-questions | "Compare the 2024 and 2025 policies" |

### Fix retrieval

- **Hybrid search** with BM25 and vectors, merged with reciprocal rank fusion.
- **Metadata filters**: date, product, language, access level.
- **Re-ranking** with a cross-encoder: retrieve 50, keep the best 5.
- **Parent-child chunks**: search small chunks for precision, but send the larger parent section for context.
- **Contextual chunks**: add a short line describing the document and section to each chunk before embedding.

### Fix multi-step questions

- **Agentic RAG**: the model decides whether to search, what to search for and whether it has enough, and can search several times.
- **Multi-hop retrieval**: use the answer from the first search to form the second ("Who manages the team that owns service X?").

### Graph RAG

Build a knowledge graph of entities and relations from the documents, often with an LLM. Questions about relationships, or summaries across a whole collection ("what are the main themes in all incident reports?"), work better over the graph than over isolated chunks. It costs more to build and keep current, so use it where those questions really matter.

### Evaluate each step

| Step | Metric |
|---|---|
| Retrieval | Recall at k, MRR, precision of the context |
| Generation | Faithfulness to the context, answer relevance |
| End to end | Correctness on a labelled set, user feedback |

Frameworks such as RAGAS compute many of these with LLM judges. Check a sample by hand before trusting them.

### Long context or RAG?

With million-token windows, you can sometimes put everything in the prompt. RAG still wins on cost, latency, frequently changing data, access control and showing sources. Many systems combine them: retrieve generously, then let a long-context model read more than five chunks.
#pit
Adding every advanced technique at once :: Each adds cost and latency. Measure which step fails, then fix that step.
HyDE for exact lookups :: A made-up answer can drift from exact terms like ids. Use keyword search there.
Graph RAG for simple fact questions :: It's expensive to build and maintain. Use it for relationship and collection-wide questions.
Trusting automatic RAG scores blindly :: LLM-judged metrics can be wrong. Check a sample by hand.
#iq
What is query rewriting in RAG? :: Using an LLM to turn the user's message into a standalone search query, for example by resolving references to earlier turns, so retrieval finds the right chunks.
What is HyDE? :: Hypothetical document embeddings: the model writes a plausible answer to the question, and the system searches with the embedding of that answer, which often matches documents better than a short question.
What are parent-child chunks? :: Small chunks are embedded and searched for precision, but the larger parent section they belong to is sent to the model, so it gets enough surrounding context.
When is graph RAG better than vector RAG? :: For questions about relationships between entities or summaries across a whole collection, where isolated chunks don't hold the answer. It costs more to build and update.
What is agentic RAG? :: A setup where the model decides when to retrieve, what to search for and whether it has enough information, and can run several searches before answering.
Does a long context window make RAG unnecessary? :: No. RAG is still cheaper and faster, handles changing data and access control, and gives sources. Long context helps by letting the model read more retrieved text.
#take
- Fix the query, then retrieval, then generation.
- Retrieve many, re-rank, keep few.
- Graph RAG for relationship questions.
- Measure each step before adding techniques.
#check
Users ask follow-up questions like "and the second one?". Which technique helps first? || HyDE || *Query rewriting with chat history || Graph RAG || Fine-tuning :: The follow-up needs to become a standalone query.
Which question suits graph RAG best? || What's the refund window? || *Which teams depend on services owned by Priya's group? || What's the office address? || How do I reset my password? :: It's about relationships across many documents.
#cards
Searching with the embedding of a made-up answer :: HyDE
Search small chunks, send the larger section :: Parent-child chunks
A popular framework for RAG evaluation metrics :: RAGAS
