# Grandma & Paisley's Story Studio

A warm, zero-dependency static web app (PWA-ready) lovingly crafted for **Krista Bohannon** and her granddaughter **Paisley Jane** to co-create illustrated bedtime picture books, treasure real-life adventures together, and print heirloom keepsake books.

## Features

- **Co-Create a Bedtime Story Studio**: Tap playful, illustrated choice cards together to pick a Companion, Magical World, Magic Keepsake, and Heart Lesson (plus optional custom memories & title). Generates a richly written, personalized 6-page picture book starring **Paisley Jane** with custom watercolor-style inline SVG illustrations tailored to every scene.
- **Interactive Picture-Book Reader**: Touch-friendly page turns, swipe & keyboard support, **Read Aloud** voice narration (Web Speech API) with auto-page-turn, **Inline Edit Mode** to add funny lines or custom dedications, and a starry **Bedtime Twilight Lamp** toggle.
- **Grandma & Paisley Adventure Journal**: Capture real outings with dates, places, favorite quotes, mood stickers, and resized keepsake photos. Turn any real memory into a pre-filled bedtime storybook in one tap.
- **Our Keepsake Shelf & Printable PDF**: Browse all saved books on a cozy wooden shelf and print or save crisp keepsake PDFs (dedicated Cover Page, 1 illustrated storybook page per sheet, and a *"The End — Sweet Dreams"* back cover).
- **Offline First + Supabase Cloud Sync**: Works completely offline in `localStorage`, supports JSON backup/restore, and optionally syncs across iPad, iPhone, and Mac using Supabase (`user_storybooks` table).

## Quick Start on Mac

Double-click **`Launch Story Studio.command`** — it starts a local Python web server on `http://localhost:8771` and opens the studio automatically.

Or run from Terminal:

```bash
cd /Users/kbohannon/.gemini/antigravity/scratch/grandma-paisley-stories
python3 -m http.server 8771
```

Then visit `http://localhost:8771`.

## Install on iPad / iPhone (PWA)

1. Host the folder on GitHub Pages (or open over HTTPS/localhost).
2. In Safari on iPad or iPhone, tap the **Share** button → **Add to Home Screen**.
3. Open **Story Studio** from your Home Screen for a full-screen bedtime book experience.

## Supabase Cloud Sync Table Schema

Cloud Sync connects to `https://yhxeeakfwmndvpnjmwrz.supabase.co` and stores synced data in `public.user_storybooks`:

```sql
create table if not exists public.user_storybooks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stories jsonb not null default '[]'::jsonb,
  adventures jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_storybooks enable row level security;

create policy "Users can manage their own storybooks"
  on public.user_storybooks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

## Privacy

Includes `<meta name="robots" content="noindex, nofollow">` and `robots.txt` (`Disallow: /`) to keep family memories private from search engines.
