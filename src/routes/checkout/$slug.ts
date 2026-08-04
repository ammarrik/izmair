import { createFileRoute } from "@tanstack/react-router"

import { getAutomationBySlug } from "#/lib/catalog.server"
import { getPolar } from "#/lib/polar.server"

/** Plain-text failure, because the customer arrives here by a top-level navigation. */
function fail(message: string, status: number): Response {
    return new Response(`${message}\n`, {
        status,
        headers: { "content-type": "text/plain; charset=utf-8" },
    })
}

/**
 * `/checkout/:slug` — opens a Polar checkout session and redirects to it.
 *
 * Buy links point here rather than straight at Polar so the product and price
 * being charged are resolved server-side from the catalogue, and can't be
 * altered by editing a URL.
 *
 * Sibling `/checkout/success` is a static segment, which the router sorts ahead
 * of this dynamic one — so an automation would only collide with it if it were
 * literally slugged `success`.
 */
export const Route = createFileRoute("/checkout/$slug")({
    server: {
        handlers: {
            GET: async ({ request, params }) => {
                const automation = await getAutomationBySlug(params.slug)
                if (!automation) {
                    return fail(`Unknown automation: ${params.slug}`, 404)
                }

                const origin = new URL(request.url).origin

                try {
                    const checkout = await getPolar().checkouts.create({
                        products: [automation.polarProductId],
                        // Braces are interpolated by Polar, so this is built by hand:
                        // `searchParams.set` would percent-encode them.
                        successUrl: `${origin}/checkout/success?checkout_id={CHECKOUT_ID}`,
                        returnUrl: `${origin}/automations/${automation.slug}`,
                        // Copied onto the resulting order, so a webhook can tell
                        // which automation was bought without a product lookup.
                        metadata: { slug: automation.slug },
                    })

                    return Response.redirect(checkout.url, 303)
                } catch (error) {
                    console.error("[polar] failed to create checkout", error)
                    return fail(
                        "We couldn't start checkout. Please try again in a moment.",
                        502,
                    )
                }
            },
        },
    },
})
