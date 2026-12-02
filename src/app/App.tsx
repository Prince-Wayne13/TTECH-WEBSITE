import { useEffect } from "react"
import { useRoute } from "./router"
import { PillNav } from "../components/PillNav"
import { Footer } from "../components/Footer"
import { PreviewPanel } from "../components/PreviewPanel"
import { ModalHost } from "../modals"
import { TopProgress } from "../ui/primitives"
import Home from "../pages/Home"
import GetQuote from "../pages/GetQuote"
import QuotePage from "../pages/Quote"
import OrderPage from "../pages/Order"
import Placeholder from "../pages/Placeholder"
import MyJobs from "../pages/MyJobs"
import HowToOrder from "../pages/HowToOrder"
import SignIn from "../pages/SignIn"
import { BackBar } from "../components/BackBar"
import AdminDashboard from "../pages/admin/Dashboard"
import AdminQuote from "../pages/admin/QuoteWorkbench"
import AdminInbox from "../pages/admin/Inbox"
import ComponentSheet from "../pages/ComponentSheet"
import { settleInterrupted } from "./store"

export default function App() {
  const r = useRoute()
  useEffect(() => { settleInterrupted() }, [])
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior }); document.getElementById("hero-title")?.focus({ preventScroll: true }) }, [r.path])
  const k = r.segs[0] ?? ""
  const page = k === "" ? <Home /> : k === "sign-in" ? <SignIn /> : k === "get-a-quote" ? <GetQuote /> : k === "quote" ? <QuotePage /> : k === "order" ? <OrderPage /> : k === "components" ? <ComponentSheet /> : k === "my-quotes" || k === "my-orders" ? <MyJobs /> : k === "how-to-order" ? <HowToOrder /> : k === "admin" ? (r.segs[1] === "quote" ? <AdminQuote /> : r.segs[1] === "inbox" ? <AdminInbox /> : <AdminDashboard />) : <Placeholder />
  return (
    <>
      <div id="app" className="min-h-dvh pb-[56px] md:pb-0">
        <a href="#main" className="sr-only z-[90] bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
        <TopProgress />{k === "admin" ? page : <><PillNav /><BackBar />{page}<Footer /></>}<PreviewPanel />
      </div>
      <ModalHost />
    </>
  )
}
