"use client"

import { useSearchParams } from "next/navigation"

import { WELCOME_CODE_CLAIMED_MESSAGE } from "@lib/util/welcome-code"

const WelcomeCodeNotice = () => {
  const searchParams = useSearchParams()

  if (searchParams.get("welcome_code") !== "claimed") {
    return null
  }

  return (
    <div className="content-container pt-8">
      <p
        className="rounded-large border border-gold bg-cream px-5 py-4 text-ink"
        role="alert"
        data-testid="welcome-code-claimed"
      >
        {WELCOME_CODE_CLAIMED_MESSAGE}
      </p>
    </div>
  )
}

export default WelcomeCodeNotice
