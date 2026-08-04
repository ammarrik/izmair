import type {
    AccordionItemProps,
    AccordionPanelProps,
    AccordionRootProps,
    AccordionTriggerProps,
} from "@base-ui/react/accordion"

import { Accordion as Primitive } from "@base-ui/react/accordion"
import { tv } from "tailwind-variants"

/**
 * Accordion, composed from Base UI primitives and styled with our tokens.
 *
 * Base UI handles the accessibility (button semantics, aria-expanded, arrow-key
 * navigation) and hands us a measured `--accordion-panel-height`, so the panel
 * animates from a real height instead of a guessed max-height.
 */
const accordion = tv({
    slots: {
        root: "border-line border-t",
        item: "border-line border-b",
        header: "m-0",
        trigger:
            "group text-ink hover:text-honey-ink flex w-full cursor-pointer items-center justify-between gap-6 border-none bg-transparent py-5 text-left font-medium transition-colors select-none",
        indicator:
            "border-line text-ink-soft group-data-panel-open:border-honey group-data-panel-open:bg-honey group-data-panel-open:text-on-honey flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
        chevron:
            "size-3.5 transition-transform duration-200 ease-out group-data-panel-open:rotate-180",
        panel: "h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none",
        content: "text-ink-soft max-w-2xl pb-6 text-sm leading-relaxed",
    },
})

const { root, item, header, trigger, indicator, chevron, panel, content } =
    accordion()

/**
 * Base UI lets `className` be either a string or `(state) => string`. Resolve
 * whichever the caller passed, then merge it over the slot's own classes.
 */
function mergeClass<TState>(
    slot: (props?: { className?: string }) => string,
    className: string | ((state: TState) => string | undefined) | undefined,
) {
    return (state: TState) =>
        slot({
            className:
                typeof className === "function" ? className(state) : className,
        })
}

export function Accordion({ className, ...props }: AccordionRootProps) {
    return <Primitive.Root className={mergeClass(root, className)} {...props} />
}

export function AccordionItem({ className, ...props }: AccordionItemProps) {
    return <Primitive.Item className={mergeClass(item, className)} {...props} />
}

export function AccordionTrigger({
    className,
    children,
    ...props
}: AccordionTriggerProps) {
    return (
        <Primitive.Header className={header()}>
            <Primitive.Trigger
                className={mergeClass(trigger, className)}
                {...props}
            >
                {children}
                <span aria-hidden="true" className={indicator()}>
                    <svg viewBox="0 0 16 16" fill="none" className={chevron()}>
                        <path
                            d="M4 6.5 8 10.5l4-4"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </span>
            </Primitive.Trigger>
        </Primitive.Header>
    )
}

export function AccordionPanel({
    className,
    children,
    ...props
}: AccordionPanelProps) {
    return (
        <Primitive.Panel className={mergeClass(panel, className)} {...props}>
            <div className={content()}>{children}</div>
        </Primitive.Panel>
    )
}
