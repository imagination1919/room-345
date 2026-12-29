import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { WELCOME_OFFER_CODE } from "../../../lib/welcome-offer";

// Returns the welcome offer only while its promotion is active, so turning the
// promotion off in the admin also turns off the storefront pop-up
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);

  const { data: promotions } = await query.graph({
    entity: "promotion",
    fields: [
      "code",
      "status",
      "application_method.type",
      "application_method.value",
    ],
    filters: { code: WELCOME_OFFER_CODE },
  });

  const promotion = promotions[0];
  const method = promotion?.application_method;

  const offer =
    promotion?.status === "active" && method?.type === "percentage"
      ? { code: WELCOME_OFFER_CODE, percent: Number(method.value) }
      : null;

  res.json({ offer });
}
