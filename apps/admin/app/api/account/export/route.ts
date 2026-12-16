import { NextResponse } from "next/server";

import { exportPersonalData } from "@lobbystack/domain";
import { getAuthDatabase } from "@/lib/auth";
import { signedInRoute } from "@/lib/operator-request";

export const dynamic = "force-dynamic";

/** A JSON download of the signed-in person's account data. The body and query cannot name another user. */
export const GET = signedInRoute(async ({ userId, domain }) => {
  const data = await exportPersonalData({ auth: getAuthDatabase().db, app: domain.db, userId });
  return new NextResponse(JSON.stringify(data), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": "attachment; filename=\"personal-data.json\"",
    },
  });
});
