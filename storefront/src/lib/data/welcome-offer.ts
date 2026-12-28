"use server"

import { sdk } from "@lib/config"

export type WelcomeOffer = { code: string; percent: number }

export const getWelcomeOffer = async (): Promise<WelcomeOffer | null> =>
  sdk.client
    .fetch<{ offer: WelcomeOffer | null }>("/store/welcome-offer", {
      method: "GET",
      cache: "no-store",
    })
    .then(({ offer }) => offer)
    .catch(() => null)
