import { createServerFn } from "@tanstack/react-start"

/**
 * Loader-friendly bridge to the Polar-backed catalogue. Route loaders run on
 * the client during navigation, so they can't import `catalog.server` (and its
 * credentials) directly — this server function keeps the fetch on the Worker.
 * The dynamic import keeps the Polar SDK out of the client bundle.
 */
export const fetchCatalog = createServerFn({ method: "GET" }).handler(
    async () => {
        const { listAutomations } = await import("#/lib/catalog.server")
        return listAutomations()
    },
)
