import { Button } from "../ui/primitives"
import { go, useRoute } from "../app/router"
/** A Back button under the menu on every page except Home. Goes back one step, or Home if there is nothing to go back to. */
export function BackBar() {
  const r = useRoute(); if (r.path === "/") return null
  return <div className="wrap no-print pt-3"><Button variant="ghost" size="S" icon="arrowLeft" onClick={() => (history.length > 1 ? history.back() : go("/"))}>Back</Button></div>
}
