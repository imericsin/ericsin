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

**After adding, replacing or removing an archive image**, run `npm run thumbs` and
commit `public/archives/thumbs`. The grid loads those 800px webps; the originals
only load in the viewer. Without a thumb the grid falls back to the original.

Verify sync without writing: `node scripts/sync-archive-dates.mjs --check`

## Case study assets

Each case study has `layout.md` (block sequence + frontmatter) and
`assets.json` (filenames). `resolveAssets` in `src/lib/parseLayout.ts` matches
assets to blocks on the `NN_TYPE_Kind[-NN].ext` pattern; anything not matching
that shape (e.g. `thumbnail.*`) is ignored for block placement.

Images and videos have square corners (Eric's ask). 48 exports had rounded ones baked in and were
trimmed by 3 to 16px a side; check new exports for it.

Block type in `layout.md` must match its assets — a `::03_2COL` with a single
asset renders half-width against an empty text column.

## Fonts

`SF Pro Display` is served from `public/fonts/SF-Pro-Display-*.woff2` (weights
400/500/600/700, Latin subset). Do not point `@font-face` at `SFNS.ttf` — that
is macOS's system font (internal name `.SF NS`) and renders as a different
typeface even though it declares the SF Pro Display family.

## v7 redesign (`src/v7`)

Not mounted any more, but `src/v8` is built on its parts.
Both read the same content: `public/work`, `public/archives`,
`src/lib/aboutData.ts`.

- One 10-column grid, from the Figma frames at 1600 × 900: rail in 1–3, main
  content from 4, supporting copy from 7. Stacks below 768px.
- `--display` scales with the viewport, capped at 96px, and the headline box is set in em, so
  line breaks hold until the stack.
- `public/ui/gradient.webp` is one wide gradient; each route shows a different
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
- Fog is one mask, `public/ui/fog.webp` (our own, not KEI's file): five times as tall as what
  it covers, sliding past. To give any image the reveal: `ref={fog} data-fog=""`. `leave()`
  uses it inverted on `main`; images in view arrive one after another (`--t-stagger`), not a row at once (Eric's ask); `Go` calls it. Directory, logo and gradient stay outside.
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

## The site (`src/v8`)

After helioteles.com. `main.tsx` mounts it at `/`; old preview links under `/new` still open. The site it replaced
(`src/App.tsx`, `src/pages`, `globals.css`, `v65.css`) is at `/v7`, and at `/` on any `v7.` host, for when Eric adds v7.ericsin.com. That is not `src/v7`, the redesign that was never live.
It reads the same `public/work`, `public/archives` and `aboutData.ts`, so content changes show in both.
Never put an `index.*` file in `public/work` or `public/archives`: Vercel serves it in place of the page (it broke `/work` once,
and `vite preview` doesn't show it). The project list is `public/work/projects.json` for that reason. It loads
`v7.css` and then `v8.css`, and reuses v7's motion, `Go`, `Thumb`, archive viewer and case study blocks.

- Index (`/`) is who Eric is, from Eric's mockup: large logo, portrait, bio and words, then facts under the
  portrait and jobs under the words. There is no About; `/about` goes to Index. Every other page is
  only its content, at full width, with no logo or bio (Eric: "made the other pages just purely for the content").
- One line at the bottom of every page (`Nav.tsx`, outside `main`, so it never dissolves): hello@ericsin.com, YT / LI / TH / IG,
  then Index / Work / Archives at the bio's size. Current page black with a small dot centred under it (one dot that springs from link to link, `useDot`; Eric's ask), others black at 25% (`--off`); a project counts as Work.
  Pages blur more and more under it (`Fade`), and a faint white, 25% at most (`--veil`); the words stay black over anything (all Eric's asks; they once turned white over dark images). Below 1024px it is a top bar with the small logo (no dash before the current
  page any more, Eric's ask), and the email and social links go to the end of Index.
- Every page is on the ten columns of Eric's Figma frames (`--step` is one column and its gap): Index's portrait starts at column 5 (`--x`), a project's images at column 4 (`--p`), a
  project's section text at column 7. Eric: the ratio may differ between pages "as long as they follow the same underlying grid".
- All type starts on the same edges, from `--cols`: the margin, `--x` (portrait, names, overviews, the page links),
  then halves and quarters of the rest. Eric notices near-misses; don't add an edge or position by eye.
- PP Neue Montreal 500, four sizes: `--body`, `--small` for Archives captions, text under or beside case study images, and all chips, `--lead` for the page links, `--bio` for the bio and project names; black and gray only.
- Index's bio sits about 3px below the portrait's top edge on purpose (Eric: aligned "optically"); don't make it exact.
- Above 2560px the page stops growing and is centred; the bottom blur stays full width.
- Above 1920px, Index's words use at most 90% of their column (Eric's ask).
- On Index the logo stays fixed and the rest scrolls past it (Eric's ask).
- The portrait keeps its shape at every size; the text under it may scroll (Eric's call, over fitting one screen).
- Work (`/work`) is whole thumbnails in three columns (two from 600 to 1023px, one on phones), dealt in order; what is left after the last full row goes in the shortest column (Eric's ask). Archives is equal squares on the same three columns, each piece whole inside.
- Work and Archives cards zoom 3% inside their frame on hover and give 1.5% under a press (Eric's ask: they must read as clickable), by the `emil-design-eng` rules: transforms only, hover only for a mouse, none with reduced motion.
- The labels over Work and Archives have no background (Eric's ask); `useInk` turns each black or white to suit the image behind it, splitting a word where an image's edge crosses it. `mix-blend-mode: difference` was tried: it tints them on coloured images. Below 1024px they keep a white background, under the top bar.
- Pages change by `turn.ts` (View Transitions; Eric asked for "something a bit more interesting" than the fog; "i mostly like it"): Index, Work and Archives lie side by side and slide the way the dot moves; a Work card grows into its case study's first image and back. The two pictures swap out of focus, because the artwork rarely matches.
  So a slow connection doesn't break it: Work fetches every project's small still ahead (`prepareAll`), the hero and name render before the layout file
  has loaded (`heroOf`), over a 24px blur that is in the bundle (`tiny.json`), and the large image waits for the change to finish (`settled`). Image heroes load a 2800px
  webp (`-hero-full`), originals only on larger screens. All of these come from `npm run media`, so run it when a hero changes.
  Browsers without it get the fog dissolve, and reduced motion a fade. Browser back/forward and ⌘K are instant. Esc goes one step up (Eric's ask), a project to Work and Work or Archives to Index, moving as the links do; an open archive piece or ⌘K takes the first press. Undo it by removing `setTurn` from `turn.ts`.
- Images load over a flat `--hold` (#f7f8f9) placeholder in their own shape, which fades off once they are ready: no fog on images here,
  nothing moves (Eric: "something subtler"). Any `data-fog` box needs its size before the image loads. Fog is still how pages leave where `turn.ts` can't run.
- Work and Archives open with `ListHead`, to Eric's layout: years ("2018—26"), from `--x` the page and its count, and from the fourth column a sentence on two
  even lines, level with them. Below 1024px there are no years and no sentence (Eric's ask). The sentence scrolls away; the rest is sticky. Archives has no sentence (Eric removed it). Years and counts come from the data; never type them in.
- Archives has view controls from the fourth column, set like the page links (current black, others gray): Large, Small (twice the columns) and
  List (names, years and types, the types in chips (Eric's ask), with light gray lines, the one pointed at shown large on the left). Short looping .mp4s are called
  "GIF" there: add new ones to `LOOPS` in `Archives.tsx`. Changing view keeps the piece at the top in place.
- Only text starting "Fig.1" or "Ex." is a caption, centred under its images (Eric's ask). Titled text in a two-image block is copy: set left, under the right-hand image, or beside a single one. Give it its title with `## `. Section text (`.study__text`) has its title on the images' edge and its copy from column 7, as on Brayden's site; with `--space` above and below it, and 1.6 times that above when a caption or callout comes first (Eric's ask); below 1024px the title is over the copy, 35em at most, the block centred and the lines set left (Eric's ask; commit 4c685d5 has that at every width).
- Case study text: Title Case headings, unspaced em dashes, US spelling; quotes are typed straight and set curly by `typeset`.
- A project (after Eric's old Framer site): from 1024px its name, overview and facts (`.study__side`) stay on the left
  while images and section text scroll from column 4: three columns to seven, after braydenpetersen.com's case studies (Eric's reference); the facts sit right under the overview, set like Index's jobs, with a light gray line over each and Type and Industry in chips (`.chip`, as in the Archives list; Eric's asks).
  Eric wants it "consistent stylistically with our site". Below that it stacks and nothing of it sticks; the name is at `--bio`, under "← Back" on phones, and from 600 to 1023px there is no Back (all Eric's asks). The Work link returns to the project too. The full-width version before it: commit 013e419. "← Back" returns to Work at that
  project (`state.at`, read by `useScrollMemory`). There is no "Next" at the end (Eric removed it).
- Before this (commit 71364cf): a fixed left side with the logo, bio and page rows, Home as two columns of work,
  and an About page. Other things tried and dropped: a hand-placed Work grid of mixed widths (commit 00fefa9), a numbered project list, a Directory overlay, time rows,
  one big card per project, project colour squares, mono, all caps, rulers.
- The logo, large and small, is Eric's `public/v8/logo.svg`; its art touches both sides of the file. v7 keeps its own.
- `public/ui/portrait-full.webp` is cut from `public/about/photo-mobile.jpg`.
