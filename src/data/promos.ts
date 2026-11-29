import { img } from "./config"
import type { ProductId } from "./contract"

/** Real T-Tech flyers shown on the home page. `product` pre-selects that product when the visitor asks for a quote. */
export type Promo = { id: string; title: string; text: string; src: string; alt: string; product?: ProductId }
export const PROMOS: Promo[] = [
  { id: "pvc", title: "PVC card printing", text: "IDs, business cards and tags in premium quality.", src: img("promos/pvc-card-printing.webp"), alt: "T-Tech flyer: PVC card printing", product: "idcards" },
  { id: "large", title: "Large format printing", text: "Banners, vinyl, contravision, flags and wallpapers.", src: img("promos/large-format-printing.webp"), alt: "T-Tech flyer: large format printing", product: "large" },
  { id: "corporate", title: "Corporate printing and branding", text: "Shirts, mugs, umbrellas and office items with your logo.", src: img("promos/corporate-printing-branding.webp"), alt: "T-Tech flyer: corporate printing and branding", product: "tshirts" },
  { id: "calendars", title: "2027 calendars", text: "Wall, desk and single sheet calendars in all sizes.", src: img("promos/2027-calendars.webp"), alt: "T-Tech flyer: order 2027 calendars now" },
]
