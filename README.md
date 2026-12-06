# KAAM-SETU

**Har Hunar Ki Pehchaan. Har Worker Ko Kaam.**

Live Demo: [https://kaam-setu-lac.vercel.app](https://kaam-setu-lac.vercel.app)

---

## Problem & Solution

India’s informal skilled workers—masons, electricians, plumbers, carpenters, painters, and welders—lack verifiable digital identities and proof of past work, making it difficult for customers to find and trust them.

**KAAM-SETU** gives every worker a scannable digital identity (`KS-0001` ID + printable QR card), a before-and-after work portfolio, a transparent **KaamScore (0–100)** trust metric, voice-first onboarding in English, Hindi, and Marathi, and direct access to a local job board.

---

## Features & Problem Mapping

| Feature                                      | What It Does                                                                                                       | How It Solves the Problem                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| **Digital Worker ID & Printable QR Card**    | Assigns a unique `KS-XXXX` ID and renders a printable QR card (`qrcode.react`) linking to `/worker/[id]`.          | Replaces word-of-mouth anonymity with a portable, scannable identity.                    |
| **Before & After Portfolio Slider**          | Interactive comparison slider (`BeforeAfterSlider`) for project photos on worker profiles.                         | Gives customers visual proof of workmanship before hiring.                               |
| **KaamScore (0–100) Trust Metric**           | Pure scoring engine (`lib/kaamScore.ts`) with expandable breakdown & tiers (`Rising`, `Trusted`, `Expert`).        | Summarizes reliability transparently without opaque algorithms.                          |
| **Compare Workers (`/compare`)**             | Customer-only comparison of up to 3 workers side by side with green `Best` row highlights.                         | Helps homeowners evaluate skills, experience, and KaamScore objectively.                 |
| **Role-Based Access & Dashboards**           | First-visit role modal (`Worker` / `Customer`), `Demo mode` toggle, `RoleGate`, and separate dashboards.           | Separates worker identity/job-application tools from customer hiring/shortlisting tools. |
| **Voice-First Onboarding (`/onboard`)**      | Web Speech API (`en-IN`, `hi-IN`, `mr-IN`) + `/api/parse-profile` Gemini extraction + editable confirmation form.  | Removes literacy and typing barriers for workers creating their profile.                 |
| **Local Job Board & Hiring (`/jobs`)**       | Customers post jobs (`/jobs/new` with AI scope helper); workers apply with their `KS-ID`; customers accept & hire. | Connects skilled workers directly with local work and enables verified-hire reviews.     |
| **Multilingual UI (`EN \| हिन्दी \| मराठी`)** | Full translation dictionary in `locales/{en,hi,mr}.json` persisted in `localStorage`.                              | Makes the platform accessible in English, Hindi, and Marathi.                            |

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

## Architecture

```text
app/          # Next.js App Router Server pages, error/not-found boundaries, and AI route handlers
components/   # Modular client islands, role gates, ErrorBoundary, and reusable UI primitives (/ui)
hooks/        # Custom React hooks (Web Speech API voice capture state machine)
lib/          # Pure domain logic (KaamScore, permissions, filtering, masking, schemas) & contexts
data/         # Seeded JSON datasets (15 workers, 8 jobs, 20 reviews), trade constants, and i18n lookup
locales/      # English (en), Hindi (hi), and Marathi (mr) translation dictionaries
public/       # Brand logo, illustrated worker avatars (/avatars), and before/after SVGs (/portfolio)
types/        # Shared TypeScript interfaces (Worker, Project, Job, Review, Trade, Language, UserRole)
tests/        # Vitest unit, mocked API route, and @testing-library/react component test suites
```

## Design Decisions

- **Client-Side Demo State (`localStorage` + `RoleContext`):** Chosen for zero-friction hackathon and Vercel deployment without database provisioning; easily swappable for Supabase Postgres + Auth later.
- **Strict `zod` Validation on `/api/parse-profile`:** Normalizes case-insensitive trade names, coerces nulls, and clamps numeric bounds (`0–60` years, `<= 6` skills) so untrusted voice transcripts never corrupt client state.
- **Why `gemini-4-hydrogen` (with `ThinkingLevel.LOW`):** Fast structured JSON extraction (`responseMimeType: "application/json"`, `responseSchema`) across English, Hindi, and Marathi transcripts, configurable via `GEMINI_MODEL`.
- **Why In-Memory Rate Limiting (and Its Limits):** Zero-dependency `Map` caps requests at 10/min per IP and prunes expired/oldest entries (`maxEntries = 1000`); in multi-instance serverless deployments each instance tracks its own counter, so production should move this to Redis/Upstash.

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

| Variable         | Required      | Default             | Description                                                            |
| ---------------- | ------------- | ------------------- | ---------------------------------------------------------------------- |
| `GEMINI_API_KEY` | For AI routes | `""`                | Server-only Gemini API key used by `/api/parse-profile` and `/api/ai`. |
| `GEMINI_MODEL`   | No            | `gemini-4-hydrogen` | Model name used by `/api/parse-profile`.                               |

> Never commit `.env.local`. It is excluded via `.gitignore`.

---

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle & run TypeScript checks
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run TypeScript (`tsc --noEmit`)
- `npm run format` — Format source files with Prettier
- `npm test` — Run Vitest unit, API, and component tests
- `npm run test:coverage` — Run Vitest with V8 coverage thresholds & HTML/JSON report

---

## Testing

Automated tests are powered by **Vitest**, **@testing-library/react**, and **V8 coverage** (`vitest.config.ts`):

- **Unit tests (`tests/kaamScore.test.ts`, `tests/permissions.test.ts`, `tests/lib.test.tsx`):**
  - `computeKaamScore`: boundaries, caps, `Rising`/`Trusted`/`Expert` tiers, zero verified jobs, unconfirmed review filtering.
  - `can(role, action)` & `canEditProfile`: all 14 role/action pairs and single-profile ownership.
  - `maskPhone`, `i18n` (`en`/`hi`/`mr` + missing-key fallback), `filterWorkers`, `RoleProvider`, `CompareProvider`, and `StoreProvider` hire-gated review flow.
- **API route tests (`tests/parseProfile.test.ts`, `tests/parseProfileApi.test.ts`):**
  - Input/output `zod` normalization & clamping, rate-limiter window & eviction, valid transcript, empty/oversized/invalid JSON (`400`), missing `GEMINI_API_KEY` (`500`), upstream SDK errors (`502`, never leaking raw errors or keys), malformed model output (`502`), and `429` rate limiting using mocked `@google/genai` (never calls the live Gemini API).
- **Component tests (`tests/components.test.tsx`):**
  - `WorkerCard`, `KaamScoreBadge`, `AppShell` language switcher (`EN | हिन्दी | मराठी`), `RoleGate` redirects, `CompareBar` (max 3, enabled at 2+), and `BeforeAfterSlider`.
- **CI (`.github/workflows/ci.yml`):** Runs `npm ci`, `npm run lint`, `npm run test:coverage`, uploads `coverage/`, and runs `npm run build` on every push and pull request. _(Playwright browser E2E smoke tests are omitted to keep local and CI runs fast.)_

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
