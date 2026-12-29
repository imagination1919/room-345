"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"

export const subscribeToNewsletter = async (email: string): Promise<void> => {
  await sdk.client
    .fetch("/store/newsletter", { method: "POST", body: { email } })
    .catch(medusaError)
}
