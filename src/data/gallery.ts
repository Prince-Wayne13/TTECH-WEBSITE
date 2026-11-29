import { img } from "./config"
import type { ProductId } from "./contract"

/** Extra photos for the home page. `product` is only set where the item fits one of the quote products. */
export type GalleryItem = { id: string; title: string; src: string; alt: string; product?: ProductId }
const g = (id: string, title: string, file: string, alt: string): GalleryItem => ({ id, title, src: img("gallery/" + file), alt })
export const GALLERY: GalleryItem[] = [
  g("gift-bags", "Branded gift bags", "gift-bags.webp", "Black and gold gift bags with a printed label"),
  g("gift-set-black", "Gift set: flask, pen and diary", "gift-set-black.webp", "Boxed gift set with a black flask, pen and 2026 diary"),
  g("gift-set-open", "Corporate diary gift box", "gift-set-open.webp", "Open gift box with a black diary, pen and flask"),
  g("gold-box", "Gold presentation box", "gold-box.webp", "Gold gift box with a diary, pens and a keyring"),
  g("ashleys", "Branded flask and gift bag", "ashleys-set.webp", "Black flask, pen and gift bag with a printed logo"),
  g("thank-you", "Thank-you gift boxes", "thank-you-boxes.webp", "Gold and black boxes printed with Thank You"),
  g("flasks", "Flasks, bottles and awards", "flasks-trophy.webp", "Branded steel bottles, headphones and a glass award"),
  g("quotation", "Quotation books", "quotation-books.webp", "Stack of printed quotation books"),
  g("physics", "Printed and bound book", "physics-book.webp", "Printed textbook cover held up to the camera"),
  g("book-stack", "Book printing and binding", "book-stack.webp", "Tall stack of printed and bound books"),
  g("phone-case", "Custom printed phone case", "phone-case.webp", "Phone case printed with a bible verse and bows"),
  g("fan", "Custom printed disc", "fan-disc.webp", "Round printed disc with a portrait on an orange background"),
]
