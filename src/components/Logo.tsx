import { img, SHOP } from "../data/config"
import { cx } from "../lib/cx"
/** The T-Tech logo. `mark` is the icon on its own, for tight spaces. */
export const Logo = ({ className = "h-8", mark = false }: { className?: string; mark?: boolean }) => <img src={img(mark ? "logo-mark.webp" : "logo.webp")} alt={mark ? "T-Tech" : SHOP.name} className={cx("w-auto select-none", className)} draggable={false} />
