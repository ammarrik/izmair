import type { Category } from "#/data/automations"

import { createFileRoute, Link } from "@tanstack/react-router"

import { NodeChain } from "#/components/flow-diagram"
import { Arrow, button, Eyebrow, Reveal } from "#/components/ui"
import { categories } from "#/data/automations"
import { fetchCatalog } from "#/lib/catalog"

interface AutomationsSearch {
    category?: Category
}

export const Route = createFileRoute("/automations/")({
    validateSearch: (search: Record<string, unknown>): AutomationsSearch => {
        const category = categories.find((c) => c === search.category)
        return category ? { category } : {}
    },
    loader: () => fetchCatalog(),
    component: AutomationsPage,
})

const filterBase =
    "inline-flex h-8 items-center rounded-full px-3.5 text-[0.8125rem] font-medium transition"
const filterOff = "text-ink-soft hover:bg-sunken hover:text-ink"
const filterOn = "bg-sable text-sable-ink"

function AutomationsPage() {
    const { category } = Route.useSearch()
    const automations = Route.useLoaderData()
    const filtered = category
        ? automations.filter((a) => a.category === category)
        : automations

    return (
        <div className="mx-auto max-w-6xl px-6 pt-14 sm:pt-16">
            <Reveal>
                <Eyebrow>Catalogue</Eyebrow>
                <h1 className="text-ink mt-6 max-w-2xl text-4xl tracking-[-0.03em] sm:text-5xl">
                    {category ?? "Every automation we sell"}
                </h1>
                <p className="text-ink-soft mt-5 max-w-lg leading-relaxed">
                    Each one ships as ready-to-import JSON with a written setup
                    guide, editable prompts, and thirty days of support.
                </p>
            </Reveal>

            {/* Filters */}
            <Reveal
                delay={100}
                className="border-line mt-10 flex flex-wrap items-center justify-between gap-4 border-b pb-4"
            >
                <nav className="-ml-3.5 flex flex-wrap items-center gap-1">
                    <Link
                        to="/automations"
                        className={`${filterBase} ${category ? filterOff : filterOn}`}
                    >
                        All
                    </Link>
                    {categories.map((c) => (
                        <Link
                            key={c}
                            to="/automations"
                            search={{ category: c }}
                            className={`${filterBase} ${
                                category === c ? filterOn : filterOff
                            }`}
                        >
                            {c}
                        </Link>
                    ))}
                </nav>
                <p className="text-ink-faint nums text-sm">
                    {filtered.length}{" "}
                    {filtered.length === 1 ? "workflow" : "workflows"}
                </p>
            </Reveal>

            {filtered.length > 0 ? (
                <ul>
                    {filtered.map((automation, i) => (
                        <Reveal
                            as="li"
                            key={automation.slug}
                            delay={Math.min(i * 60, 240)}
                            className="border-line border-b"
                        >
                            <Link
                                to="/automations/$slug"
                                params={{ slug: automation.slug }}
                                className="group relative isolate grid gap-4 py-7 sm:grid-cols-[1fr_11rem_6rem] sm:items-center sm:gap-8"
                            >
                                {/* Hover surface bleeds into the gutter so the
                                    row text still aligns with the page. */}
                                <span
                                    aria-hidden="true"
                                    className="bg-surface absolute -inset-x-4 inset-y-0 -z-10 rounded-lg opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                                />
                                {/* Honey rail unrolls down the gutter edge */}
                                <span
                                    aria-hidden="true"
                                    className="bg-honey absolute inset-y-5 -left-4 w-0.5 origin-top scale-y-0 rounded-full transition-transform duration-200 group-hover:scale-y-100"
                                />
                                <div>
                                    <h2 className="text-ink group-hover:text-honey-ink text-xl transition-colors">
                                        {automation.name}
                                    </h2>
                                    <p className="text-ink-soft mt-1.5 max-w-lg text-sm leading-relaxed">
                                        {automation.tagline}
                                    </p>
                                    <p className="text-ink-faint mt-3 text-xs">
                                        {automation.category} · saves{" "}
                                        {automation.timeSavedPerWeek} a week
                                    </p>
                                </div>

                                <div className="hidden sm:block">
                                    <NodeChain
                                        tools={automation.integrations}
                                        max={4}
                                    />
                                </div>

                                <div className="flex items-center justify-between sm:justify-end sm:gap-3">
                                    <span className="font-display nums text-ink text-xl font-semibold">
                                        ${automation.price}
                                    </span>
                                    <Arrow className="text-ink-faint group-hover:text-honey-ink transition duration-200 group-hover:translate-x-0.5" />
                                </div>
                            </Link>
                        </Reveal>
                    ))}
                </ul>
            ) : (
                <Reveal
                    delay={100}
                    className="border-line bg-sunken mt-8 rounded-2xl border border-dashed px-8 py-14 text-center"
                >
                    <h2 className="text-ink text-xl">
                        Nothing in this category yet
                    </h2>
                    <p className="text-ink-soft mx-auto mt-3 max-w-sm text-sm leading-relaxed">
                        We build custom workflows too — tell us what the process
                        looks like and we'll quote it.
                    </p>
                    <Link
                        to="/contact"
                        className={button({ className: "mt-7" })}
                    >
                        Request an automation
                    </Link>
                </Reveal>
            )}
        </div>
    )
}
