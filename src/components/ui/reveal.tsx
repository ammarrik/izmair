import { useEffect, useRef } from "react"

import { cn } from "#/lib/utils"

/**
 * Mount / scroll-in reveal. Renders its children immediately (SSR included);
 * the hidden starting state only applies once `html.js` is set by the inline
 * script in the document head, so content is never invisible without JS.
 * An IntersectionObserver flips `data-revealed` the first time the element
 * enters the viewport — elements already on screen animate right after
 * hydration, which doubles as the page-load animation.
 */
export function Reveal<T extends React.ElementType = "div">({
    as,
    delay = 0,
    className,
    children,
    ...rest
}: {
    as?: T
    /** Stagger, in ms. */
    delay?: number
    className?: string
    children?: React.ReactNode
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children">) {
    const Tag: React.ElementType = as ?? "div"
    const ref = useRef<HTMLElement>(null)

    useEffect(() => {
        const el = ref.current
        if (!el) return

        // Reduced motion: show everything at once, no observer needed.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            el.dataset.revealed = "true"
            return
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue
                    el.dataset.revealed = "true"
                    observer.disconnect()
                }
            },
            // Fire slightly before the element fully clears the fold so the
            // motion is underway as it arrives, not after.
            { rootMargin: "0px 0px -8% 0px" },
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    return (
        <Tag
            ref={ref}
            data-reveal
            className={cn(className)}
            style={delay ? { transitionDelay: `${delay}ms` } : undefined}
            {...rest}
        >
            {children}
        </Tag>
    )
}
