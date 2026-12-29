import { HttpTypes } from "@medusajs/types"

/** "Select size and color" - names whichever options still need a choice. */
export const getSelectLabel = (
  product: HttpTypes.StoreProduct,
  options: Record<string, string | undefined>
) => {
  const missing = (product.options ?? [])
    .filter((option) => !options[option.id])
    .map((option) => (option.title ?? "option").toLowerCase())
    .sort((a, b) => Number(b === "size") - Number(a === "size"))

  if (!missing.length) {
    return null
  }

  const last = missing.pop()
  return `Select ${missing.length ? `${missing.join(", ")} and ${last}` : last}`
}
