export type DailyLoginRewardAuth = {
  token: string;
  userId: string;
  walletAddress?: string;
};

export type DailyLoginRewardStatus = {
  eligible: boolean;
  lastClaimDate: string | null;
  rewardAmount: number;
};

export type DailyLoginRewardClaimResponse = {
  success: boolean;
  message: string;
  rewardAmount: number;
};

type RewardApiErrorBody = {
  error?: string;
  message?: string;
};

export class DailyLoginRewardApiError extends Error {
  status: number;
  data: RewardApiErrorBody | null;

  constructor(status: number, message: string, data: RewardApiErrorBody | null) {
    super(message);
    this.name = "DailyLoginRewardApiError";
    this.status = status;
    this.data = data;
  }
}

const DAILY_LOGIN_REWARD_URL = "/api/rewards/daily-login";

function buildAuthHeaders(auth: DailyLoginRewardAuth) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${auth.token}`,
    "x-user-id": auth.userId,
  };

  if (auth.walletAddress) {
    headers["x-wallet-address"] = auth.walletAddress;
  }

  return headers;
}

async function parseJson<T>(response: Response): Promise<T | null> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  return JSON.parse(text) as T;
}

async function requestDailyLoginReward<T>(
  path: string,
  auth: DailyLoginRewardAuth,
  init: RequestInit = {}
) {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...buildAuthHeaders(auth),
      ...init.headers,
    },
  });

  const data = await parseJson<T | RewardApiErrorBody>(response);

  if (!response.ok) {
    const errorBody = data as RewardApiErrorBody | null;
    throw new DailyLoginRewardApiError(
      response.status,
      errorBody?.message ||
        errorBody?.error ||
        "Daily login reward request failed",
      errorBody
    );
  }

  return data as T;
}

export const dailyLoginRewardService = {
  getDailyLoginRewardStatus(auth: DailyLoginRewardAuth) {
    return requestDailyLoginReward<DailyLoginRewardStatus>(
      DAILY_LOGIN_REWARD_URL,
      auth
    );
  },

  claimDailyLoginReward(auth: DailyLoginRewardAuth) {
    return requestDailyLoginReward<DailyLoginRewardClaimResponse>(
      `${DAILY_LOGIN_REWARD_URL}/claim`,
      auth,
      { method: "POST" }
    );
  },
};
