import { readFile, writeFile } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";

export const DAILY_LOGIN_REWARD_AMOUNT = 50;

export type DailyLoginClaim = {
  userId: string;
  walletAddress?: string;
  lastClaimDate: string;
  totalClaimed: number;
};

type DailyLoginStore = Record<string, DailyLoginClaim>;

const STORE_PATH = join(tmpdir(), "zelario-daily-login-rewards.json");

export function getUtcDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

async function readStore(): Promise<DailyLoginStore> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as unknown;

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    return parsed as DailyLoginStore;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return {};
    }

    throw error;
  }
}

async function writeStore(store: DailyLoginStore) {
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

export async function getDailyLoginClaim(userId: string) {
  const store = await readStore();
  return store[userId] ?? null;
}

export async function getDailyLoginStatus(userId: string) {
  const claim = await getDailyLoginClaim(userId);
  const today = getUtcDateKey();

  return {
    eligible: claim?.lastClaimDate !== today,
    lastClaimDate: claim?.lastClaimDate ?? null,
    rewardAmount: DAILY_LOGIN_REWARD_AMOUNT,
  };
}

export async function claimDailyLoginReward(
  userId: string,
  walletAddress?: string
) {
  const store = await readStore();
  const existingClaim = store[userId];
  const today = getUtcDateKey();

  if (existingClaim?.lastClaimDate === today) {
    return {
      claimed: false,
      alreadyClaimed: true,
      claim: existingClaim,
      rewardAmount: DAILY_LOGIN_REWARD_AMOUNT,
    };
  }

  const claim: DailyLoginClaim = {
    userId,
    walletAddress,
    lastClaimDate: today,
    totalClaimed: (existingClaim?.totalClaimed ?? 0) + DAILY_LOGIN_REWARD_AMOUNT,
  };

  store[userId] = claim;
  await writeStore(store);

  return {
    claimed: true,
    alreadyClaimed: false,
    claim,
    rewardAmount: DAILY_LOGIN_REWARD_AMOUNT,
  };
}
