import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createPromotionsWorkflow } from "@medusajs/medusa/core-flows"
import { WELCOME_OFFER_CODE } from "../lib/welcome-offer"

/**
 * Creates the 10% welcome promotion if it does not exist yet. Safe to run more
 * than once; it never changes an existing promotion.
 * Run: `npx medusa exec ./src/scripts/create-welcome-promotion.ts`
 */
export default async function create_welcome_promotion({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const promotionModuleService = container.resolve(Modules.PROMOTION)

  const [existing] = await promotionModuleService.listPromotions({
    code: WELCOME_OFFER_CODE,
  })

  if (existing) {
    logger.info(`Promotion ${WELCOME_OFFER_CODE} already exists.`)
    return
  }

  await createPromotionsWorkflow(container).run({
    input: {
      promotionsData: [
        {
          code: WELCOME_OFFER_CODE,
          type: "standard",
          status: "active",
          application_method: {
            type: "percentage",
            target_type: "items",
            allocation: "across",
            value: 10,
          },
        },
      ],
    },
  })

  logger.info(`Created promotion ${WELCOME_OFFER_CODE} (10% off items).`)
}
