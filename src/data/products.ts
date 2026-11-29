import type { Product, Question, QuestionOption } from "./contract"
import { PH, img } from "./config"

/** ALL OPTIONS BELOW ARE PLACEHOLDERS. SRS section 16: product list, guided questions and sizes are not final. */
const sw = (value: string, label: string, css: string): QuestionOption => ({ value, label, css })
const colours: QuestionOption[] = [sw("white", "White", "#ffffff"), sw("black", "Black", "#1e2124"), sw("navy", "Navy", "#1f3a5f"), sw("red", "Red", "#b3322e"), sw("green", "Green", "#2f6b4f"), sw("yellow", "Yellow", "#e3b93c")]
const size = (id: string, opts: [string, string, number, number][], help?: string): Question => ({ id, label: "Size", type: "size", required: true, help: (help ?? "Shapes are drawn to scale.") + PH, options: opts.map(([value, label, w, h]) => ({ value, label, wcm: w, hcm: h })) })
const qty = (min: number, unit: string): Question => ({ id: "quantity", label: "How many?", type: "number", required: true, min, unit, help: `Smallest order: ${min}` + PH })
const choice = (id: string, label: string, opts: [string, string, string?][], help?: string): Question => ({ id, label, type: "choice", options: opts.map(([value, l, hint]) => ({ value, label: l, hint })), help })
const material = (opts: [string, string, "smooth" | "mesh" | "weave"][]): Question => ({ id: "material", label: "Material", type: "swatch", materialPicker: true, required: true, options: opts.map(([value, label, pattern]) => ({ value, label, pattern })), help: "Pick the feel you want. Staff confirm the exact material in your quote." + PH })

export const PRODUCTS: Product[] = [
  {
    id: "banners", name: "Banners and pull-up banners", short: "Banners", glyph: "banner", image: img("products/banners.webp"), imageAlt: "Pull-up banners for the Parliament of Malawi",
    blurb: "Hanging banners and roll-up stands for events, shops and churches.", turnaround: "2 to 3 working days" + PH,
    artworkRules: ["Send the design at the finished size, or a smaller copy in the same shape." + PH, "Leave 3 cm clear at every edge for hems and eyelets." + PH],
    questions: [
      { id: "main", label: "Main colour", type: "swatch", options: colours, help: "The colour that covers most of the banner." },
      { id: "side", label: "Side colour", type: "swatch", options: colours, help: "The colour for words, borders and small shapes." },
      size("size", [["roll85", "Pull-up 85 × 200 cm", 85, 200], ["roll100", "Pull-up 100 × 200 cm", 100, 200], ["b1x2", "Banner 100 × 200 cm", 100, 200], ["b2x3", "Banner 200 × 300 cm", 200, 300], ["other", "Another size (tell us in the next step)", 0, 0]]),
      qty(1, "banner(s)"),
      material([["pvc", "PVC (strong, wipes clean)", "smooth"], ["mesh", "Mesh (lets wind through)", "mesh"], ["fabric", "Fabric (soft, folds small)", "weave"]]),
      choice("finishing", "Finishing", [["hem", "Hemmed edges", "Folded and stitched edges"], ["eyelets", "Eyelets", "Metal rings to hang it"], ["pockets", "Pole pockets", "Sleeves for a pole"], ["none", "No finishing"]]),
    ],
  },
  {
    id: "stickers", name: "Stickers and labels", short: "Stickers", glyph: "sticker",
    blurb: "Product labels, logo stickers and window stickers, cut to the shape you need.", turnaround: "1 to 2 working days" + PH,
    artworkRules: ["Draw the cut line as a separate thin line on its own layer." + PH, "Keep 2 mm clear of the cut line." + PH],
    questions: [
      { id: "main", label: "Main colour", type: "swatch", options: colours },
      { id: "side", label: "Second colour", type: "swatch", options: colours },
      size("size", [["s5", "5 × 5 cm", 5, 5], ["s10x5", "10 × 5 cm", 10, 5], ["s10", "10 × 10 cm", 10, 10], ["a6", "A6 (10.5 × 14.8 cm)", 10.5, 14.8], ["other", "Another size", 0, 0]]),
      qty(50, "stickers"),
      material([["gloss", "Gloss vinyl", "smooth"], ["matt", "Matt vinyl", "weave"], ["clear", "Clear film", "mesh"]]),
      choice("finishing", "Finishing", [["cut", "Cut to shape"], ["sheets", "Square, on sheets"], ["lam", "Laminated (scratch resistant)"], ["none", "No finishing"]]),
    ],
  },
  {
    id: "tshirts", name: "Branded T-shirts and apparel", short: "T-shirts", glyph: "tshirt", image: img("products/tshirts.webp"), imageAlt: "Branded polo shirts, bags and office items with a logo",
    blurb: "T-shirts, polos and work wear with your logo or message.", turnaround: "3 to 5 working days" + PH,
    artworkRules: ["Send your logo as a PDF or PNG with a clear background." + PH, "Say if you need a different design on the back." + PH],
    questions: [
      { id: "main", label: "Shirt colour", type: "swatch", options: colours },
      { id: "side", label: "Print colour", type: "swatch", options: colours },
      size("size", [["chest", "Small logo, chest (10 cm)", 10, 10], ["a4", "A4 front (21 × 30 cm)", 21, 30], ["a3", "A3 front (30 × 42 cm)", 30, 42], ["other", "Another print size", 0, 0]], "The size of the print, not the shirt. Shirt sizes come next in your design notes."),
      qty(6, "shirt(s)"),
      material([["cotton", "Cotton (soft, breathes)", "weave"], ["poly", "Polyester (dries fast)", "smooth"], ["polo", "Polo knit", "mesh"]]),
      choice("finishing", "Print method", [["heat", "Heat transfer"], ["screen", "Screen print"], ["embroidery", "Embroidery"]]),
    ],
  },
  {
    id: "idcards", name: "PVC ID cards", short: "ID cards", glyph: "card", image: img("products/idcards.webp"), imageAlt: "Printed ID lanyards with card holders",
    blurb: "Staff, student and member cards in strong PVC.", turnaround: "1 to 2 working days" + PH,
    artworkRules: ["Send the photo and the details for each card in one file, or a list we can read." + PH, "Photos should be clear and face the camera." + PH],
    questions: [
      { id: "main", label: "Card colour", type: "swatch", options: colours },
      { id: "side", label: "Text colour", type: "swatch", options: colours },
      size("size", [["cr80", "Standard card 8.6 × 5.4 cm", 8.6, 5.4], ["vert", "Standing card 5.4 × 8.6 cm", 5.4, 8.6]]),
      qty(10, "card(s)"),
      material([["pvc", "PVC 0.76 mm (standard)", "smooth"], ["matt", "PVC matt finish", "weave"]]),
      choice("finishing", "Finishing", [["glossy", "Gloss"], ["matte", "Matt"], ["hole", "Hole for a lanyard"], ["none", "None"]]),
    ],
  },
  {
    id: "large", name: "Large-format printing", short: "Large format", glyph: "large", image: img("products/large.webp"), imageAlt: "Large printed shop sign",
    blurb: "Posters, canvas, vinyl and backlit prints, from A2 and up.", turnaround: "2 to 4 working days" + PH,
    artworkRules: ["Send the file at least half the final size, sharp when zoomed in." + PH, "Say if the print will be seen from far away." + PH],
    questions: [
      { id: "main", label: "Main colour", type: "swatch", options: colours },
      { id: "side", label: "Side colour", type: "swatch", options: colours },
      size("size", [["a2", "A2 (42 × 59 cm)", 42, 59.4], ["a1", "A1 (59 × 84 cm)", 59.4, 84.1], ["a0", "A0 (84 × 119 cm)", 84.1, 118.9], ["other", "Another size", 0, 0]]),
      qty(1, "print(s)"),
      material([["paper", "Poster paper", "smooth"], ["canvas", "Canvas", "weave"], ["vinyl", "Self-adhesive vinyl", "smooth"], ["back", "Backlit film", "mesh"]]),
      choice("finishing", "Finishing", [["lam", "Laminated"], ["mount", "Mounted on board"], ["trim", "Trimmed only"], ["none", "None"]]),
    ],
  },
]
export const productById = (id: string) => PRODUCTS.find((p) => p.id === id)
export const optionLabel = (p: Product, qid: string, value: any) => p.questions.find((q) => q.id === qid)?.options?.find((o) => o.value === value)?.label ?? (value ?? "")
