# blog-agent-llm

A single-agent LangGraph application. One blog title goes in; a visible
four-node AI pipeline (**Plan → Write → Illustrate → Compose**) produces a
complete blog post, streamed live to the frontend.

This is plain **JavaScript** (no TypeScript) — JSX for components, plain
`.js` for everything else, ES modules throughout.

## Architecture

```
User
 │
 ▼
React Frontend
 │  app/layout.jsx → ShellClient (sidebar + AgentContext)
 │  app/page.jsx    (composer + pipeline + result, via useAgent())
 │
 ▼
POST /api/blog/generate  (app/api/blog/generate/route.js)
 │
 ▼
runBlogAgent()  (backend/agent/orchestrator/runBlogAgent.js)
 │
 ▼
LangGraph StateGraph  (backend/agent/graph/blogGraph.js)
 │
 ├── plan         (LLM, JSON output: subtitle/tone/tags/sections)
 ├── write         ─┐  fan-out via Send() — both run off Plan's output
 ├── illustrate    ─┘  (write needs sections; illustrate only needs tone)
 └── compose       (pure arithmetic, no LLM call — word count + reading time)
 │
 ▼
Final BlogState ──saved to Neon (backend/db)──▶ id attached to the
 │                                                "final" SSE event
 ▼
Streamed as SSE ──▶ frontend renders progressively, then ShellClient
                     prepends the new entry into the sidebar's history list
```

The graph is a real `StateGraph` with **conditional edges**, not a fixed
linear chain:

- `plan → (conditional)` — if Plan fails to produce usable sections, the
  graph routes straight to `END` instead of continuing with bad input.
- `plan → write` and `plan → illustrate` — dispatched together via
  `Send`, since Illustrate only depends on `title`/`tone` (not on the
  written body), so it doesn't need to wait on Write.
- Both branches converge on `compose`, which only runs once **both**
  `markdown` and `palette` exist on the shared state.

### Frontend shell

`app/layout.jsx` wraps every route in `ShellClient` (`components/shellClient.jsx`),
which owns the single `useBlogAgent()` instance for the whole app and exposes
it via `useAgent()` (React context) so `app/page.jsx` never prop-drills it.
`ShellClient` also renders the persistent `HistoryPanel` sidebar
(collapsible, state kept in `localStorage`) alongside `{children}`, so the
sidebar is visible on every route and scrolls independently of the page
content (the outer shell is pinned to `h-screen`/`overflow-hidden`; the
sidebar and the main content each own their own scroll region).

History items are real links to `/history/[id]` (`app/history/[id]/page.jsx`,
a Server Component that reads straight from the DB via `getGenerationById`)
— bookmarkable, refreshable, and back/forward-button friendly. The active
item is derived from the current pathname via `usePathname()`, not from
client state. While a generation is running, the sidebar locks (every item
becomes non-interactive) so you can't navigate away mid-stream and have the
view silently overwritten when the run finishes.

When a generation finishes, `ShellClient` reads the `{ id, state }` returned
by `generate()` and pushes it straight into the sidebar via an imperative
`addItem()` ref call, so the new entry appears immediately without an
`/api/history` refetch.

## Project layout

```
backend/
  agent/
    state/blogState.js        Shared state (Annotation.Root) + trace helper
    prompts/                  One prompt builder per node
    nodes/                    planNode, writeNode, illustrateNode, composeNode
    graph/blogGraph.js        The StateGraph wiring (conditional edges, Send fan-out)
    orchestrator/runBlogAgent.js   Streams the graph, normalizes events for SSE
  llm/
    groq.js                   Only file that touches the Groq SDK
    modelFactory.js            getModel("plan"|"write"|"illustrate")
  utils/
    extractJson.js              Pulls JSON out of messy LLM text
    readingTime.js              Word count + reading time (pure math)
    sanitizeHtml.js              Strips scripts/handlers from exported HTML
  api/
    generateBlog.js             Builds the SSE ReadableStream, saves to DB on completion
  db/
    schema.js                   Drizzle table: one row per completed generation
    queries.js                  saveGeneration / getAllGenerations / getGenerationById
    client.js                   Neon + Drizzle client (requires DATABASE_URL)

app/
  layout.jsx                    Wraps every route in ShellClient
  page.jsx                      Composer + pipeline + result; reads useAgent()
  globals.css                   Design tokens (ink/paper terminal console)
  history/[id]/page.jsx         Server Component — one saved post, real URL
  history/[id]/not-found.jsx    Styled 404 for a deleted/invalid id
  api/blog/generate/route.js    Next.js Route Handler (POST), returns SSE
  api/history/route.js          GET — list all generations (summary fields)
  api/history/[id]/route.js     GET — one full generation (includes markdown)

components/
  shellClient.jsx     ShellClient (app shell + AgentContext) + useAgent() hook
  runtime/   PromptBar, PipelineStatus, NodeCard
  history/   HistoryPanel (persistent collapsible sidebar), HistoryItem
  output/    HeroImage, TagList, BlogContent, ExportActions

hooks/
  useBlogAgent.js               All client orchestration: fetch + SSE parsing +
                                 pipeline state

types/
  blog.js                       JSDoc typedefs only (no runtime code)
```

## Setup

```bash
npm install
cp .env.example .env.local
# edit .env.local — set GROQ_API_KEY (console.groq.com) and DATABASE_URL
# (a Neon Postgres connection string; required — backend/db/client.js
# throws on startup if it's missing)
npm run dev
```

Visit `http://localhost:3000`, type a title like **"The Future of AI
Agents"**, and run the agent. Past generations persist to Postgres and
appear in the sidebar — click any entry to open it at its own
`/history/[id]` URL.

## Notes on the spec

- **Illustrate calls two things in parallel**: a Groq LLM call for the
  3-color hex palette + eyebrow label, and `backend/llm/fal.js` (fal.ai's
  `nano-banana-2` model) for an actual hero image. `generateImage()` never
  throws — missing `FAL_API_KEY`, billing errors, or any failure all
  resolve to `null`, and `HeroImage.jsx` falls back to a CSS gradient
  built from the palette when there's no image. Image generation is
  optional; the palette/eyebrow LLM call is not.
- **Compose makes no LLM call.** It's pure arithmetic
  (`backend/utils/readingTime.js`) over the markdown Write produced.
- **Backend owns everything AI-related** — LangGraph, LangChain, prompts,
  Zod validation, JSON extraction. The frontend only fetches, parses SSE,
  and renders; `hooks/useBlogAgent.js` is the one file that knows the API
  shape, and no component below it touches the network.
- **Streaming**: the orchestrator emits `{type: "node", ...}` events as
  each node finishes (or errors), then a final `{type: "final", state}`
  with the complete `BlogState`. `PipelineStatus`/`NodeCard` render that
  live as a literal monospace build log.
- **Title length** is capped at 200 characters, enforced in both
  `app/api/blog/generate/route.js` (the real boundary) and
  `components/runtime/PromptBar.jsx` (UI feedback) — keep both in sync
  if you change the limit.
- **The sidebar locks while a generation is running.** `HistoryPanel`
  receives `isRunning` from `ShellClient` and disables every history
  item (and the collapsed-rail dots) until the active run finishes, so
  clicking history mid-stream can't get overwritten by the still-running
  generation's next event.