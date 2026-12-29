"use client"

import { useEffect, useState } from "react"

import { isOptedOut } from "@lib/tracking"
import { OPT_OUT_KEY } from "@lib/tracking/config"

export default function TrackingOptOut() {
  const [optedOut, setOptedOut] = useState(false)

  useEffect(() => setOptedOut(isOptedOut()), [])

  const optOut = () => {
    try {
      localStorage.setItem(OPT_OUT_KEY, "1")
    } catch {
      return
    }
    window.location.reload()
  }

  return optedOut ? (
    <p role="status">
      <strong>Analytics and ad tracking are turned off on this browser.</strong>
    </p>
  ) : (
    <button
      type="button"
      onClick={optOut}
      className="w-fit rounded-full border border-ui-border-base px-5 py-2 txt-compact-medium-plus"
    >
      Turn off analytics and ad tracking
    </button>
  )
}
