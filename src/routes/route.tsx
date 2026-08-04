import { createFileRoute, Link } from "@tanstack/react-router"

import { AutomationCard } from "#/components/automation-card"
import { HeroFlow, NodeChain } from "#/components/flow-diagram"
import { Honeycomb } from "#/components/logo"
import {
    Accordion,
    AccordionItem,
    AccordionPanel,
    AccordionTrigger,
    Arrow,
    button,
    Check,
    Chip,
    Eyebrow,
    HexBadge,
    Reveal,
    SectionHead,
    textLink,
} from "#/components/ui"
import { fetchCatalog } from "#/lib/catalog"

export const Route = createFileRoute("/")({
    loader: () => fetchCatalog(),
    component: Home,
})

const steps = [
    {
        title: "Buy and download",
        body: "Instant delivery: the workflow JSON plus a setup guide written by the person who built it.",
    },
    {
        title: "Import and connect",
        body: "Import into your n8n — cloud or self-hosted — and connect your own accounts. Most setups take under thirty minutes.",
    },
    {
        title: "Let it run",
        body: "The workflow starts earning its keep from day one. If you get stuck, thirty days of email support come with it.",
    },
]

const faqs = [
    {
        q: "I'm not technical — can I still set this up?",
        a: "Yes. Import the workflow, follow the screenshot guide, and connect your accounts — that's the whole job. Anything you might want to change later, like prompts or message templates, is written in plain English. No code anywhere.",
    },
    {
        q: "Are there any monthly fees after I buy?",
        a: "Not from us — you pay once and the workflow is yours forever, updates included. The only running costs are the accounts for the tools it connects to, and most of those have free tiers.",
    },
    {
        q: "Will it work with the tools I already use?",
        a: "Each listing shows exactly which apps it connects — email, CRM, store, and so on. If yours are different, reach out through the contact page and we'll re-point the workflow at your stack.",
    },
    {
        q: "How fast can I have it running?",
        a: "Most buyers go from download to live in under thirty minutes. You're connecting accounts and following screenshots, not building anything from scratch.",
    },
    {
        q: "What happens if I can't get it working?",
        a: "You get thirty days of email support from the person who built it — reply to your delivery email and we'll fix it with you until it runs.",
    },
    {
        q: "What lands in my inbox after checkout?",
        a: "Instantly: the ready-to-import workflow file, a setup guide with screenshots, and editable prompts and templates.",
    },
    {
        q: "If I resell this, can clients tell it's a template?",
        a: "No. Every purchase includes white-label rights — strip our name, put yours on it, and deploy it for as many clients as you like. No per-client fees, no attribution, no watermarks.",
    },
    {
        q: "Does my data pass through your servers?",
        a: "Never. The workflow runs entirely inside your own accounts — we never see your leads, emails, or customer data.",
    },
]

const stats = [
    ["< 30 min", "typical setup time"],
    ["30 days", "support with every purchase"],
    ["Unlimited", "white-label client deploys"],
]

function Home() {
    const automations = Route.useLoaderData()
    const featured = automations.filter((a) => a.featured)
    const spotlight = featured.at(0)
    const alsoFeatured = featured.slice(1)

    return (
        <>
            {/* ---------------------------------------------------------- Hero */}
            <section className="mx-auto max-w-6xl px-6 pt-14 sm:pt-20">
                <div className="grid items-center gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
                    <Reveal>
                        <Eyebrow>White-label n8n workflows</Eyebrow>
                        <h1 className="text-ink mt-6 max-w-2xl text-[2rem] leading-none tracking-[-0.03em] sm:text-[2.75rem] sm:leading-[0.98] lg:text-[2.875rem]">
                            Your next $500/month retainer is one workflow away
                            <span className="text-honey-ink">.</span>
                        </h1>
                        <p className="text-ink-soft mt-7 max-w-xl text-[1.0625rem] leading-relaxed">
                            Done-for-you n8n workflows with white-label rights.
                            Import one into a client&apos;s stack in under
                            thirty minutes, put your name on it, and bill it
                            every month it runs. Unlimited clients, no per-seat
                            fees — and if you can&apos;t get it running, we fix
                            it with you.
                        </p>
                        <div className="mt-9 flex flex-wrap items-center gap-3">
                            <Link
                                to="/automations"
                                className={button({ size: "lg" })}
                            >
                                Browse automations
                                <Arrow />
                            </Link>
                            <Link
                                to="/contact"
                                className={button({
                                    variant: "outline",
                                    size: "lg",
                                })}
                            >
                                Commission a custom build
                            </Link>
                        </div>
                    </Reveal>

                    {/* Flow canvas — the product, not decoration */}
                    <Reveal
                        delay={140}
                        className="border-line bg-sunken relative hidden overflow-hidden rounded-2xl border lg:block"
                    >
                        <Honeycomb
                            id="comb-hero"
                            className="text-line absolute inset-0 size-full opacity-60 dark:opacity-40"
                        />
                        <div className="relative flex items-center gap-2 px-4 pt-4">
                            <span
                                aria-hidden="true"
                                className="bg-honey size-1.5 rounded-full"
                            />
                            <span className="text-ink-soft text-xs font-medium">
                                Lead qualification
                            </span>
                        </div>
                        <HeroFlow className="relative h-76 w-full px-4 pt-2 pb-5" />
                    </Reveal>
                </div>

                {/* Figures, tucked under the hero instead of a separate band */}
                <Reveal
                    as="dl"
                    delay={220}
                    className="border-line mt-16 grid gap-8 border-t pt-8 sm:grid-cols-3 sm:gap-6"
                >
                    {stats.map(([value, label]) => (
                        <div key={label}>
                            <dt className="sr-only">{label}</dt>
                            <dd className="font-display nums text-ink text-2xl font-semibold tracking-[-0.02em]">
                                {value}
                            </dd>
                            <dd className="text-ink-soft mt-1 text-sm">
                                {label}
                            </dd>
                        </div>
                    ))}
                </Reveal>
            </section>

            {/* ------------------------------------------------------ Featured */}
            <section className="mx-auto max-w-6xl px-6 pt-20 sm:pt-24">
                <Reveal>
                    <SectionHead
                        title="Start here"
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
                    className="mt-8 grid gap-5 lg:grid-cols-[1.3fr_1fr] lg:items-stretch"
                >
                    {/* Spotlight: sable panel, the one place the comb goes dark */}
                    {spotlight && (
                        <Link
                            to="/automations/$slug"
                            params={{ slug: spotlight.slug }}
                            className="group bg-sable shadow-panel relative flex flex-col overflow-hidden rounded-2xl p-7 transition duration-200 sm:p-9"
                        >
                            <Honeycomb
                                id="comb-spotlight"
                                className="text-honey absolute inset-0 size-full opacity-[0.09]"
                            />
                            <div className="relative flex items-center gap-3">
                                <Chip tone="onSable">{spotlight.category}</Chip>
                                <span className="text-sable-ink-soft text-xs">
                                    Featured
                                </span>
                            </div>
                            <h3 className="text-sable-ink relative mt-6 max-w-md text-3xl leading-[1.1] sm:text-[2.125rem]">
                                {spotlight.name}
                            </h3>
                            <p className="text-sable-ink-soft relative mt-4 max-w-md leading-relaxed">
                                {spotlight.tagline}
                            </p>
                            <ul className="relative mt-7 flex-1 space-y-2.5">
                                {spotlight.includes.slice(0, 3).map((item) => (
                                    <li
                                        key={item}
                                        className="text-sable-ink-soft flex items-start gap-2.5 text-sm"
                                    >
                                        <Check className="text-honey mt-0.5" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <div className="relative mt-8 max-w-sm">
                                <NodeChain
                                    tools={spotlight.integrations}
                                    max={5}
                                    onSable
                                />
                            </div>
                            <div className="border-sable-line relative mt-7 flex items-center justify-between border-t pt-5">
                                <div>
                                    <span className="font-display nums text-sable-ink text-2xl font-semibold">
                                        ${spotlight.price}
                                    </span>
                                    <span className="text-sable-ink-soft ml-2 text-xs">
                                        one-time
                                    </span>
                                </div>
                                <span className="text-honey flex items-center gap-1.5 text-sm font-medium">
                                    See how it works
                                    <Arrow className="transition-transform duration-200 group-hover:translate-x-0.5" />
                                </span>
                            </div>
                        </Link>
                    )}

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                        {alsoFeatured.map((automation) => (
                            <AutomationCard
                                key={automation.slug}
                                automation={automation}
                            />
                        ))}
                    </div>
                </Reveal>
            </section>

            {/* -------------------------------------------------- How it works */}
            <section className="mx-auto max-w-6xl px-6 pt-20 sm:pt-24">
                <Reveal className="border-line bg-sunken relative overflow-hidden rounded-3xl border px-7 py-12 sm:px-12 sm:py-14">
                    <Honeycomb
                        id="comb-steps"
                        className="text-line absolute inset-0 size-full opacity-70 dark:opacity-45"
                    />
                    <div className="relative">
                        <Eyebrow>Three steps</Eyebrow>
                        <h2 className="text-ink mt-5 max-w-lg text-3xl sm:text-[2.125rem]">
                            From download to running in half an hour
                        </h2>

                        <ol className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
                            {steps.map((step, i) => (
                                <li key={step.title} className="relative">
                                    {/* Honey rail between steps, desktop only */}
                                    {i < steps.length - 1 && (
                                        <span
                                            aria-hidden="true"
                                            className="border-honey/50 absolute top-5.5 left-13 hidden w-[calc(100%-2.5rem)] border-t border-dashed sm:block"
                                        />
                                    )}
                                    <HexBadge
                                        tone={i === 0 ? "honey" : "outline"}
                                        className="h-11 w-10"
                                    >
                                        {i + 1}
                                    </HexBadge>
                                    <h3 className="text-ink mt-5 text-lg">
                                        {step.title}
                                    </h3>
                                    <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                        {step.body}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </Reveal>
            </section>

            {/* ----------------------------------------------------------- FAQ */}
            <section className="mx-auto max-w-6xl px-6 pt-20 sm:pt-24">
                <div className="grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
                    <div className="lg:sticky lg:top-28 lg:self-start">
                        <Reveal>
                            <h2 className="text-ink text-3xl sm:text-[2.125rem]">
                                Questions we actually get
                            </h2>
                            <p className="text-ink-soft mt-4 text-sm leading-relaxed">
                                Anything else,{" "}
                                <Link to="/contact" className={textLink}>
                                    send us a message
                                </Link>{" "}
                                — a person replies.
                            </p>
                        </Reveal>
                    </div>

                    <Reveal delay={100}>
                        <Accordion>
                            {faqs.map((faq) => (
                                <AccordionItem key={faq.q} value={faq.q}>
                                    <AccordionTrigger>{faq.q}</AccordionTrigger>
                                    <AccordionPanel>{faq.a}</AccordionPanel>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </Reveal>
                </div>
            </section>

            {/* ----------------------------------------------------------- CTA */}
            <section className="mx-auto max-w-6xl px-6 pt-20 sm:pt-24">
                <Reveal className="bg-sable shadow-panel relative overflow-hidden rounded-3xl px-7 py-14 sm:px-12 sm:py-16">
                    <Honeycomb
                        id="comb-cta"
                        className="text-honey absolute inset-0 size-full opacity-[0.09]"
                    />
                    <div className="relative flex flex-col gap-9 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <Eyebrow onSable>One-time purchase</Eyebrow>
                            <h2 className="text-sable-ink mt-5 max-w-md text-4xl leading-[1.05] sm:text-[2.75rem]">
                                One client pays it back eight times over
                                <span className="text-honey">.</span>
                            </h2>
                            <p className="text-sable-ink-soft mt-5 max-w-sm leading-relaxed">
                                Buy this afternoon, deploy tomorrow, invoice
                                next week — every month after is margin. If it
                                doesn&apos;t run, we fix it with you.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                to="/automations"
                                className={button({ size: "lg" })}
                            >
                                Browse automations
                                <Arrow />
                            </Link>
                            <Link
                                to="/contact"
                                className={button({
                                    variant: "onSable",
                                    size: "lg",
                                })}
                            >
                                Talk to us
                            </Link>
                        </div>
                    </div>
                </Reveal>
            </section>
        </>
    )
}
