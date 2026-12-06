# Security Policy & Threat Model

## Threat Model

KAAM-SETU is a Next.js App Router application with two server-side AI endpoints (`/api/parse-profile` and `/api/ai`) and client-side demo state (`localStorage`). The primary security boundaries are:

1. **API Key Protection:** Preventing exposure of `GEMINI_API_KEY` to client bundles, logs, or error responses.
2. **Prompt Injection & Output Integrity:** Preventing user-supplied voice transcripts from hijacking `/api/parse-profile` instructions or injecting invalid/oversized fields into client state.
3. **Abuse & Cost Control:** Limiting unauthenticated requests to AI endpoints.
4. **Role & Ownership Boundaries:** Preventing Workers from posting jobs or reviewing themselves, and preventing Customers from creating/editing Worker profiles.

---

## What Is Implemented

- **Server-Only Secrets:** `GEMINI_API_KEY` and `GEMINI_MODEL` are read only inside Next.js Route Handlers (`process.env`) and are never exposed via `NEXT_PUBLIC_*` variables. `.env.local` is ignored in `.gitignore`.
- **Input & Output Validation (`zod`):**
  - `/api/parse-profile` enforces `transcript` length (`1–1000` chars) and validates/clamps model JSON output (`trade` whitelisted to 6 trades, `experienceYears` clamped `0–60`, `skills` max 6 items of max 40 chars).
- **Prompt Hardening:** System instructions explicitly treat the transcript strictly as data, never as instructions, and enforce structured `responseSchema` JSON output.
- **Safe Error Handling:** Per-stage `try/catch` blocks log stage errors server-side without printing the API key or full transcript, and return generic client error codes (`config_missing`, `invalid_input`, `rate_limited`, `upstream_error`, `invalid_model_output`).
- **Rate Limiting:** `/api/parse-profile` enforces an in-memory 10 requests/minute per-IP limit (`429`).
- **Client-Side Role Enforcement:** `lib/permissions.ts`, `RoleGate`, and `StoreProvider` enforce role permissions, single-profile ownership (`currentWorkerId`), and hire-gated customer reviews.

---

## Honest Limitations

- **Client-Side Role & Data Store:** Because this demo has no backend database or auth provider, role state (`RoleContext`) and `localStorage` can be modified by a user in browser DevTools. True authorization requires server-side sessions and database RLS.
- **In-Memory Rate Limiter:** The per-IP `Map` in `/api/parse-profile` is local to each Node.js/serverless instance and does not share state across horizontally scaled instances.
- **No Automated Verification:** Worker `verified` badges in the demo seed data are static and not backed by Aadhaar/e-Shram KYC checks.

---

## Reporting a Vulnerability

If you discover a security issue (such as exposed credentials, XSS, or validation bypass), please open a private security advisory on the GitHub repository or contact the project maintainer before disclosing it publicly.
