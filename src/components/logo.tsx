/**
 * Hive cell: a pointy-top hexagon with a honey cell nested inside it. Reads at
 * 16px, and the hexagon is the same geometry as HexBadge and the comb texture,
 * so the mark and the furniture are visibly the same idea.
 */
export function Logo({ className = "size-6" }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            className={className}
            aria-hidden="true"
        >
            <path
                d="M12 1.6 21.09 6.8v10.4L12 22.4 2.91 17.2V6.8L12 1.6Z"
                strokeWidth="1.7"
                strokeLinejoin="round"
                className="stroke-current"
            />
            <path
                d="M12 7.4 17.04 10.2v5.6L12 18.6 6.96 15.8v-5.6L12 7.4Z"
                className="fill-honey"
            />
        </svg>
    )
}

/**
 * Seamless honeycomb texture, used behind flow canvases and dark panels.
 * Strokes are fully opaque and tile edges overlap on purpose — fade the whole
 * element with an opacity utility rather than a translucent colour, or the
 * doubled edges will print darker than the rest of the comb.
 */
export function Honeycomb({
    id,
    className = "",
}: {
    id: string
    className?: string
}) {
    // Pointy-top hexes, circumradius 14: column pitch √3·R, row pitch 1.5·R.
    // The tile holds two staggered rows, so it repeats without a seam.
    const hex = "M0 -14 12.124 -7v14L0 14-12.124 7v-14L0 -14Z"
    return (
        <svg className={className} aria-hidden="true">
            <defs>
                <pattern
                    id={id}
                    width="24.248"
                    height="42"
                    patternUnits="userSpaceOnUse"
                >
                    <g
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        strokeLinejoin="round"
                    >
                        <path d={hex} />
                        <path d={hex} transform="translate(24.248 0)" />
                        <path d={hex} transform="translate(12.124 21)" />
                        <path d={hex} transform="translate(0 42)" />
                        <path d={hex} transform="translate(24.248 42)" />
                    </g>
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${id})`} />
        </svg>
    )
}
