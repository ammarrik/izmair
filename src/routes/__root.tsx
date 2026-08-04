import { TanStackDevtools } from "@tanstack/react-devtools"
import {
    createRootRoute,
    HeadContent,
    Link,
    Outlet,
    Scripts,
} from "@tanstack/react-router"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"

import { Footer } from "#/components/footer"
import { Header } from "#/components/header"
import { Logo } from "#/components/logo"
import { button, Reveal } from "#/components/ui"

import appCss from "../styles.css?url"

export const Route = createRootRoute({
    head: () => ({
        meta: [
            { charSet: "utf-8" },
            {
                name: "viewport",
                content: "width=device-width, initial-scale=1",
            },
            {
                title: "SableHive — your next $500/month retainer is one n8n workflow away",
            },
            {
                name: "description",
                content:
                    "Done-for-you n8n automations with white-label rights. Buy once, deploy to unlimited clients, bill hundreds a month. 30-minute setup, 30 days of support.",
            },
        ],
        links: [
            {
                rel: "stylesheet",
                href: appCss,
            },
            {
                rel: "icon",
                type: "image/svg+xml",
                href: "/favicon.svg",
            },
            // PNG fallback for anything that won't take an SVG icon.
            {
                rel: "icon",
                type: "image/png",
                sizes: "32x32",
                href: "/favicon.png",
            },
            {
                rel: "apple-touch-icon",
                sizes: "180x180",
                href: "/apple-touch-icon.png",
            },
        ],
    }),
    shellComponent: RootDocument,
    component: RootLayout,
    notFoundComponent: NotFound,
})

function RootLayout() {
    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}

function NotFound() {
    return (
        <div className="mx-auto max-w-6xl px-6 py-28">
            <Reveal>
                <Logo className="text-line-strong size-10" />
                <p className="text-ink-faint nums mt-8 text-sm">404</p>
                <h1 className="text-ink mt-3 max-w-lg text-4xl sm:text-5xl">
                    This page doesn't exist.
                </h1>
                <p className="text-ink-soft mt-4 max-w-sm leading-relaxed">
                    The automations do, though. Everything we sell is in the
                    catalogue.
                </p>
                <Link
                    to="/automations"
                    className={button({ size: "lg", className: "mt-9" })}
                >
                    Browse automations
                </Link>
            </Reveal>
        </div>
    )
}

function RootDocument({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className="bg-canvas">
            <head>
                {/* Match the browser chrome to --canvas in each theme. These
                    live here rather than in the route's `meta` because router
                    head management dedupes meta by `name`, which would collapse
                    the light/dark pair into whichever came last. */}
                <meta
                    name="theme-color"
                    media="(prefers-color-scheme: light)"
                    content="#f7f4ef"
                />
                <meta
                    name="theme-color"
                    media="(prefers-color-scheme: dark)"
                    content="#16110d"
                />
                <HeadContent />
            </head>
            <body>
                {children}
                <TanStackDevtools
                    config={{ position: "bottom-right" }}
                    plugins={[
                        {
                            name: "Tanstack Router",
                            render: <TanStackRouterDevtoolsPanel />,
                        },
                    ]}
                />
                <Scripts />
            </body>
        </html>
    )
}
