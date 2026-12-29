"use client"

import { useState } from "react"
import type { FormEvent } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { hidePromo } from "@modules/common/components/promo-popup/storage"
import { subscribeToNewsletter } from "@lib/data/newsletter"

const EmailSignup = () => {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle"
  )

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setStatus("sending")
    try {
      await subscribeToNewsletter(email.trim())
      hidePromo()
      setStatus("done")
    } catch {
      setStatus("error")
    }
  }

  return (
    <div className="content-container py-12 small:py-16">
      <div className="rounded-large bg-cream border border-ui-border-base px-6 py-10 small:px-12 flex flex-col items-center gap-3 text-center">
        <h2 className="font-script text-forest text-4xl">Join the pack</h2>
        <p className="text-ui-fg-subtle max-w-md">
          Get new products and offers in your inbox.
        </p>

        {status === "done" ? (
          <p className="txt-compact-large-plus text-forest" role="status">
            You&apos;re on the list. Thanks for signing up!
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex w-full max-w-md flex-col gap-2 xsmall:flex-row"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Your email address"
              className="min-w-0 flex-1 rounded-full border border-ui-border-base bg-ui-bg-base px-5 py-3"
              data-testid="newsletter-email-input"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="rounded-full bg-forest px-6 py-3 txt-compact-large-plus text-paper transition-[filter] hover:brightness-110 disabled:opacity-60"
              data-testid="newsletter-submit"
            >
              {status === "sending" ? "Signing up..." : "Sign up"}
            </button>
          </form>
        )}

        {status === "error" && (
          <p className="text-rose-500 text-small-regular" role="alert">
            We couldn&apos;t sign you up. Check the address and try again.
          </p>
        )}

        <p className="text-small-regular text-ui-fg-muted max-w-md">
          By signing up you agree to receive marketing emails from Harlie&apos;s
          Pet Supply. You can unsubscribe at any time. See our{" "}
          <LocalizedClientLink
            href="/content/privacy-policy"
            className="underline"
          >
            Privacy Policy
          </LocalizedClientLink>
          .
        </p>
      </div>
    </div>
  )
}

export default EmailSignup
