import { describe, expect, it } from 'vitest';

import getDaysFromSchedules from '@/features/dashboard/utils/getDaysFromSchedule';
import { getThisWeekDateRange } from '@/features/dashboard/utils/getThisWeekDateRange';
import { Schedule } from '@/types/client';

describe('getThisWeekDateRange', () => {
  it('以台北時間計算週日開始的一週', () => {
    // 2024-03-03 17:00 UTC = 2024-03-04（週一）01:00 台北
    expect(getThisWeekDateRange(new Date('2024-03-03T17:00:00Z'))).toEqual({
      startOfThisWeek: '2024-03-03',
      endOfThisWeek: '2024-03-09',
      today: '2024-03-04',
    });
  });

  it('台北週日凌晨仍屬於新的一週', () => {
    // 2024-03-09 16:30 UTC = 2024-03-10（週日）00:30 台北
    expect(getThisWeekDateRange(new Date('2024-03-09T16:30:00Z'))).toEqual({
      startOfThisWeek: '2024-03-10',
      endOfThisWeek: '2024-03-16',
      today: '2024-03-10',
    });
  });
});

describe('getDaysFromSchedules', () => {
  const schedules: Schedule[] = [
    {
      clientId: 'c1',
      clientName: '王小明',
      serviceTime: [
        { date: '2024-03-04', start: '09:00', end: '12:00' },
        { date: '2024-03-04', start: '14:00', end: '16:00' },
        { date: '2024-03-06', start: null, end: null },
        { date: '2024-03-20', start: '09:00', end: '10:00' },
      ],
    },
    {
      clientId: 'c2',
      clientName: '李小華',
      serviceTime: [{ date: '2024-03-05', start: '08:00', end: '09:00' }],
    },
  ];

  it('從週日開始產生七天，帶出該個案的開始時間', () => {
    const days = getDaysFromSchedules(
      schedules,
      'c1',
      '2024-03-03',
      '2024-03-05'
    );

    expect(days).toHaveLength(7);
    expect(days.map((d) => d.date)).toEqual([3, 4, 5, 6, 7, 8, 9]);
    expect(days.map((d) => d.day)).toEqual([
      '日',
      '一',
      '二',
      '三',
      '四',
      '五',
      '六',
    ]);
    expect(days[1].time).toEqual(['09:00', '14:00']);
    expect(days[2].time).toEqual([]);
    expect(days[3].time).toEqual(['']);
    expect(days.map((d) => d.isToday)).toEqual([
      false,
      false,
      true,
      false,
      false,
      false,
      false,
    ]);
  });

  it('找不到個案時七天都沒有時段', () => {
    const days = getDaysFromSchedules(
      schedules,
      'x',
      '2024-03-03',
      '2024-03-05'
    );
    expect(days.every((d) => d.time.length === 0)).toBe(true);
  });

  it('跨月的週', () => {
    const days = getDaysFromSchedules([], 'c1', '2024-02-25', '2024-03-01');
    expect(days.map((d) => d.date)).toEqual([25, 26, 27, 28, 29, 1, 2]);
    expect(days[5].isToday).toBe(true);
  });
});
