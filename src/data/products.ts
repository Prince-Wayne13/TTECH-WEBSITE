import type { Product, ProductType, Question, QuestionOption } from "./contract"
import { img } from "./config"

/**
 * Guided questions, kept small for a Malawian print shop: pick a product, then what exactly, then up to 6 short questions.
 * Every question also offers "Not sure" (added by the screen, not listed here). Staff see it as "Needs confirming".
 */
const sw = (value: string, label: string, css: string): QuestionOption => ({ value, label, css })
const colours: QuestionOption[] = [sw("white", "White", "#ffffff"), sw("black", "Black", "#1e2124"), sw("blue", "Blue", "#1f4fa3"), sw("red", "Red", "#b3322e"), sw("green", "Green", "#2f6b4f"), sw("yellow", "Yellow", "#e3b93c")]
const colour = (id: string, label: string, help: string): Question => ({ id, label, type: "swatch", options: colours, help })
const size = (opts: [string, string, number, number][], help = "Shapes are drawn to scale."): Question => ({ id: "size", label: "Size", type: "size", help, options: [...opts.map(([value, label, w, h]) => ({ value, label, wcm: w, hcm: h })), { value: "other", label: "Another size", wcm: 0, hcm: 0 }] })
const qty = (unit: string, min = 1): Question => ({ id: "quantity", label: "How many?", type: "number", min, unit, help: min > 1 ? `Smallest order: ${min}` : undefined })
const choice = (id: string, label: string, opts: [string, string, string?][], help?: string): Question => ({ id, label, type: "choice", help, options: opts.map(([value, l, hint]) => ({ value, label: l, hint })) })
const material = (opts: [string, string, "smooth" | "mesh" | "weave"][]): Question => ({ id: "material", label: "Material", type: "swatch", materialPicker: true, options: opts.map(([value, label, pattern]) => ({ value, label, pattern })), help: "Staff confirm the exact material in your quote." })
const T = (id: string, label: string, hint: string, questions: Question[]): ProductType => ({ id, label, hint, questions })

export const PRODUCTS: Product[] = [
  {
    id: "banners", name: "Banners and pull-up banners", short: "Banners", glyph: "banner", image: img("products/banners.webp"), imageAlt: "Pull-up banners for the Parliament of Malawi",
    blurb: "Banners and roll-up stands for events, shops and churches.", turnaround: "2 to 3 working days",
    artworkRules: ["Send the design at the finished size, or a smaller copy in the same shape.", "Leave 3 cm clear at every edge for hems and eyelets."],
    types: [
      T("rollup", "Pull-up banner", "A roll-up stand that folds into a bag", [size([["r85", "85 × 200 cm", 85, 200], ["r100", "100 × 200 cm", 100, 200]]), qty("banner(s)"), colour("main", "Main colour", "The colour that covers most of the banner."), choice("stand", "Stand", [["with", "Print and stand"], ["print", "Print only (I have a stand)"]])]),
      T("hanging", "Hanging banner", "A flat banner for a wall, fence or street", [size([["b1x2", "1 × 2 m", 100, 200], ["b2x3", "2 × 3 m", 200, 300], ["b3x4", "3 × 4 m", 300, 400]]), qty("banner(s)"), colour("main", "Main colour", "The colour that covers most of the banner."), material([["pvc", "PVC (strong, wipes clean)", "smooth"], ["mesh", "Mesh (lets wind through)", "mesh"]]), choice("finishing", "Finishing", [["eyelets", "Eyelets", "Metal rings to hang it"], ["hem", "Hemmed edges"], ["pockets", "Pole pockets", "Sleeves for a pole"]])]),
      T("backdrop", "Event backdrop", "A big back wall for a stage, wedding or conference", [size([["d2x3", "2 × 3 m", 200, 300], ["d3x4", "3 × 4 m", 300, 400], ["d4x6", "4 × 6 m", 400, 600]]), colour("main", "Main colour", "The colour that covers most of the backdrop."), material([["pvc", "PVC", "smooth"], ["fabric", "Fabric (soft, folds small)", "weave"]]), choice("setup", "Put it up?", [["yes", "Yes, staff put it up", "Extra cost, in your quote"], ["no", "No, I will collect it"]])]),
    ],
  },
  {
    id: "stickers", name: "Stickers and labels", short: "Stickers", glyph: "sticker",
    blurb: "Product labels, logo stickers and car and window stickers.", turnaround: "1 to 2 working days",
    artworkRules: ["Draw the cut line as a separate thin line on its own layer.", "Keep 2 mm clear of the cut line."],
    types: [
      T("label", "Product label", "For bottles, jars, boxes and packets", [size([["s5", "5 × 5 cm", 5, 5], ["s10x5", "10 × 5 cm", 10, 5], ["a6", "A6 (10.5 × 14.8 cm)", 10.5, 14.8]]), qty("labels", 50), material([["gloss", "Gloss vinyl", "smooth"], ["matt", "Matt vinyl", "weave"], ["clear", "Clear film", "mesh"]]), choice("finishing", "Finishing", [["cut", "Cut to shape"], ["sheets", "Square, on sheets"]])]),
      T("car", "Car or minibus sticker", "For doors, windows and bumpers", [size([["s30", "30 × 10 cm", 30, 10], ["s60", "60 × 20 cm", 60, 20], ["s100", "100 × 30 cm", 100, 30]]), qty("sticker(s)"), colour("main", "Main colour", "The main colour of the sticker."), material([["vinyl", "Outdoor vinyl", "smooth"], ["reflect", "Reflective", "mesh"]])]),
      T("window", "Window sticker", "For shop windows and glass doors", [size([["w50", "50 × 70 cm", 50, 70], ["w100", "100 × 140 cm", 100, 140]]), qty("sticker(s)"), choice("look", "Look", [["solid", "Solid colour"], ["frost", "Frosted"], ["see", "See-through from inside"]]), colour("main", "Main colour", "The main colour of the design.")]),
    ],
  },
  {
    id: "tshirts", name: "Branded T-shirts and apparel", short: "T-shirts", glyph: "tshirt", image: img("products/tshirts.webp"), imageAlt: "Branded polo shirts, bags and office items with a logo",
    blurb: "T-shirts, polos and caps with your logo or message.", turnaround: "3 to 5 working days",
    artworkRules: ["Send your logo as a PDF or PNG with a clear background.", "Say if you need a different design on the back."],
    types: [
      T("tshirt", "T-shirt", "Round neck, for events, campaigns and teams", [colour("main", "Shirt colour", "The colour of the shirt."), qty("shirt(s)", 6), size([["chest", "Small logo, chest (10 cm)", 10, 10], ["a4", "A4 front (21 × 30 cm)", 21, 30], ["a3", "A3 front (30 × 42 cm)", 30, 42]], "The size of the print, not the shirt."), choice("method", "Print method", [["heat", "Heat transfer"], ["screen", "Screen print"]]), choice("back", "Print on the back too?", [["no", "No, front only"], ["yes", "Yes, front and back"]])]),
      T("polo", "Polo shirt", "With a collar, for offices, schools and companies", [colour("main", "Shirt colour", "The colour of the shirt."), qty("shirt(s)", 6), choice("logo", "Where is the logo?", [["chest", "Left chest"], ["both", "Chest and back"]]), choice("method", "Method", [["embroidery", "Embroidery"], ["heat", "Heat transfer"]])]),
      T("cap", "Cap", "Branded caps and hats", [colour("main", "Cap colour", "The colour of the cap."), qty("cap(s)", 12), choice("method", "Method", [["embroidery", "Embroidery"], ["heat", "Heat transfer"]]), choice("place", "Where is the logo?", [["front", "Front"], ["front-side", "Front and side"]])]),
    ],
  },
  {
    id: "idcards", name: "PVC ID cards", short: "ID cards", glyph: "card", image: img("products/idcards.webp"), imageAlt: "Printed ID lanyards with card holders",
    blurb: "Staff, student and member cards, business cards and lanyards.", turnaround: "1 to 2 working days",
    artworkRules: ["Send the photo and the details for each card in one file, or a list we can read.", "Photos should be clear and face the camera."],
    types: [
      T("id", "ID card", "Staff, student or member card with a photo", [qty("card(s)", 10), choice("layout", "Layout", [["land", "Across (8.6 × 5.4 cm)"], ["stand", "Standing (5.4 × 8.6 cm)"]]), choice("sides", "Print on", [["one", "One side"], ["two", "Both sides"]]), choice("hole", "Hole for a lanyard?", [["yes", "Yes"], ["no", "No"]]), colour("main", "Main colour", "The main colour of the card.")]),
      T("business", "Business card", "Cards for your shop, company or church", [qty("card(s)", 100), choice("sides", "Print on", [["one", "One side"], ["two", "Both sides"]]), choice("stock", "Card type", [["paper", "Thick paper"], ["pvc", "PVC (plastic)"]]), colour("main", "Main colour", "The main colour of the card.")]),
      T("lanyard", "Lanyard", "The neck strap for an ID card", [qty("lanyard(s)", 20), colour("main", "Strap colour", "The colour of the strap."), choice("print", "Print on the strap", [["logo", "Logo or name"], ["none", "Plain, no print"]]), choice("clip", "Clip", [["hook", "Metal hook"], ["clip", "Plastic clip"]])]),
    ],
  },
  {
    id: "large", name: "Large-format printing", short: "Large format", glyph: "large", image: img("products/large.webp"), imageAlt: "Large printed shop sign",
    blurb: "Posters, shop signs and vehicle branding.", turnaround: "2 to 4 working days",
    artworkRules: ["Send the file at least half the final size, sharp when zoomed in.", "Say if the print will be seen from far away."],
    types: [
      T("poster", "Window poster", "Posters for shop windows, walls and notice boards", [size([["a2", "A2 (42 × 59 cm)", 42, 59.4], ["a1", "A1 (59 × 84 cm)", 59.4, 84.1], ["a0", "A0 (84 × 119 cm)", 84.1, 118.9]]), qty("poster(s)"), material([["paper", "Poster paper", "smooth"], ["vinyl", "Self-adhesive vinyl", "smooth"], ["back", "Backlit film", "mesh"]]), choice("finishing", "Finishing", [["lam", "Laminated"], ["mount", "Mounted on board"], ["trim", "Trimmed only"]]), colour("main", "Main colour", "The main colour of the poster.")]),
      T("sign", "Shop sign", "A sign for the front of your shop or office", [size([["g1", "1 × 0.5 m", 100, 50], ["g2", "2 × 1 m", 200, 100], ["g3", "3 × 1 m", 300, 100]]), choice("kind", "Type", [["flex", "Flex banner on a frame", "Lowest price"], ["acrylic", "Acrylic or board", "Lasts longer"], ["light", "Lit box sign", "Lights up at night"]]), colour("main", "Main colour", "The main colour of the sign."), choice("setup", "Put it up?", [["yes", "Yes, staff put it up", "Extra cost, in your quote"], ["no", "No, I will collect it"]])]),
      T("vehicle", "Vehicle branding", "Stickers and wraps for cars, trucks and motorbike boxes", [choice("vehicle", "Which vehicle?", [["bike", "Motorbike box"], ["car", "Car or pick-up"], ["truck", "Truck or lorry"]]), choice("cover", "How much to cover?", [["part", "Doors or sides only"], ["full", "The whole vehicle"]]), qty("vehicle(s)"), colour("main", "Main colour", "The main colour of the design."), choice("setup", "Put it on?", [["yes", "Yes, staff fit it", "Extra cost, in your quote"], ["no", "No, I will collect it"]])]),
    ],
  },
]
export const productById = (id: string) => PRODUCTS.find((p) => p.id === id)
export const typeOf = (p: Product, kind?: string) => p.types.find((t) => t.id === kind)
export const questionsFor = (p: Product, kind?: string): Question[] => typeOf(p, kind)?.questions ?? []
export const optionLabel = (p: Product, kind: string | undefined, qid: string, value: any) => {
  if (value === "unsure") return "Not sure"
  return questionsFor(p, kind).find((q) => q.id === qid)?.options?.find((o) => o.value === value)?.label ?? (value ?? "")
}
