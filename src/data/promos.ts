import { img } from "./config"
import type { ProductId } from "./contract"

/** Real T-Tech flyers shown on the home page. `product` pre-selects that product when the visitor asks for a quote. */
export type Promo = { id: string; title: string; text: string; src: string; alt: string; product?: ProductId }
const f = (id: string, title: string, text: string, file: string, product?: ProductId): Promo => ({ id, title, text, src: img("promos/" + file), alt: "T-Tech flyer: " + title.toLowerCase(), product })
export const PROMOS: Promo[] = [
  f("pvc", "PVC card printing", "IDs, business cards and tags in premium quality.", "pvc-card-printing.webp", "idcards"),
  f("large", "Large format printing", "Banners, vinyl, contravision, flags and wallpapers.", "large-format-printing.webp", "large"),
  f("corporate", "Corporate printing and branding", "Shirts, mugs, umbrellas and office items with your logo.", "corporate-printing-branding.webp", "tshirts"),
  f("calendars", "2027 calendars", "Wall, desk and single sheet calendars in all sizes.", "2027-calendars.webp"),
  f("binding", "Digital printing and binding", "Magazines, books, brochures and booklets.", "digital-printing-binding.webp"),
  f("capacity", "When capacity meets quality", "Printing and heat press branding under one roof.", "capacity-meets-quality.webp"),
  f("vehicle", "Vehicle and truck branding", "Banners, calendars, ID cards, T-shirts, flasks and more.", "promo-truck-branding.webp", "large"),
  f("week", "Premium prints for your brand", "Custom logo shirts, bags and promotional items.", "new-week-brand.webp", "tshirts"),
]
