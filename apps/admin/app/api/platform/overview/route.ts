import { NextResponse } from "next/server";

import { asApiResponse } from "@/lib/api-helpers";
import { loadPlatformConsoleSnapshot, requireApiPlatformAdmin } from "@/lib/platform-admin";

export async function GET(request: Request) {
  try {
    const session = await requireApiPlatformAdmin(request);
    const url = new URL(request.url);
    const search = url.searchParams.get("q");
    const snapshot = await loadPlatformConsoleSnapshot(session.user.id, search);
    return NextResponse.json(snapshot, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return asApiResponse(error);
  }
}
