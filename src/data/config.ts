/**
 * Everything the business has not confirmed lives here, labelled PLACEHOLDER.
 * (SRS section 3 and 16: contacts, bank, hours, turnaround, product options are not final.)
 */
export const PH = " (placeholder)"
/** Public image path that works with base \"./\" and the hash router. */
export const img = (path: string) => import.meta.env.BASE_URL + "images/" + path
export const SHOP = {
  name: "T-Tech Suppliers & General Dealers Ltd",
  short: "T-Tech",
  phone: "+265 988 231 291",
  phoneTel: "+265988231291",
  whatsappNumber: "265988231291",
  whatsappShow: "+265 988 231 291",
  email: "hello@ttech.example" + PH,
  address: "Citymall, Standard Bank corridor, Room 5 on the left, Lilongwe",
  mapUrl: "https://maps.google.com/?q=City+Mall+Lilongwe",
  hours: [
    { days: "Monday to Friday", time: "08:00 to 17:00" + PH },
    { days: "Saturday", time: "08:00 to 13:00" + PH },
    { days: "Sunday", time: "Closed" + PH },
  ],
  bring: ["Your order number", "A photo ID" + PH, "The person who ordered, or a note from them" + PH],
}
export const waLink = (text: string) => `https://wa.me/${SHOP.whatsappNumber}?text=${encodeURIComponent(text)}`

export const NAV = [
  { key: "home", label: "Home", href: "#/" },
  { key: "products", label: "Products", href: "#/products" },
  { key: "quote", label: "Get a quote", href: "#/get-a-quote" },
  { key: "quotes", label: "My quotes", href: "#/my-quotes" },
  { key: "orders", label: "My orders", href: "#/my-orders" },
]

/** Footer branch menus, generated from here. Public pages only. */
export const FOOTER_MENUS = [
  { id: "nav", title: "Navigation", items: [
    { id: "home", label: "Home", href: "#/" },
    { id: "products", label: "Products", href: "#/products", children: [
      { id: "banners", label: "Banners and pull-up banners", href: "#/get-a-quote?product=banners" },
      { id: "stickers", label: "Stickers and labels", href: "#/get-a-quote?product=stickers" },
      { id: "tshirts", label: "Branded T-shirts and apparel", href: "#/get-a-quote?product=tshirts" },
      { id: "idcards", label: "PVC ID cards", href: "#/get-a-quote?product=idcards" },
      { id: "large", label: "Large-format printing", href: "#/get-a-quote?product=large" },
    ] },
    { id: "portfolio", label: "Portfolio", href: "#/portfolio" },
    { id: "how", label: "How to order", href: "#/how-to-order" },
    { id: "quote", label: "Get a quote", href: "#/get-a-quote" },
  ] },
  { id: "info", title: "Info", items: [
    { id: "about", label: "About us", href: "#/about" },
    { id: "services", label: "Services", href: "#/services" },
    { id: "faq", label: "FAQs", href: "#/faqs" },
    { id: "contact", label: "Contact us", href: "#/contact" },
    { id: "artwork", label: "Artwork guidelines", href: "#/artwork-guidelines" },
    { id: "policies", label: "Policies", href: "#/policies" },
  ] },
]

export const QUOTE_STEPS = [
  { id: "1", label: "Pick a product" },
  { id: "2", label: "Details" },
  { id: "3", label: "Your design" },
  { id: "4", label: "Review" },
]
export const PAY_STEPS = [
  { id: "read", label: "Read" },
  { id: "agree", label: "Agree" },
  { id: "pay", label: "Pay 50%" },
]
export const ORDER_FLOW = ["Quote sent", "Awaiting payment", "Artwork review", "In production", "Ready", "Completed"] as const

export const FILE_RULES = { types: ["PDF", "JPG", "PNG", "ZIP"], accept: ".pdf,.jpg,.jpeg,.png,.zip", maxMB: 10 }
export const ARTWORK_RULES_COMMON = [
  "Size: make the file the same size as the finished print, or the same shape at a larger size." + PH,
  "Sharpness: pictures should be sharp when zoomed in. Blurry pictures print blurry." + PH,
  "Colours: screens look different from print. Colours can change a little." + PH,
  "Margins: keep words and logos away from the edge so nothing is cut off." + PH,
]
/** Voice notes: Opus at 24 kbps is about 180 KB a minute. 2 min a note, 4 min and 4 notes a product. */
export const VOICE_LIMITS = { maxSeconds: 120, totalSeconds: 240, maxNotes: 4, bitrate: 24000, warnNoteSeconds: 15, warnTotalSeconds: 30, maxMB: 5 }
export const NOT_SURE = "unsure"
export const NEEDS_CONFIRMING = "Needs confirming"
/** Sample staff logins for the design review. The real site uses a secure sign-in. */
export const STAFF_LOGINS: Record<string, string> = { "prince@ttech.example": "Prince", "galf@ttech.example": "Galf" }
export const METHODS = [
  { id: "airtel", label: "Airtel Money", blurb: "Pay with your Airtel Money number.", online: true, phone: true,
    lines: ["We send a payment request to your phone through PayChangu.", "Approve it with your PIN. We confirm the payment straight away."] },
  { id: "tnm", label: "TNM Mpamba", blurb: "Pay with your TNM Mpamba number.", online: true, phone: true,
    lines: ["We send a payment request to your phone through PayChangu.", "Approve it with your PIN. We confirm the payment straight away."] },
  { id: "card", label: "Bank card", blurb: "Visa or Mastercard on the PayChangu page.", online: true, phone: false,
    lines: ["You go to the secure PayChangu page to enter your card.", "We never see your card details."] },
  { id: "cash", label: "Cash at the shop", blurb: "Pay at the shop. Staff record it.", online: false, phone: false,
    lines: ["Pay at the shop during opening hours.", "Staff record the payment on the website, then your order is created."] },
] as const
export const MESSAGE_CARDS = [
  { id: "change", title: "Change my order or quote", desc: "Tell us what to change." },
  { id: "mistake", title: "Report a mistake", desc: "Something is wrong with my job." },
  { id: "complaint", title: "Complaint", desc: "I am not happy." },
  { id: "suggestion", title: "Suggestion", desc: "An idea to improve." },
  { id: "question", title: "Question", desc: "I need an answer." },
  { id: "other", title: "Other", desc: "Something else." },
] as const

/** Modal registry: title, size and variant come from here, not from the pop-up code. */
export const MODALS: Record<string, { title: string; size: "sm" | "md" | "lg"; variant: "confirm" | "form" | "destructive" }> = {
  slideshow: { title: "Past work", size: "lg", variant: "form" },
  talk: { title: "Talk to staff", size: "sm", variant: "form" },
  message: { title: "Something is wrong or needs changing", size: "md", variant: "form" },
  viewer: { title: "Past work", size: "lg", variant: "form" },
  auth: { title: "Register or sign in", size: "sm", variant: "form" },
  rules: { title: "Artwork rules", size: "sm", variant: "confirm" },
  remove: { title: "Remove this product?", size: "sm", variant: "destructive" },
  sent: { title: "Request sent", size: "sm", variant: "confirm" },
  terms: { title: "Terms", size: "md", variant: "confirm" },
  proof: { title: "Proof of payment", size: "md", variant: "confirm" },
  revive: { title: "Revive this quote?", size: "sm", variant: "confirm" },
  balance: { title: "Pay the other 50%", size: "md", variant: "form" },
  upload: { title: "Upload artwork", size: "md", variant: "form" },
  file: { title: "File preview", size: "md", variant: "confirm" },
  collect: { title: "Collection details", size: "sm", variant: "confirm" },
}

/** Skeletons are drawn from these layouts so loading looks like the real page. */
export type Bone = { w?: string; h: number; cols?: number; gap?: number }
export const SKELETONS: Record<string, Bone[]> = {
  grid: [{ h: 40, w: "60%" }, { h: 220, cols: 4, gap: 24 }],
  carousel: [{ h: 420, cols: 3, gap: 24 }],
  quote: [{ h: 24, w: "40%" }, { h: 160 }, { h: 300 }],
  order: [{ h: 24, w: "40%" }, { h: 96 }, { h: 220 }, { h: 220 }],
  form: [{ h: 20, w: "30%" }, { h: 56 }, { h: 56 }, { h: 56 }, { h: 120 }],
}
