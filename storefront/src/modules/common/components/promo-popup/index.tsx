"use client"

import { Dialog, DialogPanel } from "@headlessui/react"
import { XMark } from "@medusajs/icons"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { getWelcomeOffer, WelcomeOffer } from "@lib/data/welcome-offer"
import PawPrint from "./paw-print"
import PromoForm from "./promo-form"
import { hidePromo, isPromoHidden } from "./storage"

const DELAY_MS = 10000
const SCROLL_FRACTION = 0.4
// No pop-up while signing in, resetting a password, ordering or reading policies
const EXCLUDED_PATH =
  /^\/[a-z]{2}\/(account|reset-password|checkout|order|content)(\/|$)/

const PromoPopup = () => {
  const pathname = usePathname()
  const allowed = !EXCLUDED_PATH.test(pathname)
  const [offer, setOffer] = useState<WelcomeOffer | null>(null)
  const [isPhone, setIsPhone] = useState(false)

  useEffect(() => {
    if (!allowed || offer || isPromoHidden()) {
      return
    }

    let cancelled = false
    let triggered = false

    const show = async () => {
      if (triggered) {
        return
      }
      triggered = true

      const current = await getWelcomeOffer()

      if (!cancelled && current && !isPromoHidden()) {
        setIsPhone(window.matchMedia("(max-width: 767px)").matches)
        setOffer(current)
      }
    }

    const onScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight

      if (scrollable > 0 && window.scrollY / scrollable >= SCROLL_FRACTION) {
        show()
      }
    }

    const timer = window.setTimeout(show, DELAY_MS)
    window.addEventListener("scroll", onScroll, { passive: true })

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener("scroll", onScroll)
    }
  }, [allowed, offer])

  const [isClosed, setIsClosed] = useState(false)

  const close = () => {
    hidePromo()
    setIsClosed(true)
  }

  if (!offer || !allowed || isClosed) {
    return null
  }

  const closeButton = (
    <button
      type="button"
      onClick={close}
      aria-label="Close offer"
      className="absolute right-2 top-2 rounded-full p-2 text-ink"
      data-testid="promo-popup-close"
    >
      <XMark />
    </button>
  )

  // Phones get a small card that leaves the page usable
  if (isPhone) {
    return (
      <div
        role="dialog"
        aria-label={`${offer.percent}% off your first order`}
        className="fixed inset-x-3 bottom-3 z-[75] rounded-2xl border border-gold bg-cream px-5 py-4 text-ink shadow-lg"
        data-testid="promo-popup-card"
      >
        {closeButton}
        <PromoForm offer={offer} onDone={close} compact />
      </div>
    )
  }

  return (
    <Dialog open onClose={close} className="relative z-[75]">
      <div className="fixed inset-0 bg-ink/60" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-6">
        <DialogPanel
          className="relative flex w-full max-w-2xl overflow-hidden rounded-2xl bg-cream text-ink"
          data-testid="promo-popup-modal"
        >
          {closeButton}
          <div className="flex w-2/5 flex-col items-center justify-center bg-forest p-6 text-center text-paper">
            <PawPrint />
            <p className="text-6xl font-medium leading-tight">
              {offer.percent}%
            </p>
            <p className="text-large-regular">off your first order</p>
          </div>
          <div className="w-3/5 px-8 py-10">
            <PromoForm offer={offer} onDone={close} />
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}

export default PromoPopup
