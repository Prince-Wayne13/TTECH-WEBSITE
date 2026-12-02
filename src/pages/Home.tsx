import { Band } from "../components/Band"
import { HeroBanner, ProductCarousel } from "../components/blocks"
import { useAsync } from "../ui/primitives"
import { api } from "../data/api"
import { PRODUCTS } from "../data/products"
import { img } from "../data/config"
import { SHOP } from "../data/config"
import { openModal, session, useSession, usePreview } from "../app/store"
import { go } from "../app/router"
import type { Product } from "../data/contract"

export function startQuote(product?: string) {
  const to = "/get-a-quote" + (product ? `?product=${product}` : "")
  if (session.get().signedIn) go(to); else openModal("auth", { returnTo: to }) // register first, then back to the chosen product
}
export default function Home() {
  const { pageState } = usePreview(); const { signedIn } = useSession();
  const prods = useAsync(api.products, [pageState]);
  return (
    <main id="main" className="home-depth">
      <Band kind="grid" tone="sky" cover={92} side="left" className="home-end mt-6 pb-10 pt-8 md:mt-8 md:pt-10"><div className="wrap">
        <HeroBanner eyebrow="Digital printing · Lilongwe" title="Print that looks right." text="Banners, stickers, T-shirts, ID cards and large prints. Tell us what you need, and we send you a clear quote. No prices on this site: every job is quoted by our staff."
          primary={{ label: "Get a Quote", onClick: () => startQuote() }} secondary={{ label: "Call Us", href: `tel:${SHOP.phoneTel}` }}
          cards={[
            { title: "Get a Quote", description: "Pick a product, answer a few questions, send your design.", label: "01", pin: "Start", glyph: "banner", src: img("hero/banner.webp"), imageAlt: "Pull-up banners", tone: 0, onClick: () => startQuote(), cta: "Start a request" },
            { title: "My orders", description: signedIn ? "See where each of your jobs is and pay the other half." : "Sign in to see your jobs and where they are.", label: "02", pin: signedIn ? "Open" : "Sign in", glyph: "card", src: img("hero/lanyards.webp"), imageAlt: "Printed ID lanyards", tone: 3, onClick: () => (signedIn ? go("/order/o-1001") : openModal("auth", { returnTo: "/order/o-1001" })), cta: signedIn ? "See my orders" : "Sign in" },
            { title: "How to Order", description: "Quote, accept, pay 50%, send artwork, collect.", label: "03", pin: "Guide", glyph: "large", src: img("hero/gift-bags.webp"), imageAlt: "Branded gift bags", tone: 2, href: "#/how-to-order", cta: "Read the steps" },
          ]} />
      </div></Band>
      <section className="home-end mt-12 pb-14 md:mt-16 md:pb-20" aria-label="Products"><ProductCarousel products={(prods.data as Product[]) ?? []} loading={prods.status === "loading"} error={prods.error} onRetry={prods.retry} onRequest={(p) => startQuote(p.id)} /></section>
    </main>
  )
}
