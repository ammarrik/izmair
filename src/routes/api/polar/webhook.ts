import { createFileRoute } from "@tanstack/react-router"

import { validateEvent, WebhookVerificationError } from "@polar-sh/sdk/webhooks"

import { getWebhookSecret } from "#/lib/polar.server"

/**
 * Polar webhook receiver.
 *
 * Delivery of the workflow JSON and the setup PDF is Polar's job — attach them as
 * File Download benefits on each product and Polar emails the buyer a customer
 * portal link the moment payment clears. This endpoint is therefore for our own
 * side effects (analytics, ops alerts, syncing an order elsewhere), which is why
 * it only logs today: there is nothing to fulfil by hand.
 *
 * Point Polar at `https://<your-domain>/api/polar/webhook` and put the signing
 * secret it gives you in `POLAR_WEBHOOK_SECRET`.
 */
export const Route = createFileRoute("/api/polar/webhook")({
    server: {
        handlers: {
            POST: async ({ request }) => {
                const body = await request.text()

                // Read the secret before the try: a missing one is our own
                // misconfiguration and must surface as a 500, not be mistaken for
                // one of the payload failures handled below.
                const secret = getWebhookSecret()

                let event: ReturnType<typeof validateEvent>
                try {
                    event = validateEvent(
                        body,
                        {
                            "webhook-id":
                                request.headers.get("webhook-id") ?? "",
                            "webhook-timestamp":
                                request.headers.get("webhook-timestamp") ?? "",
                            "webhook-signature":
                                request.headers.get("webhook-signature") ?? "",
                        },
                        secret,
                    )
                } catch (error) {
                    if (error instanceof WebhookVerificationError) {
                        // Not from Polar, or the secret doesn't match. Reject it.
                        return new Response("Invalid signature\n", {
                            status: 403,
                        })
                    }
                    // The signature checked out, so this *is* from Polar — the
                    // payload just doesn't match any shape this SDK version
                    // knows, most likely a newly added event type. Acknowledge
                    // it so Polar stops retrying, and leave a trace to act on.
                    console.warn(
                        "[polar] authentic webhook we couldn't parse",
                        error,
                    )
                    return new Response(null, { status: 202 })
                }

                switch (event.type) {
                    case "order.paid":
                        // `metadata.slug` is the one we set when creating the
                        // checkout, so this names the automation that was bought.
                        console.info(
                            "[polar] order paid",
                            event.data.id,
                            event.data.metadata,
                        )
                        break
                    case "order.refunded":
                        console.info("[polar] order refunded", event.data.id)
                        break
                    default:
                        console.debug("[polar] unhandled event", event.type)
                }

                // 202: accepted and durably read. Polar retries on any non-2xx.
                return new Response(null, { status: 202 })
            },
        },
    },
})
