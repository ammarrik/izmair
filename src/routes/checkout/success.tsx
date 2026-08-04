import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"

import { Logo } from "#/components/logo"
import { Arrow, button, Check, Reveal, textLink } from "#/components/ui"
import { getPolar } from "#/lib/polar.server"

/**
 * Re-reads the checkout from Polar rather than trusting the query string: the
 * only thing the browser hands us is an ID, so payment state comes from the
 * source of truth. Returns just the three display fields — nothing else about
 * the checkout needs to cross to the client.
 */
const fetchCheckout = createServerFn({ method: "GET" })
    .validator((checkoutId: string) => checkoutId)
    .handler(async ({ data: checkoutId }) => {
        const checkout = await getPolar().checkouts.get({ id: checkoutId })
        return {
            status: checkout.status,
            email: checkout.customerEmail,
            productName: checkout.product?.name ?? null,
            // Whether a portal session is reachable — not the session itself.
            // Minting happens at click time in /api/polar/portal so the token
            // never sits in this page's HTML waiting to expire.
            hasCustomer: checkout.customerId !== null,
        }
    })

export const Route = createFileRoute("/checkout/success")({
    validateSearch: (search: Record<string, unknown>) => ({
        checkout_id:
            typeof search.checkout_id === "string"
                ? search.checkout_id
                : undefined,
    }),
    loaderDeps: ({ search }) => ({ checkoutId: search.checkout_id }),
    loader: async ({ deps }) => {
        if (!deps.checkoutId) return { checkout: null }
        try {
            return { checkout: await fetchCheckout({ data: deps.checkoutId }) }
        } catch (error) {
            // A stale, mistyped, or wrong-environment ID shouldn't 500 the page —
            // fall through to the "couldn't confirm" copy instead.
            console.error("[polar] could not load checkout", error)
            return { checkout: null }
        }
    },
    head: () => ({
        meta: [
            // Deliberately neutral: this page also renders the "couldn't
            // confirm" state, and the tab shouldn't contradict it.
            { title: "Your order — SableHive" },
            // A receipt page has nothing to index and shouldn't be crawled.
            { name: "robots", content: "noindex" },
        ],
    }),
    component: CheckoutSuccess,
})

function CheckoutSuccess() {
    const { checkout } = Route.useLoaderData()
    const { checkout_id: checkoutId } = Route.useSearch()

    // `succeeded` means the money has settled; `confirmed` means Polar has taken
    // the payment and is still finalising the order — both are good news, so the
    // page reassures rather than alarms in each case.
    const settled = checkout?.status === "succeeded"
    const processing = checkout?.status === "confirmed"

    return (
        <div className="mx-auto max-w-6xl px-6 py-24 sm:py-28">
            <Reveal className="max-w-lg">
                <Logo className="text-honey size-10" />

                {settled || processing ? (
                    <>
                        <p className="text-ink-faint label mt-8">
                            {settled ? "Order confirmed" : "Payment received"}
                        </p>
                        <h1 className="text-ink mt-3 text-4xl leading-[1.05] tracking-[-0.03em] sm:text-5xl">
                            {settled
                                ? "Your automation is ready."
                                : "Finalising your order."}
                        </h1>

                        <p className="text-ink-soft mt-5 leading-relaxed">
                            {settled ? (
                                <>
                                    We&apos;ve emailed
                                    {checkout.email ? (
                                        <>
                                            {" "}
                                            <span className="text-ink">
                                                {checkout.email}
                                            </span>
                                        </>
                                    ) : (
                                        " you"
                                    )}{" "}
                                    your download link
                                    {checkout.productName ? (
                                        <>
                                            {" "}
                                            for{" "}
                                            <span className="text-ink">
                                                {checkout.productName}
                                            </span>
                                        </>
                                    ) : null}
                                    .
                                </>
                            ) : (
                                <>
                                    Your payment went through and we&apos;re
                                    wrapping up the order. The download email
                                    lands within a minute or two — no need to
                                    pay again.
                                </>
                            )}
                        </p>

                        <ul className="border-line bg-surface shadow-raised mt-9 space-y-3 rounded-2xl border p-6">
                            {[
                                "The n8n workflow JSON, ready to import",
                                "Setup guide with screenshots (PDF)",
                                "30 days of email support",
                            ].map((item) => (
                                <li
                                    key={item}
                                    className="text-ink grid grid-cols-[0.875rem_1fr] gap-2.5 text-[0.875rem] leading-snug"
                                >
                                    <Check className="text-honey-ink mt-0.5" />
                                    {item}
                                </li>
                            ))}
                        </ul>

                        <div className="mt-9 flex flex-wrap items-center gap-3">
                            {/* Only once settled: during `confirmed` the benefit
                                may not be granted yet, and the portal would open
                                empty. The portal route still accepts `confirmed`
                                in case the status flips after this render. */}
                            {settled && checkout.hasCustomer && checkoutId ? (
                                <>
                                    <a
                                        href={`/api/polar/portal?checkout_id=${encodeURIComponent(checkoutId)}`}
                                        className={button({ size: "lg" })}
                                    >
                                        Open your downloads
                                        <Arrow />
                                    </a>
                                    <Link
                                        to="/automations"
                                        className={button({
                                            variant: "outline",
                                            size: "lg",
                                        })}
                                    >
                                        Browse more
                                    </Link>
                                </>
                            ) : (
                                <Link
                                    to="/automations"
                                    className={button({ size: "lg" })}
                                >
                                    Browse more automations
                                </Link>
                            )}
                        </div>

                        <p className="text-ink-faint mt-8 text-xs leading-relaxed">
                            Email not arrived? Check your spam folder, then{" "}
                            <Link to="/contact" className={textLink}>
                                let us know
                            </Link>{" "}
                            and we&apos;ll send it again.
                        </p>
                    </>
                ) : (
                    <>
                        <p className="text-ink-faint label mt-8">
                            Order not confirmed
                        </p>
                        <h1 className="text-ink mt-3 text-4xl leading-[1.05] tracking-[-0.03em] sm:text-5xl">
                            We couldn&apos;t confirm this order.
                        </h1>
                        <p className="text-ink-soft mt-5 leading-relaxed">
                            The link may have expired, or the payment
                            didn&apos;t complete. Nothing has been charged twice
                            — if you have a receipt from Polar,{" "}
                            <Link to="/contact" className={textLink}>
                                get in touch
                            </Link>{" "}
                            and we&apos;ll sort it out today.
                        </p>
                        <Link
                            to="/automations"
                            className={button({
                                variant: "outline",
                                size: "lg",
                                className: "mt-9",
                            })}
                        >
                            Back to the catalogue
                        </Link>
                    </>
                )}
            </Reveal>
        </div>
    )
}
