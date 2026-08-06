# Church Poster Generator AI

Production-ready full-stack web app for designing church event posters with AI, drag-and-drop editing, multilingual text, and social-ready export.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **Fabric.js** canvas editor
- **Supabase** (Auth, Postgres, Storage)
- **OpenAI** for generation, translation, and verse suggestions
- **Zustand** editor state
- **Framer Motion** animations
- **Vercel**-ready deployment

## Features

- Email + Google auth (Supabase) with local **demo mode**
- Dashboard: create, duplicate, rename, delete posters
- 14 editable templates (Sunday Worship → Children's Ministry)
- Poster editor: text/images, fonts, colors, shadows, opacity, alignment, layers, lock, undo/redo, snap guides
- AI: generate layout from a prompt, suggest verses, translate EN / TA / NL
- Export: PNG, JPG, PDF + WhatsApp / Facebook / Instagram presets
- Folders for organizing projects
- Admin: templates, backgrounds, fonts, users, analytics
- Dark / light mode, responsive UI

## Quick start (demo mode)

Demo mode works without Supabase or OpenAI keys — data is stored in `localStorage`, and AI uses intelligent fallbacks.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), then:

1. Click **Sign in** → **Try demo as user**
2. Generate a poster with AI or pick a template
3. Edit, translate, and export

Admin demo: **Try demo as admin** on the login page.

## Production setup

### 1. Environment

```bash
cp .env.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL editor
3. Enable **Email** and **Google** providers under Authentication
4. Add redirect URL: `https://your-domain.com/dashboard`
5. (Optional) Create storage buckets: `posters`, `logos`, `backgrounds`

### 3. Deploy to Vercel

```bash
npm run build
```

Push to GitHub and import the repo in Vercel. Add the same env vars in the Vercel project settings.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local dev server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |

## Project structure

```
src/
  app/                  # Routes (landing, auth, dashboard, editor, admin, API)
  components/           # UI, editor, landing, layout
  lib/                  # Supabase, OpenAI, templates, export, posters service
  stores/               # Zustand editor store
  types/                # Shared TypeScript types
supabase/
  schema.sql            # Database + RLS
```

## AI prompt example

```
Create a modern church anniversary poster for New Jerusalem Church.
Date: 9 August 2026. Time: 2:30 PM. Theme: God's Faithfulness.
```

The AI returns title, invitation copy, Bible verses, color palette, background suggestions, and a ready-to-edit layout.

## License

MIT
