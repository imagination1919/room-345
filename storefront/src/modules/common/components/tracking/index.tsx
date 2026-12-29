"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

import { trackEvent, trackRouteChange } from "@lib/tracking"

export default function Tracking() {
  const pathname = usePathname()

  useEffect(() => {
    trackRouteChange(pathname)
  }, [pathname])

  return null
}

export function TrackViewContent({ productId }: { productId: string }) {
  useEffect(() => {
    trackEvent("ViewContent", { productIds: [productId] })
  }, [productId])

  return null
}

export function TrackPurchase({
  orderId,
  createdAt,
  value,
  currency,
  productIds,
}: {
  orderId: string
  createdAt: string
  value: number
  currency: string
  productIds: string[]
}) {
  useEffect(() => {
    // Count an order once, even if the confirmation page is reopened.
    const key = `tracked-order-${orderId}`
    const isOld = Date.now() - new Date(createdAt).getTime() > 86_400_000
    try {
      if (isOld || localStorage.getItem(key)) return
      localStorage.setItem(key, "1")
    } catch {
      if (isOld) return
    }
    trackEvent("Purchase", { orderId, value, currency, productIds })
  }, [orderId])

  return null
}
