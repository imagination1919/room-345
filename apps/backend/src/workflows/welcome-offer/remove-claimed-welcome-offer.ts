import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  ContainerRegistrationKeys,
  PromotionActions,
} from "@medusajs/framework/utils"
import { updateCartPromotionsWorkflow } from "@medusajs/medusa/core-flows"
import {
  WELCOME_OFFER_CODE,
  WELCOME_OFFER_COOLDOWN_DAYS,
} from "../../lib/welcome-offer"

type WorkflowInput = {
  cart_id: string
}

const findClaimedWelcomeOfferStep = createStep(
  "find-claimed-welcome-offer",
  async (input: WorkflowInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)

    const { data: carts } = await query.graph({
      entity: "cart",
      fields: ["email", "promotions.code"],
      filters: { id: input.cart_id },
    })

    const email = carts[0]?.email?.trim().toLowerCase()
    const hasCode = carts[0]?.promotions?.some(
      (promotion) => promotion?.code === WELCOME_OFFER_CODE
    )

    if (!email || !hasCode) {
      return new StepResponse(false)
    }

    const since = new Date(
      Date.now() - WELCOME_OFFER_COOLDOWN_DAYS * 24 * 60 * 60 * 1000
    )

    const { data: orders } = await query.graph({
      entity: "order",
      fields: ["email", "status", "items.adjustments.code"],
      filters: {
        // Case-insensitive match; wildcard characters in the address are escaped
        email: { $ilike: email.replace(/[\\%_]/g, "\\$&") },
        created_at: { $gte: since },
      },
    })

    const claimed = orders.some(
      (order) =>
        order.status !== "canceled" &&
        order.status !== "draft" &&
        order.items?.some((item) =>
          item?.adjustments?.some(
            (adjustment) => adjustment?.code === WELCOME_OFFER_CODE
          )
        )
    )

    return new StepResponse(claimed)
  }
)

// Takes the welcome code off a cart whose email address has used it recently
const removeClaimedWelcomeOfferWorkflow = createWorkflow(
  "remove-claimed-welcome-offer",
  (input: WorkflowInput) => {
    const claimed = findClaimedWelcomeOfferStep(input)

    when({ claimed }, ({ claimed }) => claimed).then(() => {
      updateCartPromotionsWorkflow.runAsStep({
        input: transform({ input }, ({ input }) => ({
          cart_id: input.cart_id,
          promo_codes: [WELCOME_OFFER_CODE],
          action: PromotionActions.REMOVE,
          force_refresh_payment_collection: true,
        })),
      })
    })

    return new WorkflowResponse({ claimed })
  }
)

export default removeClaimedWelcomeOfferWorkflow
