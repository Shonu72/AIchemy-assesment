import { NextRequest, NextResponse } from "next/server";
import { claimDailyLoginReward } from "@/lib/rewards/daily-login-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getAuthenticatedUser(request: NextRequest) {
  const authorization = request.headers.get("authorization")?.trim();
  const userId = request.headers.get("x-user-id")?.trim();

  if (!authorization || !userId) {
    return null;
  }

  return {
    userId,
    walletAddress: request.headers.get("x-wallet-address")?.trim() || undefined,
  };
}

export async function POST(request: NextRequest) {
  const user = getAuthenticatedUser(request);

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const result = await claimDailyLoginReward(user.userId, user.walletAddress);

  if (result.alreadyClaimed) {
    return NextResponse.json(
      {
        success: false,
        message: "Daily login reward already claimed today",
        rewardAmount: result.rewardAmount,
      },
      { status: 409 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Reward claimed successfully",
    rewardAmount: result.rewardAmount,
  });
}
