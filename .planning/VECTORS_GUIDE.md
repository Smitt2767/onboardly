# Understanding Vectors, Embeddings & pgvector

> A complete guide from zero knowledge to how we use it in Onboardly.

---

## Part 1 — What Is a Vector?

Before touching any database or AI, you need to understand what a vector actually is.

A vector is just a list of numbers. That's it.

```
[0.2, -0.5, 0.8, 0.1, -0.3]
```

This is a vector with 5 numbers. In mathematics it represents a point in 5-dimensional space. You don't need to worry about the math — what matters is what these numbers _mean_ when AI is involved.

---

## Part 2 — What Is an Embedding?

An embedding is what happens when an AI model reads a piece of text and converts it into a vector.

The AI has been trained on enormous amounts of text and has learned that certain words, sentences, and concepts are _related_ to each other. It encodes that understanding into numbers.

For example:

```
"How do I create a branch in Git?"
→ AI converts this to →
[0.21, -0.44, 0.87, 0.12, -0.33, 0.65, ...]  (768 numbers)

"What is the branch naming convention?"
→ AI converts this to →
[0.19, -0.41, 0.84, 0.15, -0.30, 0.63, ...]  (768 numbers)

"What is the weather today?"
→ AI converts this to →
[-0.72, 0.33, -0.11, 0.89, 0.44, -0.28, ...]  (768 numbers)
```

Notice the first two sentences produce very similar numbers. The third produces very different numbers. This is the key insight:

**Texts that mean similar things produce vectors that are close to each other in space.**

The AI model we use (Gemini `gemini-embedding-001`) always produces vectors with exactly 768 numbers. Every piece of text — one word or one thousand words — becomes 768 numbers. This fixed size is what makes them storable and comparable.

---

## Part 3 — What Is Cosine Similarity?

Once you have two vectors, you can measure how similar they are. The most common method is cosine similarity.

The result is always a number between -1 and 1:

- **1.0** = identical meaning
- **0.8+** = very similar meaning
- **0.5** = somewhat related
- **0.0** = completely unrelated
- **-1.0** = opposite meaning

You never need to calculate this yourself. pgvector does it automatically. What matters is that this number is how we find relevant content.

---

## Part 4 — What Is pgvector?

pgvector is a Postgres extension. It adds:

1. A new column type called `vector` that stores a list of floating point numbers
2. Special operators for comparing vectors
3. Indexing strategies that make comparison fast

Without pgvector, storing and comparing vectors in Postgres would require arrays and custom SQL. pgvector makes it first-class.

**Installing it** — Neon has pgvector pre-installed. You just enable it:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

In Drizzle, you do this in a migration file and never think about it again.

---

## Part 5 — Creating a Table with Vector Columns

Here is a basic table with a vector column:

```ts
// Drizzle schema
import { pgTable, text, integer, vector } from 'drizzle-orm/pg-core'

export const documentChunks = pgTable('document_chunks', {
  id: text('id').primaryKey(),
  documentId: text('document_id').notNull(),
  departmentId: text('department_id').notNull(),
  text: text('text').notNull(), // the original text content
  embedding: vector('embedding', {
    dimensions: 768, // must match your embedding model output
  }).notNull(),
  position: integer('position').notNull(),
})
```

The `768` here matches exactly what `gemini-embedding-001` produces. If you use a different model that produces 1536 numbers, you would write `dimensions: 1536`. They must match or the insert will fail.

---

## Part 6 — The HNSW Index

Without an index, comparing your query vector against every stored vector is a full table scan. For 263 chunks that's fine. For 10,000 chunks that's painfully slow.

HNSW (Hierarchical Navigable Small World) is an index type optimised for approximate nearest neighbor search. It builds a graph structure that lets Postgres find the closest vectors without comparing against every single one.

Creating it:

```ts
// In your Drizzle migration
import { sql } from 'drizzle-orm'

await db.execute(sql`
  CREATE INDEX document_chunks_embedding_hnsw_idx
  ON document_chunks
  USING hnsw (embedding vector_cosine_ops)
`)
```

`vector_cosine_ops` means: use cosine similarity as the distance metric. This is the right choice for text embeddings.

After this index exists, similarity searches across millions of rows take milliseconds instead of seconds.

---

## Part 7 — Generating an Embedding

Before you can store anything, you need to call the embedding model to convert text into a vector.

```ts
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function embedText(text: string): Promise<number[]> {
  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_EMBEDDING_MODEL!, // 'gemini-embedding-001'
  })

  const result = await model.embedContent(text)
  return result.embedding.values // array of 768 numbers
}
```

**Batch embedding** — if you have many chunks, call the API once with all of them instead of once per chunk:

```ts
export async function embedBatch(texts: string[]): Promise<number[][]> {
  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_EMBEDDING_MODEL!,
  })

  // Gemini supports batch embedding in one call
  const result = await model.batchEmbedContents({
    requests: texts.map((text) => ({
      model: `models/${process.env.GEMINI_EMBEDDING_MODEL}`,
      content: { parts: [{ text }] },
    })),
  })

  return result.embeddings.map((e) => e.values)
}
```

This is much more efficient than 50 individual API calls when processing a document.

---

## Part 8 — Storing Chunks with Embeddings

Here is the full document processing flow — from raw text to stored embeddings:

```ts
async function processDocument(documentId: string, rawText: string) {
  // Step 1 — Split text into chunks
  const chunks = semanticChunk(rawText, {
    maxTokens: 512,
    overlap: 50,
    splitOn: ['\n\n', '\n# ', '\n## '],
  })
  // Result: array of { text: string, tokenCount: number }

  // Step 2 — Batch embed all chunks
  // We process in groups of 50 to stay within API limits
  const allEmbeddings: number[][] = []

  for (const batch of chunkArray(chunks, 50)) {
    const embeddings = await embedBatch(batch.map((c) => c.text))
    allEmbeddings.push(...embeddings)
  }

  // Step 3 — Store everything
  await db.insert(documentChunks).values(
    chunks.map((chunk, i) => ({
      id: generateId(),
      documentId,
      departmentId: 'dept_frontend_01',
      text: chunk.text,
      embedding: allEmbeddings[i], // the 768 numbers
      position: i,
      tokenCount: chunk.tokenCount,
    })),
  )
}
```

After this runs, each row in `document_chunks` contains both the original text and its vector representation.

---

## Part 9 — Searching with pgvector

This is where the power becomes real. You take a question, embed it, and find the most similar chunks.

```ts
import { sql } from 'drizzle-orm'

async function searchChunks(query: string, departmentId: string, limit: number = 8) {
  // 1. Embed the query
  const queryEmbedding = await embedText(query)

  // 2. Search using pgvector cosine distance operator <=>
  const results = await db.execute(sql`
    SELECT
      id,
      text,
      document_name,
      1 - (embedding <=> ${queryEmbedding}::vector) AS similarity
    FROM document_chunks
    WHERE department_id = ${departmentId}
    ORDER BY embedding <=> ${queryEmbedding}::vector
    LIMIT ${limit}
  `)

  return results.rows
}
```

The `<=>` operator is pgvector's cosine distance operator. `1 - distance = similarity`. Ordering by `<=>` ascending gives you the most similar results first.

**What the results look like:**

```
Query: "how do I create a feature branch?"

Result 1: similarity 0.94 — git-workflow.md chunk 3
  "To create a feature branch, first checkout main and pull..."

Result 2: similarity 0.91 — git-workflow.md chunk 4
  "Branch naming follows the pattern: type/ticket-id-description..."

Result 3: similarity 0.87 — git-workflow.md chunk 1
  "Our team uses Git flow with feature branches for all changes..."

Result 4: similarity 0.61 — react-standards.md chunk 12
  "Component naming follows PascalCase convention..."  ← unrelated

Result 5: similarity 0.58 — typescript-patterns.md chunk 7
  "Generic types help avoid code duplication..."  ← unrelated
```

The first three are clearly relevant. Results 4 and 5 are noise. This is why we re-rank — we drop anything below a similarity threshold (0.80) and keep only the genuinely relevant results.

---

## Part 10 — Re-ranking

Raw vector search returns the top N results by similarity score. But "most similar" is not always "most useful." Re-ranking cleans this up.

```ts
async function rerankChunks(
  chunks: Array<{ text: string; similarity: number }>,
  threshold: number = 0.8,
) {
  return chunks.filter((chunk) => chunk.similarity >= threshold).slice(0, 3) // keep top 3 after threshold filter
}
```

Simple but effective. Drop anything below 0.80 — it's noise. Keep only the top 3 of what remains — the AI doesn't need more context than that. More context = more tokens = slower + more expensive response.

---

## Part 11 — What Is Chunking and Why Does It Matter?

You cannot embed an entire document as one unit. Here is why:

**Problem 1: Context window limits**
Embedding models have a maximum input size. `gemini-embedding-001` handles up to around 2,048 tokens. A 5,000-word document won't fit.

**Problem 2: Retrieval precision**
If you embed the entire `git-workflow.md` as one vector, it represents everything — branching, commits, PRs, hotfixes, all at once. When someone asks about hotfixes, that single vector is "diluted" by all the other content and won't rank highly against a focused question.

**Problem 3: Context passed to AI**
When you retrieve relevant content to pass to the AI, you want to pass targeted, specific sections — not an entire document. Smaller, more precise chunks produce better AI answers.

**Chunking solution:**

Split the document into pieces that each represent one focused topic:

```
git-workflow.md (full document)
↓
Chunk 1: Introduction + why we use branches (180 tokens)
Chunk 2: Branch naming conventions (220 tokens)
Chunk 3: Starting work on a ticket (150 tokens)
Chunk 4: Commit message format (200 tokens)
Chunk 5: Opening a pull request (250 tokens)
Chunk 6: Resolving merge conflicts (190 tokens)
...
```

Each chunk gets its own embedding. When someone asks about PRs, chunk 5 ranks highly. When they ask about commits, chunk 4 ranks highly. Precision increases dramatically.

**Overlap** — chunks overlap slightly (50 tokens) so that a sentence split across two chunk boundaries isn't lost. The end of chunk 4 repeats at the start of chunk 5.

**Semantic chunking** — splitting on natural boundaries (blank lines, headings) rather than fixed token counts produces better chunks than hard cuts at 512 tokens exactly.

---

## Part 12 — How We Use This in Onboardly

We have two separate vector stores serving different purposes:

---

### Store 1 — `document_chunks` (Knowledge Base)

**Purpose:** Powers the AI Tutor chat.

**What gets stored:** Every .md and .txt file the TL uploads. Chunked, embedded, and stored with `departmentId` so an intern only searches their own department's docs.

**When it's used:** Every time an intern sends a message to the AI tutor.

**Flow:**

```
Intern asks: "What is the PR template our team uses?"
↓
Embed the question → 768 numbers
↓
HNSW search in document_chunks WHERE departmentId = 'dept_frontend_01'
↓
Top 8 results by cosine similarity
↓
Re-rank: drop below 0.80 threshold → keep top 3
↓
Pass the 3 chunks as context to Gemini
↓
Gemini answers using ONLY those chunks
↓
"Our PR template requires: a What does this PR do section,
 a How to test section, screenshots for UI changes,
 and a checklist..."
📄 Source: git-workflow.md
```

---

### Store 2 — `skill_chunks` (Skill Content)

**Purpose:** Powers per-intern quiz generation.

**What gets stored:** Each skill's name + description + TL note concatenated into one text. One embedding per skill.

**When it's used:** Every time an intern generates a quiz for a skill.

**Flow:**

```
Priya clicks "Generate My Quiz" for "Git Workflow & Branch Strategy"
↓
Embed skill description → 768 numbers
↓
HNSW search in skill_chunks WHERE skillId = 'skill_001'
↓
Top 3 chunks specific to this skill's content
↓
Also search document_chunks for broader context
↓
Pass combined chunks + Priya's experience level to Gemini
↓
Gemini generates 5 MCQ questions calibrated to Priya's level
using only the team's actual documentation
```

**Why a separate table?** Skill content is tightly focused. Keeping it separate from the broader knowledge base means quiz generation retrieves precisely the skill's content — not accidentally surfacing unrelated documentation.

---

### Lesson Generation (Combined Search)

For lesson generation we combine both stores:

```
skill_chunks top 3  (specific skill content)
+
document_chunks top 3  (broader team context)
↓
Re-rank combined results → keep top 5
↓
Pass to Gemini for lesson generation
```

This gives lessons access to both the specific skill topic and the richer surrounding documentation — producing more complete and team-specific lessons.

---

## Part 13 — Traditional Approach vs Vector Search

### Traditional: Full Document Passed to AI

The simplest approach — concatenate all your documents and pass everything to the AI with every message.

```ts
// Traditional approach
const allDocs = await getAllDocuments(departmentId)
const fullContext = allDocs.join('\n\n') // could be 50,000+ tokens

const response = await gemini.generateContent({
  systemInstruction: `Answer from this documentation:\n${fullContext}`,
  contents: [{ role: 'user', parts: [{ text: userMessage }] }],
})
```

### Vector Search: Only Relevant Chunks

```ts
// Vector search approach
const relevantChunks = await searchChunks(userMessage, departmentId)
const focusedContext = relevantChunks.map((c) => c.text).join('\n\n---\n\n')
// Only 500-1500 tokens instead of 50,000+

const response = await gemini.generateContent({
  systemInstruction: `Answer from this documentation:\n${focusedContext}`,
  contents: [{ role: 'user', parts: [{ text: userMessage }] }],
})
```

---

## Pros and Cons

### Vector Search (RAG) — Pros

**Speed.** Passing 1,000 tokens to the AI is dramatically faster than 50,000. Tutor responses feel instant.

**Cost.** AI models charge per token. 50,000 tokens per message vs 1,000 tokens per message is a 50× cost difference. At scale this is the difference between affordable and expensive.

**Quality.** Counter-intuitively, passing less but more relevant context produces better answers. The AI is not distracted by unrelated content. It focuses on what actually answers the question.

**Scale.** You can have 100 documents, 10,000 chunks, and retrieval is still fast because of the HNSW index. With the full-document approach, adding more docs makes every request slower and more expensive.

**Context window headroom.** Gemini's context window is large but not unlimited. Chunked retrieval means you never hit the limit regardless of how much documentation the TL uploads.

---

### Vector Search (RAG) — Cons

**Complexity.** You need to set up chunking, embedding, pgvector, indexing, and retrieval logic. Full-document approach is 10 lines of code. RAG is 200+ lines across multiple systems.

**Retrieval can fail.** If the intern asks a vague question, the embedding might not match the right chunks. You can get irrelevant results. Full-document approach never has this problem — everything is always in context.

**Chunking quality matters.** Bad chunking (splitting in the middle of a sentence, chunks that are too short) produces bad retrieval. It takes deliberate effort to chunk well.

**Embedding cost.** Every document you upload requires embedding API calls. For 263 chunks that's 6 Gemini API calls (batches of 50). Tiny cost but still a consideration.

**Cold start delay.** When a TL uploads docs, there's a processing delay before the AI tutor can use them. With full-document approach the tutor works immediately after upload.

---

### Full-Document (No Chunking) — When It Makes Sense

For a POC or prototype where the knowledge base is small (under 5 documents, under 20,000 total tokens), passing everything to the AI is perfectly reasonable. It's simpler and works well.

This is exactly what we do in the Onboardly POC — paste all docs into a textarea and send everything with every prompt. No chunking, no embeddings, no pgvector. It validates the AI quality before building the infrastructure.

The chunking and vector search only pays off when:

- You have many documents (5+)
- Documents are large (2,000+ words each)
- Many users are making many requests (cost matters)
- You need fast response times

All of which apply to the production version of Onboardly.

---

## Summary

| Concept           | What it is                                                              |
| ----------------- | ----------------------------------------------------------------------- |
| Vector            | A list of numbers representing meaning                                  |
| Embedding         | Converting text into a vector using an AI model                         |
| Cosine similarity | How close two vectors are (0 = unrelated, 1 = identical meaning)        |
| pgvector          | Postgres extension that stores vectors and makes them searchable        |
| HNSW index        | Fast index for finding the closest vectors without scanning everything  |
| Chunking          | Splitting documents into focused pieces before embedding                |
| RAG               | Retrieve relevant chunks → pass to AI as context → AI answers           |
| Re-ranking        | Filtering retrieved chunks by similarity threshold before passing to AI |

The mental model: embeddings turn meaning into geometry. Similar meanings end up close to each other in 768-dimensional space. pgvector lets you find the nearest neighbors efficiently. RAG uses this to give the AI exactly what it needs to answer a question — no more, no less.
