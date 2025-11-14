# Uill Aid

Uill Aid is a lightweight, secure note-taking app with optional Supabase-backed AI helpers for summaries, tags, translations, and grammar hints.

## Getting Started

```sh
npm install
npm run dev
```

The app runs on [http://localhost:8080](http://localhost:8080) by default.

## Scripts

- `npm run dev` – start the Vite dev server
- `npm run build` – create a production build
- `npm run preview` – preview the production build
- `npm run lint` – run ESLint

## Tech Stack

- Vite + React + TypeScript
- Tailwind CSS
- Supabase Edge Functions
- Radix UI primitives

## Environment Variables

Create a `.env.local` file with your Supabase credentials:

```
VITE_SUPABASE_URL=<your-url>
VITE_SUPABASE_PUBLISHABLE_KEY=<your-key>
```

## Supabase Functions

The AI helpers rely on the Supabase function located at `supabase/functions/ai-text-assistant`. Set the `LOVABLE_API_KEY` secret in Supabase if you plan to use it, or adjust the function to point to your preferred AI backend.
