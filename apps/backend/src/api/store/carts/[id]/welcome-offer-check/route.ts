import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import removeClaimedWelcomeOfferWorkflow from "../../../../../workflows/welcome-offer/remove-claimed-welcome-offer"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { result } = await removeClaimedWelcomeOfferWorkflow(req.scope).run({
    input: { cart_id: req.params.id },
  })

  res.json(result)
}
