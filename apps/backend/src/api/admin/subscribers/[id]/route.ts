import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import removeSubscriberWorkflow from "../../../../workflows/newsletter/remove-subscriber"

// DELETE /admin/subscribers/:id
export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  await removeSubscriberWorkflow(req.scope).run({
    input: { id: req.params.id },
  })
  res.json({ id: req.params.id, deleted: true })
}
