import type { Automation } from "#/data/automations"

import { Link } from "@tanstack/react-router"

import { NodeChain } from "./flow-diagram"
import { Arrow, Chip } from "./ui"

export function AutomationCard({ automation }: { automation: Automation }) {
    return (
        <Link
            to="/automations/$slug"
            params={{ slug: automation.slug }}
            className="group border-line bg-surface shadow-raised hover:border-line-strong hover:shadow-lifted flex flex-col rounded-xl border p-5 transition duration-200 ease-out hover:-translate-y-0.5"
        >
            <div className="flex items-start justify-between gap-3">
                <Chip>{automation.category}</Chip>
                <span className="font-display nums text-ink text-lg font-semibold">
                    ${automation.price}
                </span>
            </div>

            <h3 className="text-ink mt-4 text-lg leading-snug">
                {automation.name}
            </h3>
            <p className="text-ink-soft mt-2 flex-1 text-sm leading-relaxed">
                {automation.tagline}
            </p>

            <div className="mt-5">
                <NodeChain tools={automation.integrations} />
            </div>

            <div className="border-line mt-5 flex items-center justify-between border-t pt-4">
                <span className="text-ink-faint text-xs">
                    Saves{" "}
                    <span className="text-ink-soft">
                        {automation.timeSavedPerWeek}
                    </span>{" "}
                    a week
                </span>
                <span className="text-ink-soft group-hover:text-honey-ink flex items-center gap-1 text-xs font-medium transition-colors">
                    View
                    <Arrow className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
            </div>
        </Link>
    )
}
