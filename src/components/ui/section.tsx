import { cn } from "#/lib/utils"

/**
 * Eyebrow: a short honey rule, then the label. Small enough to be furniture,
 * specific enough that it only appears where a section genuinely needs naming.
 */
export function Eyebrow({
    children,
    onSable = false,
    className,
}: {
    children: React.ReactNode
    onSable?: boolean
    className?: string
}) {
    return (
        <p
            className={cn(
                "label flex items-center gap-3",
                onSable ? "text-sable-ink-soft" : "text-ink-faint",
                className,
            )}
        >
            <span aria-hidden="true" className="bg-honey h-px w-6" />
            {children}
        </p>
    )
}

/** Section head: title left, optional action right, hairline underneath. */
export function SectionHead({
    title,
    lead,
    action,
    className,
}: {
    title: string
    lead?: string
    action?: React.ReactNode
    className?: string
}) {
    return (
        <div
            className={cn(
                "border-line flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b pb-5",
                className,
            )}
        >
            <div>
                <h2 className="text-2xl sm:text-[1.75rem]">{title}</h2>
                {lead && (
                    <p className="text-ink-soft mt-2 max-w-md text-sm leading-relaxed">
                        {lead}
                    </p>
                )}
            </div>
            {action}
        </div>
    )
}
