import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { NEWSLETTER_MODULE } from "../../modules/newsletter"
import NewsletterModuleService from "../../modules/newsletter/service"

const removeSubscriberStep = createStep(
  "remove-subscriber",
  async (input: { id: string }, { container }) => {
    const service: NewsletterModuleService =
      container.resolve(NEWSLETTER_MODULE)
    const subscriber = await service.retrieveNewsletterSubscriber(input.id)
    // Hard delete: a removal request should leave no copy of the address.
    await service.deleteNewsletterSubscribers(input.id)
    return new StepResponse(input.id, subscriber.email)
  },
  async (email: string | undefined, { container }) => {
    if (!email) return
    const service: NewsletterModuleService =
      container.resolve(NEWSLETTER_MODULE)
    await service.createNewsletterSubscribers({ email })
  }
)

const removeSubscriberWorkflow = createWorkflow(
  "remove-subscriber",
  (input: { id: string }) => new WorkflowResponse(removeSubscriberStep(input))
)

export default removeSubscriberWorkflow
