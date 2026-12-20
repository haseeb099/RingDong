import { NextResponse } from "next/server";
import { z } from "zod";
import { isUuid } from "@lobbystack/shared";

import { asApiResponse, jsonError, readJson } from "@/lib/api-helpers";
import { requireApiPlatformAdmin, updatePlatformBusinessSuspension } from "@/lib/platform-admin";

const bodySchema = z.object({
  suspended: z.boolean(),
  reason: z.string().trim().max(280).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ businessId: string }> },
) {
  try {
    const session = await requireApiPlatformAdmin(request);
    const { businessId } = await context.params;
    if (!isUuid(businessId)) {
      return jsonError("Invalid business ID.", 400, "invalid_business_id");
    }
    const body = bodySchema.parse(await readJson(request));
    const result = await updatePlatformBusinessSuspension({
      userId: session.user.id,
      businessId,
      suspended: body.suspended,
      reason: body.reason ?? null,
    });
    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return asApiResponse(error);
  }
}
