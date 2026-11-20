import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

export const APP_TIME_ZONE = 'Asia/Taipei';

/**
 * 以台北時間表示的「現在」。
 * 回傳的 Date 其 getFullYear/getMonth/getDate 等本地欄位等於台北牆上時間，
 * 不受伺服器或瀏覽器所在時區影響，可直接交給 date-fns 的 format/startOfWeek 使用。
 */
export function getTaipeiNow(now: Date = new Date()): Date {
  return toZonedTime(now, APP_TIME_ZONE);
}

/** 台北時間的今天，格式 yyyy-MM-dd */
export function getTaipeiToday(now: Date = new Date()): string {
  return format(getTaipeiNow(now), 'yyyy-MM-dd');
}

/** 台北時間的目前年份與月份（月份 1-12） */
export function getTaipeiYearMonth(now: Date = new Date()): {
  year: number;
  month: number;
} {
  const taipeiNow = getTaipeiNow(now);
  return { year: taipeiNow.getFullYear(), month: taipeiNow.getMonth() + 1 };
}
