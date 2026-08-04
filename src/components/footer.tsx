import { Link } from "@tanstack/react-router"

import { categories } from "#/data/automations"

import { Logo } from "./logo"
import { Reveal } from "./ui"

export function Footer() {
    const footLink = "text-ink-soft text-sm transition-colors hover:text-ink"

    return (
        <footer className="border-line mt-24 border-t">
            <Reveal className="mx-auto max-w-6xl px-6 py-14">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
                    <div>
                        <div className="text-ink flex items-center gap-2.5">
                            <Logo className="size-5" />
                            <span className="font-display text-base font-semibold tracking-[-0.02em]">
                                SableHive
                            </span>
                        </div>
                        <p className="text-ink-soft mt-4 max-w-xs text-sm leading-relaxed">
                            n8n workflows you import, connect, and run on your
                            own instance — each with a written setup guide and
                            thirty days of support.
                        </p>
                    </div>

                    <nav aria-label="Catalogue">
                        <h2 className="text-ink-faint label">Catalogue</h2>
                        <ul className="mt-4 space-y-2.5">
                            <li>
                                <Link to="/automations" className={footLink}>
                                    All automations
                                </Link>
                            </li>
                            {categories.map((category) => (
                                <li key={category}>
                                    <Link
                                        to="/automations"
                                        search={{ category }}
                                        className={footLink}
                                    >
                                        {category}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div>
                        <h2 className="text-ink-faint label">Get in touch</h2>
                        <ul className="mt-4 space-y-2.5">
                            <li>
                                <Link to="/contact" className={footLink}>
                                    Contact us
                                </Link>
                            </li>
                            <li>
                                <Link to="/contact" className={footLink}>
                                    Commission a custom build
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-line text-ink-faint mt-12 flex flex-wrap items-center justify-between gap-3 border-t pt-6 text-xs">
                    <p className="nums">
                        © {new Date().getFullYear()} SableHive
                    </p>
                    <p>Built with n8n. Runs on your instance, not ours.</p>
                </div>
            </Reveal>
        </footer>
    )
}
