import { tv } from "tailwind-variants"

/**
 * Labeled form controls. Each field owns its label wiring (`htmlFor`/`id`), so
 * call sites only describe the field — layout stays with the form.
 */
const formField = tv({
    slots: {
        label: "text-ink block text-sm font-medium",
        control:
            "border-line bg-surface text-ink placeholder:text-ink-faint focus:border-honey focus:ring-honey/40 mt-2 w-full rounded-lg border px-3.5 py-2.5 text-[0.9375rem] leading-relaxed transition focus:ring-2 focus:outline-none",
    },
})

const slots = formField()

interface LabelledProps {
    id: string
    label: string
}

export function TextField({
    id,
    label,
    className,
    ...props
}: LabelledProps & React.ComponentProps<"input">) {
    return (
        <div>
            <label htmlFor={id} className={slots.label()}>
                {label}
            </label>
            <input
                id={id}
                className={slots.control({ className })}
                {...props}
            />
        </div>
    )
}

export function TextAreaField({
    id,
    label,
    className,
    ...props
}: LabelledProps & React.ComponentProps<"textarea">) {
    return (
        <div>
            <label htmlFor={id} className={slots.label()}>
                {label}
            </label>
            <textarea
                id={id}
                className={slots.control({
                    className: `resize-y ${className ?? ""}`,
                })}
                {...props}
            />
        </div>
    )
}
