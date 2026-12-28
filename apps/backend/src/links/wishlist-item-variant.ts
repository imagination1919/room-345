import ProductModule from "@medusajs/medusa/product"
import WishlistModule from "../modules/wishlist"
import { defineLink } from "@medusajs/framework/utils"

// isList: many customers' wishlist items can point at the same variant.
export default defineLink(ProductModule.linkable.productVariant, {
  linkable: WishlistModule.linkable.wishlistItem,
  isList: true,
})
