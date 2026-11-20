import { endOfWeek, startOfWeek, format } from 'date-fns';

import { getTaipeiNow } from '@/utils/taipei-time';

/**
 * 以台北時間計算本週（週日開始）的範圍與今天。
 * 應在伺服器呼叫一次後以 props 傳給 client component，避免伺服器（可能是 UTC）
 * 與瀏覽器算出不同的週而造成 hydration mismatch 或查錯週。
 */
export function getThisWeekDateRange(now: Date = new Date()) {
  const taipeiNow = getTaipeiNow(now);

  const startOfThisWeek = format(startOfWeek(taipeiNow), 'yyyy-MM-dd');
  const endOfThisWeek = format(endOfWeek(taipeiNow), 'yyyy-MM-dd');
  const today = format(taipeiNow, 'yyyy-MM-dd');

  return {
    startOfThisWeek,
    endOfThisWeek,
    today,
  };
}
