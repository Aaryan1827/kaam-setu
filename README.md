# KAAM-SETU

**Har Hunar Ki Pehchaan. Har Worker Ko Kaam.**

Live Demo: [https://kaam-setu-lac.vercel.app](https://kaam-setu-lac.vercel.app)

---

## Problem & Solution

India’s informal skilled workers—masons, electricians, plumbers, carpenters, painters, and welders—lack verifiable digital identities and proof of past work, making it difficult for customers to find and trust them.

**KAAM-SETU** gives every worker a scannable digital identity (`KS-0001` ID + printable QR card), a before-and-after work portfolio, a transparent **KaamScore (0–100)** trust metric, voice-first onboarding in English, Hindi, and Marathi, and direct access to a local job board.

---

## Features & Problem Mapping

| Feature | What It Does | How It Solves the Problem |
| --- | --- | --- |
| **Digital Worker ID & Printable QR Card** | Assigns a unique `KS-XXXX` ID and renders a printable QR card (`qrcode.react`) linking to `/worker/[id]`. | Replaces word-of-mouth anonymity with a portable, scannable identity. |
| **Before & After Portfolio Slider** | Interactive comparison slider (`BeforeAfterSlider`) for project photos on worker profiles. | Gives customers visual proof of workmanship before hiring. |
| **KaamScore (0–100) Trust Metric** | Pure scoring engine (`lib/kaamScore.ts`) with expandable breakdown & tiers (`Rising`, `Trusted`, `Expert`). | Summarizes reliability transparently without opaque algorithms. |
| **Compare Workers (`/compare`)** | Customer-only comparison of up to 3 workers side by side with green `Best` row highlights. | Helps homeowners evaluate skills, experience, and KaamScore objectively. |
| **Role-Based Access & Dashboards** | First-visit role modal (`Worker` / `Customer`), `Demo mode` toggle, `RoleGate`, and separate dashboards. | Separates worker identity/job-application tools from customer hiring/shortlisting tools. |
| **Voice-First Onboarding (`/onboard`)** | Web Speech API (`en-IN`, `hi-IN`, `mr-IN`) + `/api/parse-profile` Gemini extraction + editable confirmation form. | Removes literacy and typing barriers for workers creating their profile. |
| **Local Job Board & Hiring (`/jobs`)** | Customers post jobs (`/jobs/new` with AI scope helper); workers apply with their `KS-ID`; customers accept & hire. | Connects skilled workers directly with local work and enables verified-hire reviews. |
| **Multilingual UI (`EN \| हिन्दी \| मराठी`)** | Full translation dictionary in `locales/{en,hi,mr}.json` persisted in `localStorage`. | Makes the platform accessible in English, Hindi, and Marathi. |

---

## KaamScore Formula

Computed in `lib/kaamScore.ts` (`computeKaamScore(worker, reviews)`), capped at `100`:

- **Verified Jobs (max 40):** `min(verifiedJobsCount, 10) * 4`
- **Confirmed Reviews (max 25):** `round((avgRating / 5) * 25)` using confirmed reviews (`0` if none)
- **Experience (max 15):** `round((min(experienceYears, 15) / 15) * 15)`
- **Profile Completeness (max 10):** `2` points each for `photo`, `skills (>= 3)`, `projects (>= 1)`, `city`, and `phone`
- **ID Verification (max 10):** `10` if `verified === true`, else `0`

**Tiers:** `0–39` **Rising** · `40–69` **Trusted** · `70–100` **Expert**

---

## Tech Stack

- **Framework:** Next.js `16.5.0` (App Router, Turbopack), React `19.3.1`, TypeScript `5`
- **Styling:** Tailwind CSS `4`, `lucide-react` icons, `Inter` + `Noto Sans Devanagari` fonts
- **QR & AI:** `qrcode.react`, `@google/genai` (`3.7.0`), `zod`
- **Persistence (Demo):** Seeded local JSON (`data/`) + React Context + `localStorage`

---

## Architecture & Folder Overview

```text
app/
  page.tsx                  # Landing page, hero stats, trade grid, featured workers
  workers/page.tsx          # Search & filter directory (trade, city, verified, availability)
  worker/[id]/page.tsx      # Public profile, printable QR ID, KaamScore breakdown, slider, reviews
  jobs/page.tsx             # Local job board, apply (Worker) & accept/hire (Customer)
  jobs/new/page.tsx         # Customer-only job posting form + AI scope helper
  dashboard/page.tsx        # Role-specific Worker and Customer dashboards
  onboard/page.tsx          # Worker-only voice-first onboarding + editable confirmation
  compare/page.tsx          # Customer-only side-by-side worker comparison (2–3 workers)
  api/ai/route.ts           # Gemini bio & job-scope assistant (with local fallback)
  api/parse-profile/route.ts# Voice transcript -> structured JSON via @google/genai + zod
components/                 # AppShell, RoleChooserModal, RoleGate, CompareBar, KaamScoreBadge, UI primitives
data/                       # Seeded workers.json (15), jobs.json (8), reviews.json (20), trades.ts, i18n.ts
lib/                        # store.tsx, role-context.tsx, compare-context.tsx, permissions.ts, kaamScore.ts
locales/                    # en.json, hi.json, mr.json
public/                     # logo.jpg, illustrated worker avatars (/avatars), before/after SVGs (/portfolio)
types/index.ts              # Worker, Project, Job, Review, Trade, Language, UserRole
```

---

## Setup & Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and add your Gemini API key:
   ```bash
   cp .env.example .env.local
   ```
3. **Run the development server:**
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | For AI routes | `""` | Server-only Gemini API key used by `/api/parse-profile` and `/api/ai`. |
| `GEMINI_MODEL` | No | `gemini-4-hydrogen` | Model name used by `/api/parse-profile`. |

> Never commit `.env.local`. It is excluded via `.gitignore`.

---

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle & run TypeScript checks
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint

---

## Testing

No automated test runner (e.g., Jest/Vitest) is configured in `package.json`. Verification is performed via `npm run build` (TypeScript + Next.js route compilation) and manual end-to-end checks across routes and API endpoints.

---

## Security & Accessibility Notes

- **Security:** `GEMINI_API_KEY` is read exclusively on the server (`process.env`). `/api/parse-profile` validates request/response payloads with `zod`, treats voice transcripts strictly as data, enforces an in-memory 10 req/min per-IP rate limit, and returns generic client error codes without leaking stack traces or keys. See [SECURITY.md](./SECURITY.md).
- **Accessibility:** Minimum `16px` body font, high-contrast slate/blue palette, keyboard-accessible range slider (`BeforeAfterSlider`), semantic `role="dialog"` on modals, and `aria-label` attributes on icon buttons.

---

## Limitations (Demo Mode)

- **No real authentication or database:** Role separation (`Worker` / `Customer`) uses a client-side `RoleContext` + `Demo mode` toggle and `localStorage` persistence rather than real accounts.
- **No real ID verification or payments:** `verified` flags and `verifiedJobsCount` on seeded workers are demonstration data.
- **In-memory rate limiting:** The rate limiter in `/api/parse-profile` resets per serverless instance.

---

## Production Roadmap

1. **Supabase Auth with Phone OTP:** Replace the demo role switcher and `localStorage` identity with passwordless mobile OTP authentication.
2. **Postgres + Row-Level Security (RLS):** Persist workers, jobs, applications, and confirmed reviews in Postgres with strict RLS policies enforcing single-profile ownership and hire-gated reviews.
3. **Real ID & Document Verification:** Integrate Aadhaar/e-Shram verification workflows before setting `verified: true` on worker profiles.
4. **Distributed Rate Limiting & Media Storage:** Move `/api/parse-profile` rate limiting to Redis/Upstash and store portfolio photos in object storage.
