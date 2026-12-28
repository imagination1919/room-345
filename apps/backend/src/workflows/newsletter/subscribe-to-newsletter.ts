import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { MedusaError } from "@medusajs/framework/utils"
import { NEWSLETTER_MODULE } from "../../modules/newsletter"
import NewsletterModuleService from "../../modules/newsletter/service"

type WorkflowInput = {
  email: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const upsertSubscriberStep = createStep(
  "upsert-subscriber",
  async (input: WorkflowInput, { container }) => {
    const service: NewsletterModuleService =
      container.resolve(NEWSLETTER_MODULE)
    const email = input.email.trim().toLowerCase()

    if (email.length > 254 || !EMAIL_RE.test(email)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "A valid email is required."
      )
    }

    // Signing up twice succeeds quietly, so the form never reveals who is on the list.
    const [existing] = await service.listNewsletterSubscribers({ email })
    if (existing) {
      return new StepResponse(existing.id, null)
    }

    const subscriber = await service.createNewsletterSubscribers({ email })
    return new StepResponse(subscriber.id, subscriber.id)
  },
  async (createdId: string | null | undefined, { container }) => {
    if (!createdId) return
    const service: NewsletterModuleService =
      container.resolve(NEWSLETTER_MODULE)
    await service.deleteNewsletterSubscribers(createdId)
  }
)

const subscribeToNewsletterWorkflow = createWorkflow(
  "subscribe-to-newsletter",
  (input: WorkflowInput) => new WorkflowResponse(upsertSubscriberStep(input))
)

export default subscribeToNewsletterWorkflow
