"use client"

import { useParams } from "next/navigation"
import { useState } from "react"
import { Button, toast } from "@medusajs/ui"
import { HttpTypes } from "@medusajs/types"
import { addToCart } from "@lib/data/cart"
import { trackEvent } from "@lib/tracking"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Quick add for the homepage grid. A product with one variant is added
 * directly; one with choices links to its page, so we never pick a size or
 * color for the shopper.
 */
export default function SimpleAddToCartButton({
  product,
}: {
  product: HttpTypes.StoreProduct
}) {
  const { countryCode } = useParams() as { countryCode: string }
  const [isAdding, setIsAdding] = useState(false)
  const defaultVariant = product.variants?.[0]

  const handleClick = async (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (!defaultVariant?.id) {
      return
    }

    setIsAdding(true)
    try {
      await addToCart({
        variantId: defaultVariant.id,
        quantity: 1,
        countryCode,
      })
      trackEvent("AddToCart", {
        productIds: [product.id],
        value: defaultVariant.calculated_price?.calculated_amount ?? undefined,
        currency: defaultVariant.calculated_price?.currency_code ?? undefined,
      })
      toast.success(`${product.title} added to cart`)
    } catch (error: any) {
      toast.error(error?.message ?? "Could not add to cart")
    } finally {
      setIsAdding(false)
    }
  }

  if ((product.variants?.length ?? 0) > 1) {
    return (
      <Button
        asChild
        variant="primary"
        size="small"
        className="!rounded-full w-full"
      >
        <LocalizedClientLink
          href={`/products/${product.handle}`}
          data-testid="choose-options-button"
        >
          Choose options
        </LocalizedClientLink>
      </Button>
    )
  }

  return (
    <Button
      variant="primary"
      size="small"
      className="!rounded-full w-full"
      isLoading={isAdding}
      disabled={!defaultVariant}
      onClick={handleClick}
      data-testid="quick-add-to-cart-button"
    >
      Add to Cart
    </Button>
  )
}
