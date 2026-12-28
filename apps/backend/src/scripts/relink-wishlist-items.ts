import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import type { LinkDefinition } from "@medusajs/framework/types"
import { WISHLIST_MODULE } from "../modules/wishlist"

/**
 * Re-creates missing product and variant links for wishlist items left unlinked
 * by the old one-item-per-product link. Safe to run more than once.
 * Run: `npx medusa exec ./src/scripts/relink-wishlist-items.ts`
 */
export default async function relink_wishlist_items({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)

  const { data: items } = await query.graph({
    entity: "wishlist_item",
    fields: [
      "id",
      "product_id",
      "product_variant_id",
      "product.id",
      "product_variant.id",
    ],
  })

  let repaired = 0
  for (const item of items as any[]) {
    const missing: LinkDefinition[] = []
    if (!item.product) {
      missing.push({
        [Modules.PRODUCT]: { product_id: item.product_id },
        [WISHLIST_MODULE]: { wishlist_item_id: item.id },
      })
    }
    if (item.product_variant_id && !item.product_variant) {
      missing.push({
        [Modules.PRODUCT]: { product_variant_id: item.product_variant_id },
        [WISHLIST_MODULE]: { wishlist_item_id: item.id },
      })
    }
    if (!missing.length) continue
    await link.create(missing)
    repaired++
  }

  logger.info(`Checked ${items.length} wishlist items, repaired ${repaired}.`)
}
