# Contributing to KAAM-SETU

1. Install dependencies with `npm install`, copy `.env.example` to `.env.local`, and run `npm run dev`.
2. Before pushing, run `npm run format`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.
3. Keep pages (`app/**/page.tsx`) as Server Components and place interactive state in `components/` or `hooks/`.
4. Reuse UI primitives from `components/ui/`, constants from `data/trades.ts`, and types from `types/index.ts`.
5. Add unit or component tests in `tests/` for new helpers, API handlers, or interactive flows, and never commit `.env.local`.
