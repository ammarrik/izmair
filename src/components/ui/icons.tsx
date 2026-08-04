import { cn } from "#/lib/utils"

export function Check({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 14 14"
            fill="none"
            className={cn("size-3.5 shrink-0", className)}
            aria-hidden="true"
        >
            <path
                d="M2.5 7.5 5.5 10.5 11.5 4"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

export function Arrow({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            className={cn("size-4 shrink-0", className)}
            aria-hidden="true"
        >
            <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}
