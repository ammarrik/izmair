import type { VariantProps } from "tailwind-variants"

import { tv } from "tailwind-variants"

const hexBadge = tv({
    slots: {
        root: "relative inline-flex shrink-0 items-center justify-center",
        cell: "absolute inset-0 size-full",
        wall: "",
        label: "relative text-[0.8125rem] font-medium",
    },
    variants: {
        tone: {
            outline: {
                wall: "fill-surface stroke-line-strong",
                label: "text-ink",
            },
            honey: {
                wall: "fill-honey stroke-honey",
                label: "text-on-honey",
            },
        },
    },
    defaultVariants: {
        tone: "outline",
    },
})

/** Hexagonal badge — the hive cell, reused for step numbers. */
export function HexBadge({
    children,
    tone,
    className,
}: VariantProps<typeof hexBadge> & {
    children?: React.ReactNode
    className?: string
}) {
    const { root, cell, wall, label } = hexBadge({ tone })

    return (
        <span className={root({ className })}>
            <svg viewBox="0 0 40 44" className={cell()} aria-hidden="true">
                <path
                    d="M20 1.5 37.5 11.75v20.5L20 42.5 2.5 32.25v-20.5L20 1.5Z"
                    strokeWidth="1.5"
                    className={wall()}
                />
            </svg>
            <span className={label()}>{children}</span>
        </span>
    )
}
