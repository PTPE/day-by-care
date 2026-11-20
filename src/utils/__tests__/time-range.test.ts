import { describe, expect, it } from 'vitest';

import {
  getTimeRangeError,
  isBlankTimeRange,
  timeToMinutes,
} from '@/utils/time-range';

describe('timeToMinutes', () => {
  it('換算 HH:mm 與資料庫的 HH:mm:ss', () => {
    expect(timeToMinutes('09:05')).toBe(545);
    expect(timeToMinutes('9:05')).toBe(545);
    expect(timeToMinutes('09:05:30')).toBe(545);
    expect(timeToMinutes(' 23:59 ')).toBe(1439);
    expect(timeToMinutes('00:00')).toBe(0);
  });

  it('空值或格式錯誤回傳 null', () => {
    expect(timeToMinutes('')).toBeNull();
    expect(timeToMinutes(null)).toBeNull();
    expect(timeToMinutes(undefined)).toBeNull();
    expect(timeToMinutes('24:00')).toBeNull();
    expect(timeToMinutes('12:60')).toBeNull();
    expect(timeToMinutes('abc')).toBeNull();
  });
});

describe('isBlankTimeRange', () => {
  it('只有兩者皆空才算空白', () => {
    expect(isBlankTimeRange('', '')).toBe(true);
    expect(isBlankTimeRange('09:00', '')).toBe(false);
    expect(isBlankTimeRange('', '10:00')).toBe(false);
  });
});

describe('getTimeRangeError', () => {
  it('合法時段回傳 null', () => {
    expect(getTimeRangeError('', '')).toBeNull();
    expect(getTimeRangeError('09:00', '12:00')).toBeNull();
    expect(getTimeRangeError('09:00:00', '09:01:00')).toBeNull();
  });

  it('只填一邊', () => {
    expect(getTimeRangeError('09:00', '')).toBe('請同時填寫開始與結束時間');
    expect(getTimeRangeError('', '09:00')).toBe('請同時填寫開始與結束時間');
  });

  it('格式錯誤', () => {
    expect(getTimeRangeError('25:00', '26:00')).toBe('時間格式不正確');
  });

  it('結束不晚於開始（含跨夜）', () => {
    expect(getTimeRangeError('12:00', '12:00')).toMatch(
      '結束時間需晚於開始時間'
    );
    expect(getTimeRangeError('22:00', '02:00')).toMatch('不支援跨夜');
  });
});
