import { Fragment } from "react"

/** 24×24 glyphs, drawn to sit inside a flow node. */
const glyphs = {
    bolt: (
        <path
            d="M13 2 6 14h5l-1 8 7-12h-5l1-8z"
            className="fill-ink"
            stroke="none"
        />
    ),
    sparkle: (
        <path
            d="M12 3l1.9 5.4L19.5 10l-5.6 1.6L12 17l-1.9-5.4L4.5 10l5.6-1.6L12 3zM18.5 15l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4z"
            className="fill-honey-ink"
            stroke="none"
        />
    ),
    database: (
        <g
            fill="none"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="stroke-ink-soft"
        >
            <ellipse cx="12" cy="6" rx="7" ry="2.8" />
            <path d="M5 6v12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8V6" />
            <path d="M5 12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8" />
        </g>
    ),
    phone: (
        <g
            fill="none"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="stroke-ink-soft"
        >
            <rect x="7.5" y="2.5" width="9" height="19" rx="2.5" />
            <path d="M10.5 18.5h3" />
        </g>
    ),
    chat: (
        <path
            d="M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
            fill="none"
            strokeWidth="1.6"
            strokeLinejoin="round"
            className="stroke-ink-soft"
        />
    ),
} as const

type Glyph = keyof typeof glyphs

function FlowNode({
    x,
    y,
    glyph,
    label,
    labelSide = "bottom",
    accent = false,
}: {
    x: number
    y: number
    glyph: Glyph
    label: string
    labelSide?: "bottom" | "right"
    /** The AI step — the one node that earns colour. */
    accent?: boolean
}) {
    return (
        <g>
            <rect
                x={x + 1}
                y={y + 3}
                width="54"
                height="54"
                rx="15"
                className="fill-ink opacity-[0.07]"
            />
            <rect
                x={x}
                y={y}
                width="54"
                height="54"
                rx="15"
                strokeWidth="1.25"
                className={
                    accent
                        ? "fill-surface stroke-honey"
                        : "fill-surface stroke-line-strong"
                }
            />
            {accent && (
                <rect
                    x={x + 4}
                    y={y + 4}
                    width="46"
                    height="46"
                    rx="11"
                    className="fill-honey-tint"
                />
            )}
            <g transform={`translate(${x + 15}, ${y + 15})`}>{glyphs[glyph]}</g>
            <text
                x={labelSide === "bottom" ? x + 27 : x + 68}
                y={labelSide === "bottom" ? y + 72 : y + 31}
                textAnchor={labelSide === "bottom" ? "middle" : "start"}
                fontSize="10"
                className="fill-ink-soft font-sans"
            >
                {label}
            </text>
        </g>
    )
}

/** Connector: a static hairline with a honey pulse travelling along it. */
function Wire({ d }: { d: string }) {
    return (
        <>
            <path d={d} fill="none" strokeWidth="1.5" className="stroke-line" />
            <path
                d={d}
                fill="none"
                strokeWidth="1.5"
                strokeDasharray="2 10"
                strokeLinecap="round"
                className="animate-flow-dash stroke-honey"
            />
        </>
    )
}

/** Hero diagram: one lead, scored once, answered on every channel. */
export function HeroFlow({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 320 336" className={className} aria-hidden="true">
            <Wire d="M160 74 V132" />
            <Wire d="M160 186 C160 228, 58 222, 58 262" />
            <Wire d="M160 186 V262" />
            <Wire d="M160 186 C160 228, 262 222, 262 262" />
            <FlowNode
                x={133}
                y={20}
                glyph="bolt"
                label="New lead"
                labelSide="right"
            />
            <FlowNode
                x={133}
                y={132}
                glyph="sparkle"
                label="Score & qualify"
                labelSide="right"
                accent
            />
            <FlowNode x={31} y={262} glyph="database" label="CRM" />
            <FlowNode x={133} y={262} glyph="phone" label="SMS" />
            <FlowNode x={235} y={262} glyph="chat" label="Slack" />
        </svg>
    )
}

function abbrev(name: string) {
    return name
        .replace(/[^A-Za-z0-9]/g, "")
        .slice(0, 2)
        .toUpperCase()
}

/** Compact chain of integration nodes, wired left to right. */
export function NodeChain({
    tools,
    max = 4,
    onSable = false,
}: {
    tools: Array<string>
    max?: number
    onSable?: boolean
}) {
    const shown = tools.slice(0, max)
    const extra = tools.length - shown.length
    const rule = onSable ? "bg-sable-line" : "bg-line-strong"
    const node = onSable
        ? "border-sable-line bg-sable-deep text-sable-ink-soft"
        : "border-line bg-surface text-ink-soft"
    const more = onSable ? "text-sable-ink-soft" : "text-ink-faint"

    return (
        <div className="flex items-center">
            {shown.map((tool, i) => (
                <Fragment key={tool}>
                    {i > 0 && (
                        <span className={`h-px min-w-2 flex-1 ${rule}`} />
                    )}
                    <span
                        title={tool}
                        className={`flex size-8 shrink-0 items-center justify-center rounded-lg border text-[0.625rem] font-medium tracking-wide ${node}`}
                    >
                        {abbrev(tool)}
                    </span>
                </Fragment>
            ))}
            {extra > 0 && (
                <>
                    <span className={`h-px min-w-2 flex-1 ${rule}`} />
                    <span className={`nums shrink-0 text-xs ${more}`}>
                        +{extra}
                    </span>
                </>
            )}
        </div>
    )
}
