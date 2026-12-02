import { img, SHOP } from "../data/config"
import { cx } from "../lib/cx"
/** The T-Tech icon. `mark` is the icon alone, for tight spaces. Without it, the icon sits beside the T-Tech name. */
export const Logo = ({ className = "h-8", mark = false }: { className?: string; mark?: boolean }) => mark
  ? <img src={img("logo-mark.webp")} alt="T-Tech" className={cx("w-auto select-none", className)} draggable={false} />
  : <span className="inline-flex items-center gap-2.5"><img src={img("logo-mark.webp")} alt="" aria-hidden="true" className={cx("w-auto select-none", className)} draggable={false} /><span className="display !text-[20px] !leading-none" aria-label={SHOP.name}>T-Tech</span></span>
