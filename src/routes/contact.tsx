import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"

import { Logo } from "#/components/logo"
import {
    Arrow,
    button,
    Check,
    Eyebrow,
    Reveal,
    TextAreaField,
    TextField,
} from "#/components/ui"

/**
 * Contact-form delivery via FormSubmit's AJAX API (https://formsubmit.co),
 * posted straight from the visitor's browser so their own IP carries the
 * request — server-side relaying tripped FormSubmit's per-IP rate limit on
 * Cloudflare's shared egress addresses.
 */
const ENDPOINT = "https://formsubmit.co/ajax/ammariqbal043@gmail.com"

async function sendContactEmail(data: {
    name: string
    email: string
    message: string
}): Promise<void> {
    const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
            "content-type": "application/json",
            accept: "application/json",
        },
        body: JSON.stringify({
            ...data,
            _subject: `[SableHive] Message from ${data.name}`,
            // Replies land with the person who wrote in.
            _replyto: data.email,
            _template: "table",
            _captcha: "false",
        }),
    })

    const result: unknown = await response.json().catch(() => null)
    const success =
        typeof result === "object" &&
        result !== null &&
        "success" in result &&
        (result.success === true || result.success === "true")

    if (!response.ok || !success) throw new Error("Delivery failed")
}

export const Route = createFileRoute("/contact")({
    head: () => ({
        meta: [
            { title: "Contact — SableHive" },
            {
                name: "description",
                content:
                    "Ask about an automation, commission a custom build, or get help with a purchase. A person replies.",
            },
        ],
    }),
    component: ContactPage,
})

function ContactPage() {
    const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle")
    const [error, setError] = useState<string | null>(null)

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        const data = new FormData(form)

        const name = String(data.get("name") ?? "")
            .trim()
            .slice(0, 100)
        const email = String(data.get("email") ?? "")
            .trim()
            .slice(0, 200)
        const message = String(data.get("message") ?? "")
            .trim()
            .slice(0, 5000)
        const website = String(data.get("website") ?? "")

        setError(null)
        if (!name) {
            setError("Please tell us your name.")
            return
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("That email address doesn't look right.")
            return
        }
        if (message.length < 10) {
            setError("Tell us a little more — a couple of sentences helps.")
            return
        }

        // Honeypot: pretend success without sending, so bots learn nothing.
        if (website) {
            setStatus("sent")
            return
        }

        setStatus("sending")
        try {
            await sendContactEmail({ name, email, message })
            setStatus("sent")
        } catch {
            setStatus("idle")
            setError(
                "Something went wrong sending your message — please try again in a moment.",
            )
        }
    }

    return (
        <div className="mx-auto max-w-6xl px-6 pt-14 sm:pt-16">
            <div className="grid gap-12 lg:grid-cols-[20rem_1fr] lg:gap-16">
                <div className="lg:sticky lg:top-28 lg:self-start">
                    <Reveal>
                        <Eyebrow>Contact</Eyebrow>
                        <h1 className="text-ink mt-6 text-4xl leading-[1.05] tracking-[-0.03em] sm:text-5xl">
                            Talk to a person.
                        </h1>
                        <p className="text-ink-soft mt-5 text-sm leading-relaxed">
                            Ask about an automation, commission a custom build,
                            or get help with something you bought. Every message
                            lands with a person, not a queue.
                        </p>
                    </Reveal>
                </div>

                {status === "sent" ? (
                    <Reveal className="border-line bg-surface shadow-raised max-w-xl rounded-2xl border p-8 sm:p-10">
                        <Logo className="text-honey size-9" />
                        <h2 className="text-ink mt-6 text-2xl">
                            Message sent.
                        </h2>
                        <p className="text-ink-soft mt-3 leading-relaxed">
                            Thanks for writing in — a person reads every
                            message, and you&apos;ll hear back within one
                            business day.
                        </p>
                    </Reveal>
                ) : (
                    <Reveal delay={120} className="max-w-xl">
                        <form
                            onSubmit={handleSubmit}
                            className="border-line bg-surface shadow-raised space-y-6 rounded-2xl border p-8 sm:p-10"
                        >
                            <div className="grid gap-6 sm:grid-cols-2">
                                <TextField
                                    id="contact-name"
                                    label="Name"
                                    name="name"
                                    type="text"
                                    required
                                    maxLength={100}
                                    autoComplete="name"
                                    placeholder="Ada Lovelace"
                                />
                                <TextField
                                    id="contact-email"
                                    label="Email"
                                    name="email"
                                    type="email"
                                    required
                                    maxLength={200}
                                    autoComplete="email"
                                    placeholder="you@company.com"
                                />
                            </div>

                            <TextAreaField
                                id="contact-message"
                                label="What can we help with?"
                                name="message"
                                required
                                minLength={10}
                                maxLength={5000}
                                rows={6}
                                placeholder="The process you want automated, the tools it should connect, or the order you need help with…"
                            />

                            {/* Honeypot: hidden from people, tempting to bots. */}
                            <div aria-hidden="true" className="hidden">
                                <label htmlFor="contact-website">Website</label>
                                <input
                                    id="contact-website"
                                    name="website"
                                    type="text"
                                    tabIndex={-1}
                                    autoComplete="off"
                                />
                            </div>

                            {error && (
                                <p
                                    role="alert"
                                    className="text-ink border-line bg-sunken rounded-lg border px-4 py-3 text-sm leading-relaxed"
                                >
                                    {error}
                                </p>
                            )}

                            <div className="flex flex-wrap items-center gap-4">
                                <button
                                    type="submit"
                                    disabled={status === "sending"}
                                    className={button({
                                        size: "lg",
                                        className:
                                            "disabled:cursor-not-allowed disabled:opacity-60",
                                    })}
                                >
                                    {status === "sending"
                                        ? "Sending…"
                                        : "Send message"}
                                    <Arrow />
                                </button>
                                <p className="text-ink-faint flex items-center gap-2 text-xs">
                                    <Check className="text-honey-ink" />
                                    Replies within one business day
                                </p>
                            </div>
                        </form>
                    </Reveal>
                )}
            </div>
        </div>
    )
}
