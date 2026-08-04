export const categories = ["Sales", "E-commerce", "Productivity"] as const

export type Category = (typeof categories)[number]

/**
 * A catalogue entry, assembled from a Polar product at request time — see
 * `src/lib/catalog.server.ts` for how the product's markdown description and
 * metadata map onto these fields, and `content/polar/` for the source markdown
 * pasted into each Polar product.
 */
export interface Automation {
    slug: string
    name: string
    tagline: string
    description: string
    category: Category
    price: number
    /**
     * Polar product ID. Not a secret — it travels in the checkout URL.
     * Sandbox and production products have different IDs, so the catalogue
     * follows whichever `POLAR_SERVER` is configured.
     */
    polarProductId: string
    integrations: Array<string>
    includes: Array<string>
    steps: Array<string>
    timeSavedPerWeek: string
    featured?: boolean
}
