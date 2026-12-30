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
- Motion language, after kei-inc.jp (Eric's reference): type lifts and fades in, images clear
  out of fog, pages dissolve bottom to top, navigation reveals and conceals, the grid
  never moves. Durations and curves are the `--t-*` and `--ease-*` tokens in `v7.css`;
  `motion.ts` reads them for anything animated from script. Don't hard-code new ones.
  ⌘K is instant. A colour ripple and a leaning card strip were tried and dropped.
- `useEntrance` (on each `main` as `data-enter`): full intro on first visit, brief on
  repeat visits, none on back/forward or when returning to Work from a case study.
- Internal links use `Go`, not `Link`: it fetches the next page's data and hero still first
  (300ms at most), so pages never open empty. The last link pressed wins.
- The Directory closes when the new page has committed, not on click. The dialog really
  closes at once and its exit is CSS transitions, so the page is usable underneath and the
  menu can be reopened mid-fade. Closed mid-wipe, it retracts instead.
- Fog is one mask, `public/v7/fog.webp` (our own, not KEI's file): five times as tall as what
  it covers, sliding past. To give any image the reveal: `ref={fog} data-fog=""`. `leave()`
  uses it inverted on `main`; `Go` calls it. Directory, logo and gradient stay outside.
  Neither depends on the layout, so both can move to a new one. The thumbnail-to-hero move
  was removed in favour of this.
- Media sizes and stills come from `npm run media` (needs ffmpeg; output is committed).
  **Run it after adding or replacing case study assets or archive videos.** Without it
  they still load, but shift the layout and have no still.
- `main video` is 0.999 opaque on purpose; see the comment in `v7.css` before touching it.
- `Gradient.tsx` animates `gradient.webp` in a small canvas; the image is the
  fallback. It follows the cursor and surges on scroll. Its top must always fade to
  zero, or a hard line shows across the page. The menu is dark by overriding the colour tokens on `.menu`, so use
  tokens, not hex values, for anything placed in it.
- Work strip: card images sit on the window's vertical centre line (`.work` grid).
  `useStrip.ts` is input (mouse wheel, mouse drag, arrow keys; trackpad and touch momentum
  are left native, nothing snaps). `useSway.ts` only bows the image edges inward a few px
  with scroll speed; keep it barely visible.

## New layout (`src/v8`), served at `/new`

A second version for Eric to compare with v7, after helioteles.com. `main.tsx` picks one by
path; v8 runs under the router basename `/new`. It loads `v7.css` and then `v8.css`, and
reuses v7's motion, `Go`, Directory, archive viewer, `Job` rows and case study blocks, so check both
versions after changing any of those.

- Fixed left side (copy, numbered index) and the work on the right. The left side sits outside
  `main`, so page changes only dissolve the work.
- PP Neue Montreal 500 at one size for everything; black and gray only, plus one small square in
  the project's colour. Mono, all caps, rulers and an archive mix on Home were tried and dropped.
- `projects.json` holds each project's colour and the two images under its hero on Home,
  which are off for now (`PAIRS` in `Home.tsx`). Run
  `npm run media` after changing it, and restart Vite if new stills don't show.
- The overview goes in the left copy. Past about 480 characters (`ROOM` in `Copy.tsx`) its
  later paragraphs move to the right, so the copy never runs into the index.
- Below 1024px it is one column, and the list lives in the Directory.
- The Home bio stays on the left everywhere except project pages, which show their overview (Eric:
  "keep the text from the home persistent").
- The list says two things that must never look alike (Eric's note). Home: every name black, the
  square alone marks the project scrolled to (`data-in-view`). A page open: its row black, the rest
  gray, and its year becomes Close (`aria-current`), which returns to Home at that project
  (`state.at`, read by `useScrollMemory`). Below 1024px Close sits in the page's sticky labels.
- About: portrait beside Eric's words, with worked with / skills / education ending on the portrait's
  bottom edge, then the résumé on the four columns. No label on top and no rules, so it doesn't
  read as a second list. `WORK` in `About.tsx` links jobs to projects. Tried and dropped: a
  portrait that swaps for work on hover, a project-page frame, a job-by-job scroll.
- Archives is equal squares, two to a row on the halves of Home's image pairs, each piece
  whole inside. `public/v7/portrait-full.webp` is cut from `public/about/photo-mobile.jpg`.
- The logo is set on a line of text so it shares its neighbours' baseline; don't position it by eye.
- The left copy starts on Directory's baseline and YT / LI / TH / IG sit on the logo's (Eric's pick). The
  open menu puts the email in the links' exact spot; it shows nowhere else.
