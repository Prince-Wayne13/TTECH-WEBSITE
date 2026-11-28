# T-Tech Token Sheet (Deliverable 2)

Source of truth in code: `src/styles/index.css` (colours, radius, type), `src/tokens/font-pairings.json` (pairings). Values follow the build prompt; where the older `_Shared/Tokens/Design tokens.md` conflicts (blue #2563EB primary, 8 to 30px radii, soft shadows), the prompt wins and the conflict is listed at the end.

## Colour (shadcn semantic names)
| Token | Value | Use |
|---|---|---|
| `--background` | #EBEBEB | Page |
| `--muted` | #F5F5F5 | Surface 2: hero panel, soft fills |
| `--card` | #FFFFFF | Surface 3: cards, modals, fields' panels |
| `--primary` | #1E2124 | Near-black buttons and active marks |
| `--footer` | #000000 | Footer (hairline #3A3A3A, muted text #8A8A8A) |
| `--accent` | #0F6CBD | ONE accent per screen: links, focus ring, active tick |
| `--border` | #D6D6D6 | 1px hairlines |
| `--foreground` | #242424 | Text. Never pure black for text |
| `--muted-foreground` | #616161 | Secondary text (5.2:1 on page, AA) |
| `--destructive` | #A4262C | Destructive pop-up primary and error text only |
CMYK colours appear only in the footer registration strip and never as UI accents.

## Radius (above 6px is a bug)
`--radius-none` 0 (inputs, branch menu) · `--radius-ctl` 2px (buttons, cards, tags, pills, swatches, radio markers) · `--radius-modal` 4px · `--radius-voice` 6px · full circle only for avatars, status dots and the spinner ring (`.round`). The check script found no element over 6px on any page.

## Pills and buttons
| Size | Height | Padding | Icon | Gap | Label |
|---|---|---|---|---|---|
| S | 28px | 12px | 16px | 8px | 12px / 600 |
| M | 36px | 16px | 16px | 8px | 14px / 600 |
| L | 44px | 20px | 20px | 8px | 14px / 600 |
On touch screens the tappable area grows to 44px with an invisible extension (`.hit`).

## Type
Display `clamp(40px, 8vw, 96px)`, heavy (weight per pairing) · Page 28 · Section 20 · Card 16 · Body 14 · Caption 12. Display uses `--font-display` with `--display-weight`, `--display-tracking`, `--display-leading`, `--display-case`.

## Space, grid, elevation, motion
8px spacing · 12 columns · 1200px max · 24px gutters · elevation `0 1px 2px rgba(0,0,0,.08)` (borders preferred) · motion 150 to 200ms ease-out, no bounce, off with reduced motion · modal backdrop `rgba(0,0,0,.4)` plus 3px blur.

## Font pairings
Shape per pairing: `{ id, label, display, body, mono?, weight, letter-spacing, line-height, size-adjust }`. Components never name a font: they read `--font-display`, `--font-body`, `--font-mono`, remapped by `data-font-pairing` on `<html>` (CSS generated from the JSON by `scripts/gen-fonts.mjs`).

| id | Label | Weight | Tracking | Leading | Size-adjust | Case | Status | Licence note |
|---|---|---|---|---|---|---|---|---|
| `public-source` | Public Sans + Source Sans 3 | 800 | -0.025em | 0.92 | 100% | uppercase | Loadable | OFL (self-hosted via @fontsource) |
| `jakarta-plex` | Plus Jakarta Sans + IBM Plex Sans | 800 | -0.03em | 0.94 | 98% | uppercase | Loadable | OFL (self-hosted via @fontsource) |
| `playfair-source` | Playfair Display + Source Sans 3 | 500 | 0.04em | 1.02 | 92% | uppercase | Loadable | OFL (self-hosted via @fontsource). Playfair has no weight below 400, so 500 is the lightest practical. |
| `poppins-lora` | Poppins + Lora | 800 | -0.03em | 0.95 | 96% | uppercase | Loadable | OFL (self-hosted via @fontsource) |
| `crimson-oxygen` | Crimson Text + Oxygen | 700 | 0.01em | 0.98 | 108% | uppercase | Loadable | OFL (self-hosted via @fontsource) |
| `satisfy-baskerville` | Satisfy + Libre Baskerville | 400 | 0 | 1.05 | 100% | none | Loadable | OFL (self-hosted via @fontsource). Script type is a stress test; not recommended as the calm default. |
| `dmsans-jost` | DM Sans + Jost | 800 | -0.03em | 0.94 | 100% | uppercase | Loadable | OFL (self-hosted via @fontsource) |
| `montserrat-charter` | Montserrat + Charter | 800 | -0.02em | 0.95 | 100% | uppercase | **BLOCKED** | Montserrat is OFL. Charter is not in _Shared, not in @fontsource, and not a web font here. Bitstream Charter ships under its own licence: verify, then supply woff2 files. |
| `butler-roboto` | Butler + Roboto | 800 | 0 | 1 | 100% | uppercase | **BLOCKED** | Butler is a Font Squirrel download, not in _Shared or npm. Check its licence for web embedding and supply woff2 files before enabling. |
| `noah-georgia` | Noah + Georgia | 700 | 0 | 1 | 100% | none | **BLOCKED** | Noah has no licence on file. Georgia is a Microsoft system font: it cannot be self-hosted, only used if the visitor's device has it. |

How it behaves: saved in `localStorage` and applied by a tiny inline script before first paint; `font-display: swap`; only the active pairing's files load at start, the others load when the switcher opens; each pairing has size-adjusted local fallbacks (`size-adjust` values are estimates to be measured before launch). Preview rows use `data-font-pairing` so they show the real fonts. Switching never broke layout in the two pairings shown on each page, nor in Playfair on the quote page.
Preload: the build does not yet emit `<link rel=preload>` for the active pairing (file names are hashed). Add this at deployment.

### Fonts that cannot be loaded here (flagged)
- **Butler**: not in `_Shared` or npm. Font Squirrel lists it, but web-embedding terms must be checked and woff2 files supplied.
- **Charter**: same. Bitstream Charter has its own licence: verify, then supply files.
- **Noah**: no licence on file.
- **Georgia**: Microsoft system font. Cannot be self-hosted; works only where the device has it.
- Caveat (handwriting) and Crimson Pro are not used; see pairing notes.
All loadable fonts are OFL via `@fontsource`, self-hosted.

## Conflicts with the older tokens note (resolved in favour of the prompt)
Primary blue #2563EB → near-black #1E2124 with one blue accent. Background #F8FAFC → #EBEBEB. Radius 8 to 30px → 0/2/4/6px. Soft multi-layer card shadow → border plus 1px elevation. Spring transition → 150 to 200ms ease-out. The note's "Cutout card" pill actions and rounded-3xl are restyled flat.
