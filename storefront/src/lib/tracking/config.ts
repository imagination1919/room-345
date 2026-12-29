// IDs are set in the storefront .env and baked in at build time. A tool with no
// ID is never loaded, and the privacy policy only names the tools that have one.
const clean = (id?: string) =>
  id && /^[A-Za-z0-9-]+$/.test(id.trim()) ? id.trim() : undefined

export const GA_ID = clean(process.env.NEXT_PUBLIC_GA_ID)
export const META_PIXEL_ID = clean(process.env.NEXT_PUBLIC_META_PIXEL_ID)
export const TIKTOK_PIXEL_ID = clean(process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID)

export const HAS_AD_PIXELS = Boolean(META_PIXEL_ID || TIKTOK_PIXEL_ID)
export const HAS_TRACKING = Boolean(GA_ID) || HAS_AD_PIXELS

export const OPT_OUT_KEY = "tracking-opt-out"
