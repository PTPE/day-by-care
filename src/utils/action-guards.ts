import { headers } from 'next/headers';

import { createRateLimiter, RateLimitRule } from '@/utils/rate-limit';

const MINUTE = 60 * 1000;

export const RATE_LIMITS = {
  // 以來源 IP 計
  signIn: { limit: 10, windowMs: 5 * MINUTE },
  signUp: { limit: 5, windowMs: 60 * MINUTE },
  // 以登入者計
  write: { limit: 60, windowMs: MINUTE },
  ibon: { limit: 5, windowMs: 10 * MINUTE },
  password: { limit: 5, windowMs: 15 * MINUTE },
} satisfies Record<string, RateLimitRule>;

type RateLimitName = keyof typeof RATE_LIMITS;

const limiter = createRateLimiter();

export const RATE_LIMIT_MESSAGE = '操作過於頻繁，請稍後再試';

/** 是否放行；key 通常是 user id 或來源 IP */
export function checkRateLimit(name: RateLimitName, key: string): boolean {
  return limiter.hit(`${name}:${key}`, RATE_LIMITS[name]).allowed;
}

export function enforceRateLimit(name: RateLimitName, key: string) {
  if (!checkRateLimit(name, key)) {
    throw new Error(RATE_LIMIT_MESSAGE);
  }
}

/** 來源 IP（取 proxy 帶來的第一個位址）；拿不到時所有請求共用同一個 key */
export function getClientIp(): string {
  const headersList = headers();
  const forwarded = headersList.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || headersList.get('x-real-ip') || 'unknown';
}

// 登入頁公開的測試帳號，任何人都能登入，所以要限制它能做的事
const DEMO_ACCOUNT_EMAIL = (
  process.env.DEMO_ACCOUNT_EMAIL ?? 'test@mail.com'
).toLowerCase();

/** 測試帳號最多能建立的個案數 */
export const DEMO_MAX_CLIENTS = 20;

export function isDemoUser(user: { email?: string | null }): boolean {
  return user.email?.toLowerCase() === DEMO_ACCOUNT_EMAIL;
}

export function assertNotDemoUser(user: { email?: string | null }) {
  if (isDemoUser(user)) {
    throw new Error('測試帳號無法使用此功能');
  }
}
