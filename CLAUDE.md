# Portfolio — working notes

## Archives dates (important)

The `/archives` grid sorts newest-first. **Git does not preserve file mtimes** —
every file in a fresh clone gets the checkout timestamp — so sorting by mtime
works locally but collapses to a single date in production.

Dates therefore live in **`public/archives/dates.json`** (`filename` →
`YYYY-MM-DD`), which is committed. `vite.config.ts` reads it when building the
archives manifest and only falls back to mtime for files not yet recorded.

**When adding archive images:**

- `npm run build` and the pre-commit hook both run `scripts/sync-archive-dates.mjs`,
  which stamps new files from their local mtime and drops stale entries.
- Existing entries are never overwritten, so any date corrected by hand sticks.
- A file's mtime is only meaningful on the machine where it was added. If an
  image was copied or re-exported, its stamp will be the copy date — edit
  `dates.json` directly to set the real one.

**One-time setup in a fresh clone** (hook path is local git config, not committed):

```bash
git config core.hooksPath .githooks
```

Verify sync without writing: `node scripts/sync-archive-dates.mjs --check`

## Case study assets

Each case study has `layout.md` (block sequence + frontmatter) and
`assets.json` (filenames). `resolveAssets` in `src/lib/parseLayout.ts` matches
assets to blocks on the `NN_TYPE_Kind[-NN].ext` pattern; anything not matching
that shape (e.g. `thumbnail.*`) is ignored for block placement.

Block type in `layout.md` must match its assets — a `::03_2COL` with a single
asset renders half-width against an empty text column.

## Fonts

`SF Pro Display` is served from `public/fonts/SF-Pro-Display-*.woff2` (weights
400/500/600/700, Latin subset). Do not point `@font-face` at `SFNS.ttf` — that
is macOS's system font (internal name `.SF NS`) and renders as a different
typeface even though it declares the SF Pro Display family.

## v7 redesign (`src/v7`)

This branch mounts `src/v7/App.tsx`. The previous site (`src/App.tsx`,
`src/pages`, `globals.css`, `v65.css`) stays in the tree but is not mounted.
Both read the same content: `public/work`, `public/archives`,
`src/lib/aboutData.ts`.

- One 10-column grid, from the Figma frames at 1600 × 900: rail in 1–3, main
  content from 4, supporting copy from 7. Stacks below 768px.
- `--display` scales with the viewport, capped at 96px, and the headline box is set in em, so
  line breaks hold until the stack.
- `public/v7/gradient.webp` is one wide gradient; each route shows a different
  slice of it (`.backdrop[data-page]`).
- Fonts are PP Neue Montreal Medium (500) and SemiBold (600), Latin subset.
- Motion: text rises out of masks (`Reveal`, `.mask`), images wipe down (`.wipe`), on
  page load and when the menu opens (black wipes down from the top). The menu closes
  with a 200ms blur and fade. A colour ripple was tried and dropped. ⌘K is instant.
- `Gradient.tsx` animates `gradient.webp` in a small canvas; the image is the
  fallback. It follows the cursor and surges on scroll. Its top must always fade to
  zero, or a hard line shows across the page. The menu is dark by overriding the colour tokens on `.menu`, so use
  tokens, not hex values, for anything placed in it.
- Work strip: card images sit on the window's vertical centre line (`.work` grid).
  `useSway.ts` bows the image edges inward a few px with scroll speed (keep it
  barely visible) and maps the wheel.
