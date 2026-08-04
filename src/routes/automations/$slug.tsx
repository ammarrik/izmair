import { createFileRoute, Link, notFound } from "@tanstack/react-router"

import { AutomationCard } from "#/components/automation-card"
import { Honeycomb } from "#/components/logo"
import {
    Arrow,
    button,
    Check,
    Chip,
    HexBadge,
    Reveal,
    SectionHead,
} from "#/components/ui"
import { fetchCatalog } from "#/lib/catalog"
import { checkoutHref } from "#/lib/checkout"

export const Route = createFileRoute("/automations/$slug")({
    loader: async ({ params }) => {
        const automations = await fetchCatalog()
        const automation = automations.find((a) => a.slug === params.slug)
        if (!automation) throw notFound()

        const related = automations
            .filter(
                (a) =>
                    a.slug !== automation.slug &&
                    a.category === automation.category,
            )
            .concat(automations.filter((a) => a.slug !== automation.slug))
            .filter((a, i, arr) => arr.indexOf(a) === i)
            .slice(0, 3)

        return { automation, related }
    },
    head: ({ loaderData }) => ({
        meta: loaderData
            ? [
                  {
                      title: `${loaderData.automation.name} — SableHive`,
                  },
                  {
                      name: "description",
                      content: loaderData.automation.tagline,
                  },
              ]
            : [],
    }),
    component: AutomationDetail,
})

function AutomationDetail() {
    const { automation, related } = Route.useLoaderData()

    return (
        <div className="mx-auto max-w-6xl px-6 pt-10 sm:pt-12">
            <Reveal
                as="nav"
                className="text-ink-faint flex items-center gap-2 text-sm"
            >
                <Link
                    to="/automations"
                    className="hover:text-ink transition-colors"
                >
                    Catalogue
                </Link>
                <span aria-hidden="true">/</span>
                <Link
                    to="/automations"
                    search={{ category: automation.category }}
                    className="hover:text-ink transition-colors"
                >
                    {automation.category}
                </Link>
            </Reveal>

            <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_20rem] lg:gap-16">
                {/* ------------------------------------------------------ Main */}
                <article>
                    <Reveal delay={60}>
                        <Chip tone="honey">
                            Saves {automation.timeSavedPerWeek} a week
                        </Chip>
                        <h1 className="text-ink mt-5 max-w-xl text-4xl leading-[1.05] tracking-[-0.03em] sm:text-5xl">
                            {automation.name}
                        </h1>
                        <p className="text-ink mt-6 max-w-xl text-lg leading-relaxed">
                            {automation.tagline}
                        </p>
                        {automation.description
                            .split("\n\n")
                            .map((paragraph) => (
                                <p
                                    key={paragraph}
                                    className="text-ink-soft mt-5 max-w-xl leading-relaxed"
                                >
                                    {paragraph}
                                </p>
                            ))}
                    </Reveal>

                    {/* How it flows — steps drawn on a canvas */}
                    <Reveal>
                        <h2 className="text-ink mt-14 text-2xl">
                            How it flows
                        </h2>
                        <div className="border-line bg-sunken relative mt-6 max-w-xl overflow-hidden rounded-2xl border p-7 sm:p-9">
                            <Honeycomb
                                id="comb-flow"
                                className="text-line absolute inset-0 size-full opacity-70 dark:opacity-45"
                            />
                            <ol className="relative">
                                {automation.steps.map((step, i) => {
                                    const last =
                                        i === automation.steps.length - 1
                                    return (
                                        <li
                                            key={step}
                                            className="relative flex gap-5 pb-7 last:pb-0"
                                        >
                                            {!last && (
                                                <span
                                                    aria-hidden="true"
                                                    className="border-honey/60 absolute top-11 bottom-0 left-4.75 border-l border-dashed"
                                                />
                                            )}
                                            <HexBadge
                                                tone={
                                                    last ? "honey" : "outline"
                                                }
                                                className="h-11 w-10"
                                            >
                                                {i + 1}
                                            </HexBadge>
                                            <p className="text-ink pt-2.5 text-[0.9375rem] leading-relaxed">
                                                {step}
                                            </p>
                                        </li>
                                    )
                                })}
                            </ol>
                        </div>
                    </Reveal>

                    <Reveal>
                        <h2 className="text-ink mt-14 text-2xl">Works with</h2>
                        <ul className="mt-5 flex max-w-xl flex-wrap gap-2">
                            {automation.integrations.map((tool) => (
                                <li
                                    key={tool}
                                    className="border-line bg-surface text-ink-soft shadow-raised flex items-center gap-2 rounded-lg border px-3 py-2 text-[0.8125rem]"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="bg-honey size-1.5 rounded-full"
                                    />
                                    {tool}
                                </li>
                            ))}
                        </ul>
                    </Reveal>
                </article>

                {/* --------------------------------------------------- Buy box */}
                <aside className="lg:sticky lg:top-24 lg:h-fit">
                    <Reveal delay={160}>
                        <div className="border-line bg-surface shadow-lifted overflow-hidden rounded-2xl border">
                            <div className="border-line border-b p-6">
                                <div className="flex items-baseline gap-2">
                                    <span className="font-display nums text-ink text-[2.5rem] leading-none font-semibold tracking-[-0.03em]">
                                        ${automation.price}
                                    </span>
                                    <span className="text-ink-faint text-sm">
                                        one-time
                                    </span>
                                </div>
                                <a
                                    href={checkoutHref(automation)}
                                    className={button({
                                        size: "lg",
                                        className: "mt-6 w-full",
                                    })}
                                >
                                    Buy and download
                                    <Arrow />
                                </a>
                                <p className="text-ink-faint mt-3 text-center text-xs">
                                    Instant download · 30 days of support
                                </p>
                            </div>

                            <div className="p-6">
                                <h2 className="text-ink-faint label">
                                    What's included
                                </h2>
                                <ul className="mt-4 space-y-3">
                                    {automation.includes.map((item) => (
                                        <li
                                            key={item}
                                            className="text-ink grid grid-cols-[0.875rem_1fr] gap-2.5 text-[0.8125rem] leading-snug"
                                        >
                                            <Check className="text-honey-ink mt-0.5" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <p className="text-ink-soft mt-5 px-1 text-xs leading-relaxed">
                            Runs on your own n8n instance — cloud or
                            self-hosted. Need it pointed at a different stack?{" "}
                            <Link
                                to="/contact"
                                className="text-ink underline decoration-1 underline-offset-[3px]"
                            >
                                Ask us
                            </Link>
                            .
                        </p>
                    </Reveal>
                </aside>
            </div>

            {/* ------------------------------------------------------- Related */}
            {related.length > 0 && (
                <section className="pt-20 sm:pt-24">
                    <Reveal>
                        <SectionHead
                            title="You might also need"
                            action={
                                <Link
                                    to="/automations"
                                    className="text-ink-soft hover:text-honey-ink flex items-center gap-1.5 text-sm font-medium transition-colors"
                                >
                                    Full catalogue
                                    <Arrow />
                                </Link>
                            }
                        />
                    </Reveal>
                    <Reveal
                        delay={100}
                        className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {related.map((a) => (
                            <AutomationCard key={a.slug} automation={a} />
                        ))}
                    </Reveal>
                </section>
            )}
        </div>
    )
}
