import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import subscribeToNewsletterWorkflow from "../../../workflows/newsletter/subscribe-to-newsletter"

// POST /store/newsletter — public, unauthenticated
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { email } = (req.body ?? {}) as { email?: unknown }

  if (typeof email !== "string" || !email.trim()) {
    return res.status(400).json({ message: "email is required" })
  }

  await subscribeToNewsletterWorkflow(req.scope).run({ input: { email } })

  res.status(201).json({ subscribed: true })
}
