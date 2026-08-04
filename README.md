# SableHive

Storefront for selling ready-to-import n8n automations. Built with TanStack Start, Tailwind CSS 4, and deployed to Cloudflare Workers.

## Managing the catalog

The catalogue lives in [Polar](https://polar.sh): the site fetches every non-archived product from the Polar API at request time (cached for five minutes per isolate) and renders it — add, edit, or archive products in the Polar dashboard and the landing page, catalog, and product pages follow.

Each product's **description** carries the marketing copy in a fixed markdown shape (tagline paragraph, description, `## How it flows`, `## Works with`, `## What's included`) and its **metadata** carries `slug`, `category`, `timeSavedPerWeek`, and optionally `featured` and `order`. The source markdown for the current products, plus the full metadata reference, is in [`content/polar/`](content/polar/README.md). Products missing a slug, a valid category, a description, or a fixed one-time price are skipped with a console warning rather than rendered half-empty.

## Payments

Checkout runs through Polar, which acts as merchant of record (it handles card processing, VAT/sales tax, invoices, and refunds) and delivers the files itself.

**How it fits together.** The buy button links to `/checkout/<slug>` on our own Worker rather than to Polar directly. That handler resolves the slug to a Polar product ID via the catalogue, opens a fresh checkout session, and redirects — so the product and price being charged can't be altered by editing a URL. After payment Polar returns the customer to `/checkout/success?checkout_id=…`, which re-reads the checkout server-side instead of trusting the query string.

`/checkout/success` is a static segment and the router sorts static ahead of dynamic, so it takes precedence over `/checkout/$slug`. The one thing to avoid is slugging an automation `success`.

**Setup.**

1. Create an organisation at [sandbox.polar.sh](https://sandbox.polar.sh) (test cards, no real money) and add one product per automation, priced as a one-time purchase.
2. Paste the matching [`content/polar/*.md`](content/polar/README.md) file into each product's description, and set the metadata keys listed in that folder's README (`slug`, `category`, `timeSavedPerWeek`, …).
3. Attach the workflow JSON and the setup guide to each product as a **File Downloads** benefit — see **Delivering the files** below.
4. Create an Organisation Access Token with the `products:read`, `checkouts:write`, `checkouts:read`, and `customer_sessions:write` scopes.
5. Add a webhook endpoint pointing at `https://<your-domain>/api/polar/webhook` and keep the signing secret.
6. `cp .dev.vars.example .dev.vars` and fill in the three values. For production, set them as Worker secrets instead:

```bash
wrangler secret put POLAR_ACCESS_TOKEN
```

**Going live.** Sandbox and production are separate Polar instances with separate tokens and separate products. Switching means setting `POLAR_SERVER=production` (plus a production token) and recreating the products there — the site simply lists whatever the selected environment contains. The code defaults to sandbox, so a missing or misspelled variable can never charge a real card.

## Delivering the files

Polar hosts and serves the deliverables; the storefront never touches them. Attach a **File Downloads** benefit to each product and upload the files listed in that automation's `includes` array — whatever `includes` promises has to be in the benefit, or the product page is lying.

Upload the files individually rather than as one zip: a buyer coming back later usually wants just the workflow JSON, and revising a workflow shouldn't force a re-download of the PDF.

> **Create one benefit per automation.** Benefits are reusable objects in Polar — attach a single shared benefit to all five products and every buyer gets every workflow.

Buyers reach their files two ways, and both keep working indefinitely:

- The email Polar sends the moment payment clears, which links to the customer portal.
- The **Open your downloads** button on `/checkout/success`, which hits [`src/routes/api/polar/portal.ts`](src/routes/api/polar/portal.ts). That verifies the checkout is paid, mints a customer session at click time, and redirects into the portal — so no session token is ever baked into the page HTML where it could expire or be cached. It needs the `customer_sessions:write` scope; without it the route 502s and the email remains the route in.

The payment check matters: Polar attaches a customer to `open`, `expired`, and `failed` checkouts too, whenever the buyer is known by email, so `customerId` alone is not proof of purchase. The route requires `succeeded` or `confirmed`.

> **Known exposure.** The storefront has no accounts, so the checkout ID in the success URL is the only proof of purchase. Anyone that URL is forwarded to can mint a session — and a session reaches the whole customer record in Polar's portal, including saved payment methods and subscription cancellation, not just this order's files. Checkout IDs are UUIDs so they can't be guessed, but they never expire. The fix, if this matters: set an HMAC-signed cookie (`SameSite=Lax`) when the checkout is created and require it here. An unsigned cookie is useless — anyone holding the URL can set one themselves.

**Webhooks.** [`src/routes/api/polar/webhook.ts`](src/routes/api/polar/webhook.ts) verifies the Standard Webhooks signature and currently only logs. Because Polar owns file delivery, nothing needs fulfilling by hand — that handler is the place for your own side effects (ops alerts, analytics, syncing orders elsewhere).

## Deploying

```bash
pnpm deploy
```

Requires a Cloudflare account (`wrangler login`). You may want to rename the worker in `wrangler.json` from `tanstack-start-app` to `sablehive` first.

# Getting Started

To run this application:

```bash
pnpm install
pnpm dev
```

# Building For Production

To build this application for production:

```bash
pnpm build
```

## Design system

Everything visual is defined in [`src/styles.css`](src/styles.css) — one palette, one type scale, no per-page colour choices.

**Palette — "sable and honey".** Neutrals are warm (OKLCH hue ~60–82) rather than grey, so paper reads as paper and the amber belongs to the same family. Use the semantic tokens, never raw Tailwind colours:

| Token group                            | Use                                                          |
| -------------------------------------- | ------------------------------------------------------------ |
| `canvas` / `surface` / `sunken`        | Page, raised cards, inset panels                             |
| `ink` / `ink-soft` / `ink-faint`       | Primary, secondary, tertiary text                            |
| `line` / `line-strong`                 | Hairlines and borders                                        |
| `honey` / `honey-hover` / `honey-tint` | Accent fills. `honey-ink` is the accent that passes on paper |
| `on-honey`                             | Text on a honey fill (honey is light in both themes)         |
| `sable*`                               | Fixed dark panels — these do **not** invert with the theme   |

Light and dark are both first-class: dark mode is driven by `prefers-color-scheme`, so every token has a value in each theme and there is no theme-toggle flash to manage.

**Type.** `font-display` (Bricolage Grotesque) for headings — applied automatically to `h1`–`h3`. `font-sans` (Instrument Sans) for everything else. `font-mono` (IBM Plex Mono) is reserved for the `label` utility and figures; it is deliberately rare. Use `nums` for prices and counts so columns don't jitter. Fonts are bundled locally via `@fontsource`, so there are no third-party requests at runtime.

**Components.** Shared primitives live in [`src/components/ui/`](src/components/ui) — one component per file, kebab-case filenames. Variants use [`tailwind-variants`](https://www.tailwind-variants.org/) (`tv`), which merges conflicting classes so callers can override with `className`. The accordion is built on [Base UI](https://base-ui.com) primitives, which supply the accessibility and a measured panel height for animation; it is styled entirely with the tokens above. Add new interactive components the same way — Base UI for behaviour, `tv` for variants — rather than hand-rolling.

**Brand motif.** The hexagon (hive cell) is the one recurring shape: the logo, `HexBadge` step markers, and the `Honeycomb` tiling texture behind flow canvases are the same geometry. Favicons in `public/` hard-code the sRGB values of `--sable-deep` and `--honey`; keep them in sync if the palette changes.

## Linting & Formatting

This project uses [eslint](https://eslint.org/) and [prettier](https://prettier.io/) for linting and formatting. Eslint is configured using [tanstack/eslint-config](https://tanstack.com/config/latest/docs/eslint). The following scripts are available:

```bash
pnpm lint
pnpm format
pnpm check
```

## Deploy to Cloudflare Workers

This project uses the Cloudflare Vite plugin (configured in `vite.config.ts`) and `wrangler.jsonc`:

1. Install Wrangler: `npm install -g wrangler`
2. Authenticate: `wrangler login`
3. Deploy: `npx wrangler deploy`

For production env vars, run `wrangler secret put MY_VAR` for each secret listed in `.dev.vars.example`. Public (non-secret) vars go in `wrangler.json` under `vars`.

KV, D1, R2, and Durable Object bindings are configured in `wrangler.jsonc` — see https://developers.cloudflare.com/workers/wrangler/configuration/.

## Routing

This project uses [TanStack Router](https://tanstack.com/router) with file-based routing. Routes are managed as files in `src/routes`.

### Adding A Route

To add a new route to your application just add a new file in the `./src/routes` directory.

TanStack will automatically generate the content of the route file for you.

Now that you have two routes you can use a `Link` component to navigate between them.

### Adding Links

To use SPA (Single Page Application) navigation you will need to import the `Link` component from `@tanstack/react-router`.

```tsx
import { Link } from "@tanstack/react-router"
```

Then anywhere in your JSX you can use it like so:

```tsx
<Link to="/about">About</Link>
```

This will create a link that will navigate to the `/about` route.

More information on the `Link` component can be found in the [Link documentation](https://tanstack.com/router/v1/docs/framework/react/api/router/linkComponent).

### Using A Layout

In the File Based Routing setup the layout is located in `src/routes/__root.tsx`. Anything you add to the root route will appear in all the routes. The route content will appear in the JSX where you render `{children}` in the `shellComponent`.

Here is an example layout that includes a header:

```tsx
import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router"

export const Route = createRootRoute({
    head: () => ({
        meta: [
            { charSet: "utf-8" },
            {
                name: "viewport",
                content: "width=device-width, initial-scale=1",
            },
            { title: "My App" },
        ],
    }),
    shellComponent: ({ children }) => (
        <html lang="en">
            <head>
                <HeadContent />
            </head>
            <body>
                <header>
                    <nav>
                        <Link to="/">Home</Link>
                        <Link to="/about">About</Link>
                    </nav>
                </header>
                {children}
                <Scripts />
            </body>
        </html>
    ),
})
```

More information on layouts can be found in the [Layouts documentation](https://tanstack.com/router/latest/docs/framework/react/guide/routing-concepts#layouts).

## Server Functions

TanStack Start provides server functions that allow you to write server-side code that seamlessly integrates with your client components.

```tsx
import { createServerFn } from "@tanstack/react-start"

const getServerTime = createServerFn({
    method: "GET",
}).handler(async () => {
    return new Date().toISOString()
})

// Use in a component
function MyComponent() {
    const [time, setTime] = useState("")

    useEffect(() => {
        getServerTime().then(setTime)
    }, [])

    return <div>Server time: {time}</div>
}
```

## API Routes

You can create API routes by using the `server` property in your route definitions:

```tsx
import { createFileRoute } from "@tanstack/react-router"
import { json } from "@tanstack/react-start"

export const Route = createFileRoute("/api/hello")({
    server: {
        handlers: {
            GET: () => json({ message: "Hello, World!" }),
        },
    },
})
```

## Data Fetching

There are multiple ways to fetch data in your application. You can use TanStack Query to fetch data from a server. But you can also use the `loader` functionality built into TanStack Router to load the data for a route before it's rendered.

For example:

```tsx
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/people")({
    loader: async () => {
        const response = await fetch("https://swapi.dev/api/people")
        return response.json()
    },
    component: PeopleComponent,
})

function PeopleComponent() {
    const data = Route.useLoaderData()
    return (
        <ul>
            {data.results.map((person) => (
                <li key={person.name}>{person.name}</li>
            ))}
        </ul>
    )
}
```

Loaders simplify your data fetching logic dramatically. Check out more information in the [Loader documentation](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#loader-parameters).

# Learn More

You can learn more about all of the offerings from TanStack in the [TanStack documentation](https://tanstack.com).

For TanStack Start specific documentation, visit [TanStack Start](https://tanstack.com/start).
