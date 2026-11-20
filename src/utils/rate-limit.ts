export type RateLimitRule = {
  /** 視窗內允許的次數 */
  limit: number;
  /** 視窗長度（毫秒） */
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  /** 被擋下時，距離可再次嘗試還要多久（毫秒）；放行時為 0 */
  retryAfterMs: number;
};

type Bucket = { count: number; resetAt: number };

type Options = {
  now?: () => number;
  /** 超過這個 key 數量時清掉已過期的紀錄，避免記憶體無限成長 */
  maxKeys?: number;
};

/**
 * 固定視窗的記憶體限流器。
 *
 * 狀態存在單一 server 行程的記憶體裡：在 serverless 環境每個 instance 各自計數，
 * 重啟後歸零，所以只能擋掉單一來源的密集請求，不是嚴格的全域上限。
 */
export function createRateLimiter({
  now = Date.now,
  maxKeys = 10_000,
}: Options = {}) {
  const buckets = new Map<string, Bucket>();

  const prune = (current: number) => {
    buckets.forEach((bucket, key) => {
      if (bucket.resetAt <= current) buckets.delete(key);
    });
  };

  return {
    hit(key: string, { limit, windowMs }: RateLimitRule): RateLimitResult {
      const current = now();
      const bucket = buckets.get(key);

      if (!bucket || bucket.resetAt <= current) {
        if (buckets.size >= maxKeys) prune(current);
        buckets.set(key, { count: 1, resetAt: current + windowMs });
        return { allowed: true, retryAfterMs: 0 };
      }

      if (bucket.count >= limit) {
        return { allowed: false, retryAfterMs: bucket.resetAt - current };
      }

      bucket.count += 1;
      return { allowed: true, retryAfterMs: 0 };
    },
  };
}
