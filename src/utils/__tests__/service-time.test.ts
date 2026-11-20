import { describe, expect, it } from 'vitest';

import { calculateServiceTimeLengthInHours } from '@/utils/calculate-service-time-in-hours';
import calculateTotalServiceHours from '@/utils/calculate-total-service-time-in-hours';
import { getValidServiceTime } from '@/utils/get-valid-service-time';

describe('calculateServiceTimeLengthInHours', () => {
  const date = '2024-03-01';

  it('計算時數並四捨五入到小數一位', () => {
    expect(
      calculateServiceTimeLengthInHours({ date, start: '09:00', end: '12:30' })
    ).toBe(3.5);
    // 80 分鐘 = 1.333… 小時
    expect(
      calculateServiceTimeLengthInHours({
        date,
        start: '09:00:00',
        end: '10:20:00',
      })
    ).toBe(1.3);
    // 50 分鐘 = 0.8333… 小時
    expect(
      calculateServiceTimeLengthInHours({ date, start: '09:00', end: '09:50' })
    ).toBe(0.8);
  });

  it('缺少欄位或格式錯誤時為 0', () => {
    expect(
      calculateServiceTimeLengthInHours({
        date: '',
        start: '09:00',
        end: '10:00',
      })
    ).toBe(0);
    expect(
      calculateServiceTimeLengthInHours({ date, start: '', end: '10:00' })
    ).toBe(0);
    expect(
      calculateServiceTimeLengthInHours({ date, start: '09:00', end: '' })
    ).toBe(0);
    expect(
      calculateServiceTimeLengthInHours({ date, start: '25:00', end: '26:00' })
    ).toBe(0);
  });

  it('現行行為：結束早於開始時回傳負值（不處理跨夜）', () => {
    expect(
      calculateServiceTimeLengthInHours({ date, start: '12:00', end: '09:00' })
    ).toBe(-3);
  });
});

describe('calculateTotalServiceHours', () => {
  it('每段先四捨五入再加總', () => {
    expect(
      calculateTotalServiceHours([
        { date: '2024-03-01', start: '09:00', end: '10:20' },
        { date: '2024-03-01', start: '13:00', end: '14:20' },
      ])
    ).toBe(2.6);
  });

  it('null 時段算 0，空陣列為 0', () => {
    expect(
      calculateTotalServiceHours([
        { date: '2024-03-01', start: null, end: null },
        { date: '2024-03-01', start: '09:00', end: '11:00' },
      ])
    ).toBe(2);
    expect(calculateTotalServiceHours([])).toBe(0);
  });
});

describe('getValidServiceTime', () => {
  const valid = (start: string, end: string) =>
    getValidServiceTime({
      date: '2024-03-01',
      service_start_time: start,
      service_end_time: end,
    });

  it('兩者皆空或開始早於結束為有效', () => {
    expect(valid('', '')).toBe(true);
    expect(valid('09:00', '10:00')).toBe(true);
  });

  it('只填一邊、順序相反或格式錯誤為無效', () => {
    expect(valid('09:00', '')).toBe(false);
    expect(valid('', '10:00')).toBe(false);
    expect(valid('10:00', '09:00')).toBe(false);
    expect(valid('24:00', '25:00')).toBe(false);
  });
});
