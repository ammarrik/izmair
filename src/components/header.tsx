import { Link } from "@tanstack/react-router"

import { Logo } from "./logo"
import { button } from "./ui"

const navLink =
    "relative py-1 text-sm text-ink-soft transition-colors hover:text-ink"

/** Honey underline on the active route, drawn just below the text. */
const navActive =
    "relative py-1 text-sm text-ink after:absolute after:-bottom-0.5 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-honey"

export function Header() {
    return (
        <header className="border-line bg-canvas/85 sticky top-0 z-40 border-b backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
                <Link
                    to="/"
                    className="text-ink flex items-center gap-2.5 transition-opacity hover:opacity-80"
                >
                    <Logo className="size-5.5" />
                    <span className="font-display text-[1.0625rem] font-semibold tracking-[-0.02em]">
                        SableHive
                    </span>
                </Link>

                <div className="flex items-center gap-6 sm:gap-8">
                    <nav className="flex items-center gap-6 sm:gap-8">
                        <Link
                            to="/automations"
                            className={navLink}
                            activeProps={{ className: navActive }}
                        >
                            Automations
                        </Link>
                        <Link
                            to="/contact"
                            className={`${navLink} hidden sm:block`}
                            activeProps={{
                                className: `${navActive} hidden sm:block`,
                            }}
                        >
                            Contact
                        </Link>
                    </nav>
                    <Link to="/automations" className={button({ size: "sm" })}>
                        Browse
                    </Link>
                </div>
            </div>
        </header>
    )
}
