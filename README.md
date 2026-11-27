# Music Promo Dashboard — Sonara

An original music label / artist promo dashboard headlined by **£23,094.57**
in total revenue, written from scratch in React 19 + TypeScript + Vite +
Tailwind CSS v4. All code, copy, and demo content in this project is original.

## Honest note on the source

This project was inspired by a Code & Chill Facebook reel titled
"Music Promo Dashboard £23,094.57" (81k views). Only the reel's title was
visible — Facebook's login wall blocked watching the video itself — so this
is **not a frame-by-frame copy**. It is a faithful interpretation of that
kind of dashboard (a music promo dashboard headlined by £23,094.57) rebuilt
in a clean modern house style, with the headline figure reproduced exactly
as the title stated.

## What it does

- **Total revenue £23,094.57** — live-computed from the demo data in
  `src/data/music.ts`. Amounts are stored as integer pence and sum to
  exactly **2,309,457 pence**, verified by script. Nothing headline is
  hard-coded.
  - Streaming revenue (6 releases): £19,042.95 (1,904,295 pence)
    - Midnight Echoes £4,862.10 · Golden Hour Drive £3,987.50 ·
      Paper Sunsets £3,124.80 · Low Orbit £2,759.15 ·
      Honey & Smoke £2,413.00 · Static Bloom £1,896.40
  - Merch revenue (4 lines): £4,051.62 (405,162 pence)
    - Echoes Tour T-Shirt £1,284.00 · Midnight Echoes Vinyl LP £967.50 ·
      Sonara Hoodie £840.12 · Signed Poster Set £960.00
  - 1,904,295 + 405,162 = **2,309,457 pence = £23,094.57**
  - The monthly chart (Jun–Nov 2026) breaks down the same total:
    Jun £2,143.80 · Jul £2,984.50 · Aug £3,567.20 · Sep £4,129.05 ·
    Oct £4,893.12 · Nov £5,376.90 — also summing to 2,309,457 pence.
- **Releases** — 6 demo releases with gradient cover tiles (no images),
  title, artist, release date, genre, streams and revenue each. Clicking a
  release selects it and shows its detail panel.
- **Revenue chart** — hand-drawn SVG bar chart of revenue by month
  (6 months), aggregated from the monthly demo data.
- **Top tracks** — ranked by streams, each with a working play button that
  starts the visual player bar at the bottom: track title, a progress bar
  that advances on a timer, play/pause, next/previous, and a volume slider
  that changes the displayed level. The UI states clearly that this is a
  **visual demo player with no audio files** — no audio plays.
- **Promo campaigns** — 4 campaigns (Playlist Pitching, Social Ads,
  Radio & Press, Influencer Seeding) each with budget, spend, status
  (Active / Paused / Ended) and a working Pause/Resume toggle that updates
  the status, the active-campaign count and the totals live; spend bars.
- **Audience geography** — country list with share bars (UK 34%, US 27%,
  Germany 12%, France 9%, Netherlands 7%, Brazil 6%, Rest of world 5%),
  summing to 100%.
- **Add-release form** — title, artist, release date, genre picker; adds a
  real release to the list immediately (0 streams, £0 revenue) and updates
  the release count, totals and detail panel.
- **Stats row** — total revenue, total streams (7,210,050), followers
  (128,460), active campaigns — all recomputed live from the data.
- **Bilingual EN / عربي** — full language toggle (saved in `localStorage`
  under `music-promo-lang`); switches the whole UI to Arabic with RTL layout.
  Currency is £ throughout, in both languages.
- Campaign pauses and added releases persist in `localStorage`
  (`music-promo-campaigns`, `music-promo-releases`); a "Reset demo data"
  button restores the original demo state.

## Demo data

All artists, releases, tracks, campaigns and figures are **fictional sample
data** for a made-up label ("Sonara Records"), covering June – November
2026. The footer labels the page as demo data, and changes are stored only
in the visitor's own browser — nothing is sent anywhere.

## Run it

```bash
npm run build   # tsc + vite build -> dist/
npm run dev     # local dev server
npm run preview # serve the production build
```

## Tech

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Phosphor icons (`@phosphor-icons/react`)
- Hand-rolled JSON i18n (`src/i18n.ts`, `locales/en/common.json`,
  `locales/ar/common.json`) — no i18n library
