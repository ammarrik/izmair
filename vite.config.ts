import { devtools } from "@tanstack/devtools-vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"

import { cloudflare } from "@cloudflare/vite-plugin"
import tailwindcss from "@tailwindcss/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const config = defineConfig({
    resolve: { tsconfigPaths: true },
    plugins: [
        devtools(),
        cloudflare({ viteEnvironment: { name: "ssr" } }),
        tailwindcss(),
        tanstackStart({
            router: {
                generatedRouteTree: "routes.ts",
                routeToken: "layout",
                indexToken: "route",
            },
        }),
        viteReact(),
    ],
})

export default config
