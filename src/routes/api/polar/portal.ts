import { createFileRoute } from "@tanstack/react-router"

import { getPolar } from "#/lib/polar.server"

/**
 * `/api/polar/portal?checkout_id=…` — mints a fresh customer session and
 * redirects into the Polar customer portal, where the buyer's File Download
 * benefits live.
 *
 * The session token is deliberately never rendered into the success page: it
 * expires, and a stale page would otherwise hand out a dead link. Minting at
 * click time always works.
 *
 * Note this treats the checkout ID as the buyer's proof of purchase, because the
 * storefront has no accounts. Anyone the buyer forwards their success URL to can
 * reach the same downloads — the same is true of the portal link Polar emails.
 * Add real auth here if that ever stops being acceptable.
 */
export const Route = createFileRoute("/api/polar/portal")({
    server: {
        handlers: {
            GET: async ({ request }) => {
                const checkoutId = new URL(request.url).searchParams.get(
                    "checkout_id",
                )
                if (!checkoutId) {
                    return new Response("Missing `checkout_id`.\n", {
                        status: 400,
                    })
                }

                try {
                    const polar = getPolar()
                    const checkout = await polar.checkouts.get({
                        id: checkoutId,
                    })

                    // Only a paid checkout may open a portal. A customer gets
                    // attached to `open`, `expired`, and `failed` checkouts too
                    // — whenever the buyer is known by email or was passed at
                    // creation — so `customerId` alone is not proof of payment.
                    // `succeeded` is settled and `confirmed` means Polar has
                    // taken the payment and is finalising; accept both, since
                    // the status can flip between page render and click.
                    if (
                        checkout.status !== "succeeded" &&
                        checkout.status !== "confirmed"
                    ) {
                        return new Response(
                            "This order isn't complete, so there's nothing to download yet.\n",
                            { status: 403 },
                        )
                    }

                    if (!checkout.customerId) {
                        return new Response(
                            "This order has no customer yet.\n",
                            { status: 409 },
                        )
                    }

                    const session = await polar.customerSessions.create({
                        customerId: checkout.customerId,
                    })

                    return Response.redirect(session.customerPortalUrl, 303)
                } catch (error) {
                    console.error(
                        "[polar] failed to open customer portal",
                        error,
                    )
                    return new Response(
                        "We couldn't open your downloads. The link in your email still works.\n",
                        { status: 502 },
                    )
                }
            },
        },
    },
})
