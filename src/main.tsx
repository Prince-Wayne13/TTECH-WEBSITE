import { createRoot } from "react-dom/client"
import "./styles/index.css"
import App from "./app/App"
import { isUsable, readPairing, loadPairing, DEFAULT_PAIRING } from "./lib/fonts"

// Only the active pairing's files load before first render. The others load when someone opens the font switcher.
let id = readPairing()
if (!isUsable(id)) { id = DEFAULT_PAIRING; document.documentElement.setAttribute("data-font-pairing", id) }
loadPairing(id).finally(() => createRoot(document.getElementById("root")!).render(<App />))
