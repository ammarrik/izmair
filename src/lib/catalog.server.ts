import type { Product } from "@polar-sh/sdk/models/components/product.js"
import type { Automation, Category } from "#/data/automations"

import { categories } from "#/data/automations"
import { getPolar, polarEnvironment } from "#/lib/polar.server"

/**
 * The catalogue lives in Polar: each product's markdown description carries the
 * tagline, long description, "How it flows", "Works with", and "What's
 * included" sections (authored in `content/polar/*.md`), and its metadata
 * carries `slug`, `category`, `timeSavedPerWeek`, and optionally `featured`
 * and `order`. This module fetches the products and reassembles them into
 * `Automation` records.
 */

const LIST_MARKER = /^\s*(?:[-*+]|\d+[.)])\s+/

interface ParsedDescription {
    tagline: string
    description: string
    steps: Array<string>
    integrations: Array<string>
    includes: Array<string>
}

/**
 * Splits the description at `##` headings. The intro (before any heading) is
 * paragraphs: the first is the tagline, the rest the long description. The
 * known sections are read as flat lists, tolerant of `-`/`*` bullets or
 * `1.`/`1)` numbering.
 */
function parseDescription(markdown: string): ParsedDescription {
    const sections = new Map<string, Array<string>>()
    let current: Array<string> = []
    sections.set("", current)

    for (const line of markdown.split(/\r?\n/)) {
        const heading = /^#{2,}\s+(.+?)\s*$/.exec(line)
        if (heading) {
            current = []
            sections.set(heading[1].toLowerCase(), current)
        } else {
            current.push(line)
        }
    }

    const intro = (sections.get("") ?? [])
        .join("\n")
        .split(/\n\s*\n/)
        .map((p) => p.replace(/\s+/g, " ").trim())
        .filter(Boolean)

    const list = (name: string): Array<string> =>
        (sections.get(name) ?? [])
            .map((line) => line.replace(LIST_MARKER, "").trim())
            .filter(Boolean)

    return {
        tagline: intro.at(0) ?? "",
        description: intro.slice(1).join("\n\n"),
        steps: list("how it flows"),
        integrations: list("works with"),
        includes: list("what's included"),
    }
}

/** One-time fixed price in whole currency units, or undefined if there isn't one. */
function fixedPrice(product: Product): number | undefined {
    for (const price of product.prices) {
        if ("amountType" in price && price.amountType === "fixed") {
            return Math.round(price.priceAmount) / 100
        }
    }
    return undefined
}

function toAutomation(product: Product): Automation | undefined {
    const meta = product.metadata
    const str = (key: string): string | undefined =>
        typeof meta[key] === "string" && meta[key] ? meta[key] : undefined

    const slug = str("slug")
    const category = categories.find((c) => c === str("category"))
    const price = fixedPrice(product)

    const missing = [
        !slug && "metadata.slug",
        !category && "a valid metadata.category",
        price === undefined && "a fixed one-time price",
        !product.description && "a description",
    ].filter(Boolean)
    if (missing.length > 0) {
        console.warn(
            `[catalog] skipping product ${product.id} ("${product.name}"): missing ${missing.join(", ")}`,
        )
        return undefined
    }

    return {
        slug: slug!,
        name: product.name,
        category: category as Category,
        price: price!,
        polarProductId: product.id,
        timeSavedPerWeek: str("timeSavedPerWeek") ?? "hours",
        featured: meta.featured === true || meta.featured === "true",
        ...parseDescription(product.description!),
    }
}

function sortKey(product: Product): number {
    const order = Number(product.metadata.order)
    return Number.isFinite(order) ? order : product.createdAt.getTime()
}

async function fetchAutomations(): Promise<Array<Automation>> {
    const products: Array<Product> = []
    const pages = await getPolar().products.list({
        isArchived: false,
        limit: 100,
        sorting: ["created_at"],
    })
    for await (const page of pages) {
        products.push(...page.result.items)
    }

    const automations = products
        .sort((a, b) => sortKey(a) - sortKey(b))
        .map(toAutomation)
        .filter((a): a is Automation => a !== undefined)

    const seen = new Set<string>()
    return automations.filter((a) => {
        if (seen.has(a.slug)) {
            console.warn(
                `[catalog] duplicate slug "${a.slug}" — keeping the first`,
            )
            return false
        }
        seen.add(a.slug)
        return true
    })
}

/**
 * Per-isolate cache so browsing doesn't hit the Polar API on every request.
 * Keyed by environment only because the isolate's env never changes mid-life;
 * a failed fetch is not cached. Editing a product in Polar shows up within
 * `TTL_MS` (or immediately on a cold isolate). In dev the cache is off, so
 * dashboard edits appear on the next reload.
 */
const TTL_MS = import.meta.env.DEV ? 0 : 5 * 60 * 1000
let cache:
    | { env: string; expires: number; data: Promise<Array<Automation>> }
    | undefined

export function listAutomations(): Promise<Array<Automation>> {
    const env = polarEnvironment()
    if (!cache || cache.env !== env || Date.now() > cache.expires) {
        const data = fetchAutomations()
        cache = { env, expires: Date.now() + TTL_MS, data }
        data.catch(() => {
            if (cache?.data === data) cache = undefined
        })
    }
    return cache.data
}

export async function getAutomationBySlug(
    slug: string,
): Promise<Automation | undefined> {
    return (await listAutomations()).find((a) => a.slug === slug)
}
