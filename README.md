# Baraza la Bahari

**Bring your idea before the council of the sea.**

A live judging tool for a coastal Kenya blue-economy hackathon. Attendees submit their solution on their own device; four AI judge personas critique and score it — summoned one at a time — and the council delivers a final verdict. Every scored idea feeds a public, real-time leaderboard meant to be projected on a screen at the event.

> **An adaptation of [The Panel](https://github.com/richardkanai123/the-panel).**
> Baraza takes The Panel's "pitch to AI judges, one at a time, then get the verdict" format and reshapes it for a specific setting: a coastal blue-economy hackathon. It swaps the three startup-show judges for a four-person coastal council, adds category-based submissions, and — most significantly — adds a [Convex](https://convex.dev)-backed live leaderboard so a whole room can watch rankings update in real time. "Baraza" is Swahili for a council or public assembly; "Bahari" means the sea.

---

## How it works

1. **Meet the council** — Tap any judge to open a drawer with their background and exactly what they weigh.
2. **Present your solution** — Enter a team name, solution name, category, and a pitch (the problem, your solution, and who it serves).
3. **Summon the judges** — Call each judge one at a time. Each streams their critique live, ending with a parsed `SCORE: X/10` badge.
4. **Hear the verdict** — Once all four have spoken, the app averages the scores and asks the council as a whole for a short closing verdict.
5. **Watch the leaderboard** — The finalized submission appears on the public leaderboard instantly, ranked by aggregate score, with expandable judge-by-judge detail.

---

## The council

| Judge | Lens |
| --- | --- |
| **Bi Amina** — The Blue Economy Investor | Market viability, revenue model, scalability, real willingness-to-pay |
| **Mhandisi Juma** — The Marine Technologist | Technical feasibility, offline-first & patchy connectivity, hardware durability |
| **Mzee Bakari** — The Community Elder | Social impact, cultural fit, real village adoption, trust & literacy |
| **Dr. Zawadi** — Climate, Data & Compliance | Reef/mangrove/fish-stock impact, climate resilience, Kenya's Data Protection Act |

Persona voices and prompts live in `src/lib/judges.ts`.

---

## Features

- **Four coastal AI personas** with distinct voices, judging lenses, and system prompts
- **One-at-a-time judging** — summon each judge individually; critiques stream token-by-token via the Vercel AI SDK
- **Parsed scores** — each `SCORE: X/10` line is stripped from the stream and rendered as a distinct badge
- **Council verdict** — the four critiques are synthesized into one short closing ruling; the aggregate is averaged in app code, not by the model
- **Real-time leaderboard** — powered by Convex reactivity (no polling); new verdicts appear live, ready for a projector
- **Expandable rankings** — every row opens to reveal the full judge-by-judge feedback, verdict, and pitch
- **Category badges** — Blue Economy, Coastal Innovation, Tourism, Logistics, Climate, Local Business Tools, Community
- **Graceful degradation** — a failed stream or unparseable score falls back to "Score unavailable" without blocking the other judges or the verdict

---

## Tech stack

| Layer | Tools |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| Data & real-time | [Convex](https://convex.dev) — storage, queries/mutations, live sync |
| AI | [Google Gemini](https://ai.google.dev/) via [@ai-sdk/google](https://sdk.vercel.ai) |
| Streaming | [ai](https://sdk.vercel.ai) + [@ai-sdk/react](https://sdk.vercel.ai) |
| UI | [Tailwind CSS 4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com), [Remix Icon](https://remixicon.com) |
| Validation | [Zod](https://zod.dev) |
| Lint / format | [Biome](https://biomejs.dev) |

---

## Quick start

### Prerequisites

- Bun or Node.js 20+
- A Google AI Studio API key
- A Convex account (free)

### 1. Install

```bash
bun install
```

### 2. Configure environment

Create `.env.local` and add your keys:

```bash
GOOGLE_GENERATIVE_AI_API_KEY=your-key-here
```

Convex writes its own `NEXT_PUBLIC_CONVEX_URL` when you run the dev server for the first time.

The admin moderation functions check a password stored as a **Convex** environment variable (not a Next.js one):

```bash
bunx convex env set ADMIN_PASSWORD your-password
```

### 3. Run locally

Run Convex and Next.js side by side (two terminals):

```bash
bunx convex dev
```

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to submit, and [http://localhost:3000/leaderboard](http://localhost:3000/leaderboard) for the projector view.

---

## Scripts

| Command | Description |
| --- | --- |
| `bun dev` | Start the Next.js dev server |
| `bunx convex dev` | Start the Convex dev deployment & sync functions |
| `bun run build` | Production build |
| `bun start` | Run the production server |
| `bun run lint` | Lint with Biome |
| `bun run format` | Format with Biome |

---

## Project structure

```
baraza/
├── convex/
│   ├── schema.ts               # submissions table + indexes
│   └── submissions.ts          # submit, finalize, leaderboard, getById, admin fns
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── judge/           # POST — stream one judge's critique
│   │   │   └── verdict/         # POST — stream the council's verdict
│   │   ├── leaderboard/page.tsx # Public real-time leaderboard table
│   │   ├── layout.tsx
│   │   ├── providers.tsx        # Convex + theme providers
│   │   └── page.tsx             # Submission + judging flow
│   ├── components/
│   │   ├── submission-form.tsx
│   │   ├── meet-the-council.tsx # Panelist drawers
│   │   ├── council-results.tsx
│   │   ├── judge-card.tsx
│   │   └── verdict-card.tsx
│   ├── hooks/
│   │   └── use-submission-flow.ts
│   └── lib/
│       ├── judges.ts            # Persona definitions & prompts
│       ├── categories.ts        # Category colors & badges
│       └── stream-client.ts     # Streaming fetch helper
```

---

## API routes

Both routes are stateless — they stream model output and never touch Convex directly.

### `POST /api/judge`

Streams a critique from one judge.

```json
{ "judgeId": "investor", "pitchText": "..." }
```

`judgeId` is one of: `investor`, `engineer`, `elder`, `climate_data`.

### `POST /api/verdict`

Streams the council's closing verdict after all four judges have scored.

```json
{
  "pitchText": "...",
  "judgeFeedback": {
    "investor": "...",
    "engineer": "...",
    "elder": "...",
    "climate_data": "..."
  }
}
```

---

## Deploy

Runs on Vercel or any Node.js host. Set `GOOGLE_GENERATIVE_AI_API_KEY` in your host, deploy Convex with `npx convex deploy`, and set `ADMIN_PASSWORD` on the production Convex deployment.

---

## Credits

Built as an adaptation of **[The Panel](https://github.com/richardkanai123/the-panel)** by [richardkanai123](https://github.com/richardkanai123).

## License

Private / demo project — adjust as needed for your repo.
