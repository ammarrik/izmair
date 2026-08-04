import { tv } from "tailwind-variants"

/**
 * Returns button classes. A class recipe rather than a component, because every
 * button on this site is really a `Link` or an `<a>` — wrapping those in a
 * polymorphic component would cost more than it saves.
 */
export const button = tv({
    base: "inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition duration-150 ease-out",
    variants: {
        variant: {
            /** Honey pill. One per screen — it's the thing we want clicked. */
            primary:
                "bg-honey text-on-honey shadow-raised hover:bg-honey-hover hover:shadow-lifted active:translate-y-px",
            outline:
                "border border-line-strong text-ink hover:border-ink hover:bg-surface active:translate-y-px",
            ghost: "text-ink-soft hover:bg-sunken hover:text-ink",
            onSable:
                "border border-sable-line text-sable-ink hover:border-sable-ink/40 hover:bg-sable-ink/10",
        },
        size: {
            sm: "h-8 px-3.5 text-[0.8125rem]",
            md: "h-10 px-5 text-sm",
            lg: "h-12 px-6 text-[0.9375rem]",
        },
    },
    defaultVariants: {
        variant: "primary",
        size: "md",
    },
})

/** Quiet inline link — underline sits below the baseline, honey on hover. */
export const textLink =
    "text-ink underline decoration-line-strong decoration-1 underline-offset-[5px] transition hover:decoration-honey-ink hover:text-honey-ink"
