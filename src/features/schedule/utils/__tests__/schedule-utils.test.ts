import { describe, expect, it } from 'vitest';

import { DayOfWeek, WeekSchedule } from '@/features/schedule/types';
import {
  toServiceTimePerDay,
  weekScheduleToMonthSchedule,
} from '@/features/schedule/utils';

const emptyWeek = (): WeekSchedule => ({
  [DayOfWeek.SUNDAY]: [],
  [DayOfWeek.MONDAY]: [],
  [DayOfWeek.TUESDAY]: [],
  [DayOfWeek.WEDNESDAY]: [],
  [DayOfWeek.THURSDAY]: [],
  [DayOfWeek.FRIDAY]: [],
  [DayOfWeek.SATURDAY]: [],
});

describe('weekScheduleToMonthSchedule', () => {
  it('把週模板展開到當月每個對應星期幾，略過空白時段', () => {
    const weekSchedule = emptyWeek();
    weekSchedule[DayOfWeek.MONDAY] = [
      { start: '09:00', end: '12:00' },
      { start: '', end: '' },
    ];

    const result = weekScheduleToMonthSchedule({
      year: 2024,
      month: 2,
      weekSchedule,
    });

    // 2024 年 2 月的週一：5、12、19、26
    expect(result).toEqual(
      ['2024-02-05', '2024-02-12', '2024-02-19', '2024-02-26'].map((date) => ({
        date,
        serviceTime: { startTime: '09:00', endTime: '12:00' },
      }))
    );
  });

  it('包含月初與月底，同一天多個時段', () => {
    const weekSchedule = emptyWeek();
    // 2024-02-01 是週四，2024-02-29 也是週四
    weekSchedule[DayOfWeek.THURSDAY] = [
      { start: '08:00', end: '09:00' },
      { start: '13:00', end: '15:00' },
    ];

    const result = weekScheduleToMonthSchedule({
      year: 2024,
      month: 2,
      weekSchedule,
    });

    expect(result).toHaveLength(10);
    expect(result[0].date).toBe('2024-02-01');
    expect(result[result.length - 1]).toEqual({
      date: '2024-02-29',
      serviceTime: { startTime: '13:00', endTime: '15:00' },
    });
  });

  it('全部空白時回傳空陣列', () => {
    expect(
      weekScheduleToMonthSchedule({
        year: 2024,
        month: 3,
        weekSchedule: emptyWeek(),
      })
    ).toEqual([]);
  });
});

describe('toServiceTimePerDay', () => {
  it('略過空白時段', () => {
    expect(
      toServiceTimePerDay('2024-03-01', [
        { start: '09:00', end: '10:00' },
        { start: '', end: '' },
      ])
    ).toEqual([
      {
        date: '2024-03-01',
        serviceTime: { startTime: '09:00', endTime: '10:00' },
      },
    ]);
  });

  it('全部空白時送出一筆空時段代表清空該日', () => {
    expect(toServiceTimePerDay('2024-03-01', [{ start: '', end: '' }])).toEqual(
      [{ date: '2024-03-01', serviceTime: { startTime: '', endTime: '' } }]
    );
    expect(toServiceTimePerDay('2024-03-01', [])).toEqual([
      { date: '2024-03-01', serviceTime: { startTime: '', endTime: '' } },
    ]);
  });
});
