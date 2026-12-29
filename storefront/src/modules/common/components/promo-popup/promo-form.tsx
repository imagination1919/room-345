"use client"

import { DialogTitle } from "@headlessui/react"
import { useState } from "react"
import type { FormEvent } from "react"

import { subscribeToNewsletter } from "@lib/data/newsletter"
import type { WelcomeOffer } from "@lib/data/welcome-offer"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { hidePromo } from "./storage"

type PromoFormProps = {
  offer: WelcomeOffer
  onDone: () => void
  compact?: boolean
}

const PromoForm = ({ offer, onDone, compact }: PromoFormProps) => {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle"
  )
  const [copyFailed, setCopyFailed] = useState(false)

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

  const copyAndClose = async () => {
    try {
      await navigator.clipboard.writeText(offer.code)
      onDone()
    } catch {
      setCopyFailed(true)
    }
  }

  // The desktop modal needs a DialogTitle; the phone card is not a Dialog
  const Title = compact ? "h2" : DialogTitle
  const titleClass = `font-script text-forest leading-none ${
    compact ? "text-3xl pr-8" : "text-4xl"
  }`

  if (status === "done") {
    return (
      <div className="flex flex-col gap-3 text-center" role="status">
        <Title className={titleClass}>You&apos;re in!</Title>
        <p className="text-base-regular">
          Enter this code in your cart or at checkout.
        </p>
        <p
          className="select-all rounded-xl border-2 border-dashed border-leaf bg-mist py-3 text-2xl font-medium tracking-widest text-forest-deep"
          data-testid="promo-code"
        >
          {offer.code}
        </p>
        <button
          type="button"
          onClick={copyFailed ? onDone : copyAndClose}
          className="rounded-full bg-forest px-6 py-3 txt-compact-large-plus text-paper hover:brightness-110"
        >
          {copyFailed ? "Continue shopping" : "Copy code and shop"}
        </button>
        {copyFailed && (
          <p className="text-small-regular">Select the code to copy it.</p>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <Title className={titleClass}>
        {compact
          ? `${offer.percent}% off for you`
          : "A treat for your best friend"}
      </Title>
      <p className="text-base-regular">
        {compact
          ? "Join the pack for a code for your next order."
          : "Sign up and we'll show your code right away."}
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <label htmlFor="promo-email" className="sr-only">
          Email address
        </label>
        <input
          id="promo-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Your email address"
          className="rounded-full border border-ui-border-base bg-paper px-5 py-2.5 text-base"
          data-testid="promo-email-input"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className={`rounded-full px-6 py-3 txt-compact-large-plus hover:brightness-105 disabled:opacity-60 ${
            compact ? "bg-forest text-paper" : "bg-gold text-ink"
          }`}
          data-testid="promo-submit"
        >
          {status === "sending"
            ? "Signing up..."
            : compact
            ? "Get my code"
            : `Unlock ${offer.percent}% off`}
        </button>
      </form>
      {status === "error" && (
        <p className="text-rose-700 text-small-regular" role="alert">
          We couldn&apos;t sign you up. Check the address and try again.
        </p>
      )}
      <p className="text-xsmall-regular text-ui-fg-subtle">
        You agree to receive marketing emails. Unsubscribe any time. See our{" "}
        <LocalizedClientLink
          href="/content/privacy-policy"
          className="underline"
        >
          Privacy Policy
        </LocalizedClientLink>
        .
      </p>
    </div>
  )
}

export default PromoForm
