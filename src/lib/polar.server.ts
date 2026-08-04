import { Polar } from "@polar-sh/sdk"

/**
 * Polar client, server-only.
 *
 * Credentials come from the Worker environment and never reach the bundle:
 * `.dev.vars` in local dev, `wrangler secret put` in production. `nodejs_compat`
 * plus a 2025-04-01-or-later compatibility date populates `process.env` from
 * those bindings, so the same lookup works in both places.
 */
function requireEnv(name: string): string {
    const value = process.env[name]
    if (!value) {
        throw new Error(
            `${name} is not set. Add it to .dev.vars for local dev, or run \`wrangler secret put ${name}\` for production.`,
        )
    }
    return value
}

/**
 * Which Polar environment to talk to. Sandbox unless production is asked for
 * explicitly — a missing or misspelled var must never charge a real card.
 */
export function polarEnvironment(): "sandbox" | "production" {
    return process.env.POLAR_SERVER === "production" ? "production" : "sandbox"
}

let client: Polar | undefined

/** Memoised per isolate; the SDK is a thin `fetch` wrapper with no connections to pool. */
export function getPolar(): Polar {
    client ??= new Polar({
        accessToken: requireEnv("POLAR_ACCESS_TOKEN"),
        server: polarEnvironment(),
    })
    return client
}

export function getWebhookSecret(): string {
    return requireEnv("POLAR_WEBHOOK_SECRET")
}
