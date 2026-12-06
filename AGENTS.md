# AGENTS.md — Playbook for hayounglyou.com

This repository hosts the personal website of NYC jazz pianist and composer **Hayoung Lyou** (`https://hayounglyou.com`), built with **Astro** as a zero-backend static site deployed for free on **GitHub Pages**.

The site owner is a musician (not a programmer) who updates this site conversationally through AI coding agents. Follow these conventions carefully so every edit is safe, visually consistent, and verified before publishing.

---

## Architecture Overview

All site content lives in structured YAML files under `src/data/`, completely separated from page templates (`src/pages/`) and styles (`src/styles/global.css`).

| File | What it controls |
|---|---|
| `src/data/site.yaml` | Site title, meta description, header navigation, homepage album announcement, footer social links |
| `src/data/shows.yaml` | Homepage **Upcoming Shows** and **Passed shows** lists (English + Korean) |
| `src/data/albums.yaml` | Leader albums shown on `/music` and detail pages (`/music/<slug>`) |
| `src/data/recordings.yaml` | Sideman / collaborative albums shown on `/recordings` and detail pages (`/recordings/<slug>`) |
| `src/data/videos.yaml` | Video page intro, sections, personnel, and YouTube embeds (`/video`) |
| `src/data/press.yaml` | Press interviews, reviews, translations, and clipping images (`/press`) |
| `public/images/` | All locally stored images (never hotlink external Squarespace or ephemeral CDN URLs) |
| `public/fonts/` | Self-hosted `Cabin` WOFF2 font files |

---

## Common Update Recipes

### 1. Add an Upcoming Show (or Move One to Past Shows)
Edit `src/data/shows.yaml`:
- Add a new item at the top of `upcoming:` (most imminent first, or chronological — keep it consistent with the user's request).
- Each show is an object with `lines:` — an array of lines rendered inside a single bullet point.
- Inline Markdown-lite syntax is supported inside any line:
  - Links: `[label](https://example.com)`
  - Italics: `*italic text*`
  - Bold: `**bold text**`
  - Underlined links are styled automatically; use `<u>...</u>` only when matching legacy emphasis.
- To move a completed show to **Passed shows**, cut the entry from `upcoming:` and paste it at the top of `past:`. Optionally append `[video](https://youtu.be/...)` and `[영상](https://youtu.be/...)`.

### 2. Add a New Album (`/music`) or Recording (`/recordings`)
1. Place the cover image in `public/images/albums/` or `public/images/recordings/` using a clean lowercase kebab-case filename (e.g., `new-album-title.jpg`). Resize very large files (> 2000px wide) so repo size stays lean.
2. Add an entry at the top of `src/data/albums.yaml` or `src/data/recordings.yaml` with a clean lowercase `slug` (e.g., `new-album-title`).
3. Prev/next pagination arrows and grid tiles update automatically.

### 3. Add New Videos (`/video`)
Edit `src/data/videos.yaml`:
- Either append a YouTube video ID (the 11-character ID from `youtube.com/watch?v=<ID>` or `youtu.be/<ID>`) to an existing section's `videos:` list, or add a new section at the top of `sections:`.
- Section themes (`black` and `dark`) alternate automatically if omitted, or can be explicitly set with `theme: black` / `theme: dark`.

### 4. Add a Press Review or Interview (`/press`)
1. Save any press clipping image into `public/images/press/` with a clean kebab-case name.
2. Add a new entry to `src/data/press.yaml` (newest at top). Each entry supports `title`, `subtitle`, `blocks` (typed headings/paragraphs/dividers), and `image` (`src`, `alt`, optional `wide: true`).
3. Section themes (`dark` / `black`) alternate automatically.

---

## Design System & Guardrails

Preserve the exact visual identity of `hayounglyou.com`:
- **Palette**:
  - Cream (`--color-cream`): `hsl(60, 55.56%, 96.47%)` (`#fbfbec`)
  - Pure Black (`--color-black`): `#000000`
  - Dark Charcoal (`--color-dark`): `hsl(330, 2.44%, 16.08%)` (`#2a2829`)
  - Sage/Olive Accent (`--color-accent`): `hsl(77.73, 20.95%, 58.82%)` (`#9ea980`)
  - Pure White (`--color-white`): `#ffffff` (used over photography on the homepage)
- **Typography**:
  - Headings (`h1`–`h4`): `"Helvetica Neue", Arial, sans-serif` (weight `400`, line-height `1.4`)
  - Body text & navigation: `"Cabin", -apple-system, BlinkMacSystemFont, sans-serif` (weight `400`, line-height `1.4`)
- **Header**: Transparent overlay header with left-aligned lowercase nav (`my albums`, `video`, `recordings`, `press`), centered `Hayoung Lyou` PNG wordmark, and mobile hamburger drawer below `800px`.
- **Footer**: Full-bleed foliage background (`bg-foliage.jpg`) with centered white social/email icons. **No newsletter form** (intentionally removed).
- **No external hotlinks for images**: Always store images in `public/images/` and reference them with `/images/...`.
- **Preserve `public/CNAME`**: Never delete or overwrite `public/CNAME` (`hayounglyou.com`), or GitHub Pages will lose the custom domain on deploy.

---

## Verification & Publishing Workflow

Always run the full check before committing or publishing:

```bash
npm run check
```

This runs:
1. `npm run validate` (`scripts/validate.mjs`) — validates all YAML files, required fields, unique slugs, YouTube IDs, and confirms every referenced `/images/...` file exists in `public/`.
2. `astro check` — TypeScript & Astro template typechecking.
3. `astro build` — full static production build into `dist/`.

For visual changes, also preview locally with `npm run dev` (or `npm run preview`) and inspect desktop + mobile layouts before pushing.

Publishing to `https://hayounglyou.com` is automatic: commit changes and `git push origin main`. GitHub Actions (`.github/workflows/deploy.yml`) runs `npm run check` and publishes `dist/` to GitHub Pages.
