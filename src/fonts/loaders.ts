// Lazy loaders per pairing id. Only the active pairing is fetched at start;
// the others load when the person previews them. Font names live in
// tokens/font-pairings.json; this file only knows which files to fetch.
type Loader = () => Promise<unknown>
const mono: Loader = () => import("@fontsource/ibm-plex-mono/400.css")
export const FONT_LOADERS: Record<string, Loader> = {
  "public-source": () => Promise.all([import("@fontsource/public-sans/800.css"), import("@fontsource/source-sans-3/400.css"), import("@fontsource/source-sans-3/600.css"), mono()]),
  "jakarta-plex": () => Promise.all([import("@fontsource/plus-jakarta-sans/800.css"), import("@fontsource/ibm-plex-sans/400.css"), import("@fontsource/ibm-plex-sans/600.css"), mono()]),
  "playfair-source": () => Promise.all([import("@fontsource/playfair-display/500.css"), import("@fontsource/source-sans-3/400.css"), import("@fontsource/source-sans-3/600.css"), mono()]),
  "poppins-lora": () => Promise.all([import("@fontsource/poppins/800.css"), import("@fontsource/lora/400.css"), import("@fontsource/lora/600.css"), mono()]),
  "crimson-oxygen": () => Promise.all([import("@fontsource/crimson-text/700.css"), import("@fontsource/oxygen/400.css"), import("@fontsource/oxygen/700.css"), mono()]),
  "satisfy-baskerville": () => Promise.all([import("@fontsource/satisfy/400.css"), import("@fontsource/libre-baskerville/400.css"), import("@fontsource/libre-baskerville/700.css"), mono()]),
  "dmsans-jost": () => Promise.all([import("@fontsource/dm-sans/800.css"), import("@fontsource/jost/400.css"), import("@fontsource/jost/600.css"), mono()]),
}
