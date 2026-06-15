import { NextRequest, NextResponse } from "next/server";
import { getDailyLoginStatus } from "@/lib/rewards/daily-login-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getAuthenticatedUserId(request: NextRequest) {
  const authorization = request.headers.get("authorization")?.trim();
  const userId = request.headers.get("x-user-id")?.trim();

  if (!authorization || !userId) {
    return null;
  }

  return userId;
}

export async function GET(request: NextRequest) {
  const userId = getAuthenticatedUserId(request);

  if (!userId) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const status = await getDailyLoginStatus(userId);
  return NextResponse.json(status);
}
