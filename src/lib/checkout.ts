import type { Automation } from "#/data/automations"

/**
 * Buy links point at our own Worker, not straight at Polar. The server resolves
 * the slug to a product ID and opens a fresh checkout session, so the product and
 * price a customer is charged for can't be swapped by editing a URL.
 */
export function checkoutHref(automation: Automation): string {
    return `/checkout/${encodeURIComponent(automation.slug)}`
}
