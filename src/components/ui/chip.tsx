import type { VariantProps } from "tailwind-variants"

import { tv } from "tailwind-variants"

const chip = tv({
    base: "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
    variants: {
        tone: {
            neutral: "border-line text-ink-soft",
            honey: "border-honey-ink/25 bg-honey-tint text-honey-ink",
            onSable: "border-honey/30 bg-honey/15 text-honey",
        },
    },
    defaultVariants: {
        tone: "neutral",
    },
})

export function Chip({
    children,
    tone,
    className,
}: VariantProps<typeof chip> & {
    children: React.ReactNode
    className?: string
}) {
    return <span className={chip({ tone, className })}>{children}</span>
}
