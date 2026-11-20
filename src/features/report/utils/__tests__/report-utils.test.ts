import { describe, expect, it } from 'vitest';

import { getServiceLogByDay } from '@/features/report/utils';

describe('getServiceLogByDay', () => {
  it('依日期分組、排序並加總時數', () => {
    const logs = getServiceLogByDay({
      clientId: 'c1',
      clientName: '王小明',
      serviceTime: [
        { date: '2024-03-05', start: '13:00', end: '14:20' },
        { date: '2024-03-02', start: '09:00', end: '12:00' },
        { date: '2024-03-05', start: '09:00', end: '10:20' },
        { date: '', start: '09:00', end: '10:00' },
        { date: '2024-03-07', start: null, end: null },
      ],
    });

    expect(logs).toEqual([
      {
        clientId: 'c1',
        clientName: '王小明',
        date: '2024-03-02',
        serviceTotalHours: 3,
        serviceTime: [{ startTime: '09:00', endTime: '12:00' }],
      },
      {
        clientId: 'c1',
        clientName: '王小明',
        date: '2024-03-05',
        serviceTotalHours: 2.6,
        serviceTime: [
          { startTime: '13:00', endTime: '14:20' },
          { startTime: '09:00', endTime: '10:20' },
        ],
      },
      {
        clientId: 'c1',
        clientName: '王小明',
        date: '2024-03-07',
        serviceTotalHours: 0,
        serviceTime: [{ startTime: '', endTime: '' }],
      },
    ]);
  });

  it('沒有時段時回傳空陣列', () => {
    expect(
      getServiceLogByDay({
        clientId: 'c1',
        clientName: '王小明',
        serviceTime: [],
      })
    ).toEqual([]);
  });
});
