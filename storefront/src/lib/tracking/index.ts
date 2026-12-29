import {
  GA_ID,
  HAS_TRACKING,
  META_PIXEL_ID,
  OPT_OUT_KEY,
  TIKTOK_PIXEL_ID,
} from "./config"
import {
  loadGoogleAnalytics,
  loadMetaPixel,
  loadTikTokPixel,
} from "./snippets"

// These pages carry reset tokens, share tokens or account details in the URL or
// on screen, so no third-party script is started on them.
const PRIVATE_PATH =
  /^\/[a-z]{2}\/(reset-password|account|wishlist\/shared)(\/|$)|\/transfer\//

let started = false
let lastPath = ""

export const isOptedOut = () => {
  if ((navigator as any).globalPrivacyControl) {
    return true
  }
  try {
    return localStorage.getItem(OPT_OUT_KEY) === "1"
  } catch {
    return false
  }
}

const startTracking = () => {
  if (typeof window === "undefined") return false
  if (started) return true
  if (!HAS_TRACKING || isOptedOut()) return false
  if (PRIVATE_PATH.test(window.location.pathname)) return false

  if (GA_ID) loadGoogleAnalytics(GA_ID)
  if (META_PIXEL_ID) loadMetaPixel(META_PIXEL_ID)
  if (TIKTOK_PIXEL_ID) loadTikTokPixel(TIKTOK_PIXEL_ID)
  started = true
  lastPath = window.location.pathname
  return true
}

// Google and Meta follow client-side navigation themselves; TikTok does not.
export const trackRouteChange = (path: string) => {
  if (!startTracking() || path === lastPath) return
  lastPath = path
  ;(window as any).ttq?.page()
}

const GA_EVENTS = {
  ViewContent: "view_item",
  AddToCart: "add_to_cart",
  Purchase: "purchase",
}

export const trackEvent = (
  name: keyof typeof GA_EVENTS,
  data: {
    productIds: string[]
    value?: number
    currency?: string
    orderId?: string
  }
) => {
  if (!startTracking()) return

  const w = window as any
  const money =
    data.value !== undefined && data.currency
      ? { value: data.value, currency: data.currency.toUpperCase() }
      : {}

  w.gtag?.("event", GA_EVENTS[name], {
    ...money,
    transaction_id: data.orderId,
    items: data.productIds.map((id) => ({ item_id: id })),
  })
  w.fbq?.(
    "track",
    name,
    { ...money, content_ids: data.productIds, content_type: "product" },
    data.orderId ? { eventID: data.orderId } : undefined
  )
  w.ttq?.track(name, {
    ...money,
    contents: data.productIds.map((id) => ({
      content_id: id,
      content_type: "product",
    })),
  })
}
