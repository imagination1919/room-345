const KEY = "promo_popup_hidden_until"
const DAYS_HIDDEN = 30

export const isPromoHidden = (): boolean => {
  try {
    return Number(window.localStorage.getItem(KEY)) > Date.now()
  } catch {
    return false
  }
}

// Called when the pop-up is closed and after any email sign-up
export const hidePromo = (): void => {
  try {
    const until = Date.now() + DAYS_HIDDEN * 24 * 60 * 60 * 1000
    window.localStorage.setItem(KEY, String(until))
  } catch {
    // Storage can be blocked; the pop-up may then show again on a later visit
  }
}
