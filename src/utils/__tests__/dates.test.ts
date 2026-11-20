import { describe, expect, it } from 'vitest';

import fillMissingServiceDates from '@/utils/fill-missing-service-dates';
import { getMonthRange } from '@/utils/get-month-range';
import {
  getTaipeiNow,
  getTaipeiToday,
  getTaipeiYearMonth,
} from '@/utils/taipei-time';

describe('執行環境', () => {
  it('TZ 環境變數有生效', () => {
    if (process.env.TZ) {
      expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(
        process.env.TZ
      );
    }
  });
});

describe('getMonthRange', () => {
  it('回傳該月第一天與最後一天', () => {
    expect(getMonthRange(2024, 2)).toEqual({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
    });
    expect(getMonthRange(2023, 2)).toEqual({
      startDate: '2023-02-01',
      endDate: '2023-02-28',
    });
    expect(getMonthRange(2024, 12)).toEqual({
      startDate: '2024-12-01',
      endDate: '2024-12-31',
    });
  });

  it('月份超出 1–12 時丟出錯誤', () => {
    expect(() => getMonthRange(2024, 0)).toThrow();
    expect(() => getMonthRange(2024, 13)).toThrow();
  });
});

describe('fillMissingServiceDates', () => {
  it('補齊區間內每一天，並把 null 轉成空字串', () => {
    const result = fillMissingServiceDates('2024-02-28', '2024-03-01', [
      { date: '2024-02-29', start: '09:00', end: null },
      { date: '2024-02-29', start: '13:00', end: '14:00' },
      { date: '2024-04-01', start: '09:00', end: '10:00' },
    ]);

    expect(result).toEqual([
      { date: '2024-02-28', serviceTime: [] },
      {
        date: '2024-02-29',
        serviceTime: [
          { start: '09:00', end: '' },
          { start: '13:00', end: '14:00' },
        ],
      },
      { date: '2024-03-01', serviceTime: [] },
    ]);
  });

  it('單日區間', () => {
    expect(fillMissingServiceDates('2024-03-10', '2024-03-10', [])).toEqual([
      { date: '2024-03-10', serviceTime: [] },
    ]);
  });
});

describe('taipei-time', () => {
  // 2024-01-31 16:30 UTC = 2024-02-01 00:30 台北
  const instant = new Date('2024-01-31T16:30:00Z');

  it('不論執行環境時區，都以台北牆上時間計算', () => {
    expect(getTaipeiToday(instant)).toBe('2024-02-01');
    expect(getTaipeiYearMonth(instant)).toEqual({ year: 2024, month: 2 });

    const now = getTaipeiNow(instant);
    expect(now.getHours()).toBe(0);
    expect(now.getMinutes()).toBe(30);
  });
});
