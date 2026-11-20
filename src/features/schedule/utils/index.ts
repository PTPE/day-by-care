import { format } from 'date-fns';

import { isBlankTimeRange } from '@/utils/time-range';

import { DayOfWeek, DateString, WeekSchedule } from '../types';

const JS_DAY_TO_DAY_OF_WEEK = [
  DayOfWeek.SUNDAY,
  DayOfWeek.MONDAY,
  DayOfWeek.TUESDAY,
  DayOfWeek.WEDNESDAY,
  DayOfWeek.THURSDAY,
  DayOfWeek.FRIDAY,
  DayOfWeek.SATURDAY,
];

function getDatesInMonthByDayOfWeek(year: number, month: number) {
  const result: Record<DayOfWeek, DateString[]> = {
    [DayOfWeek.SUNDAY]: [],
    [DayOfWeek.MONDAY]: [],
    [DayOfWeek.TUESDAY]: [],
    [DayOfWeek.WEDNESDAY]: [],
    [DayOfWeek.THURSDAY]: [],
    [DayOfWeek.FRIDAY]: [],
    [DayOfWeek.SATURDAY]: [],
  };

  const date = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0);

  while (date <= end) {
    const dayOfWeek = JS_DAY_TO_DAY_OF_WEEK[date.getDay()];

    result[dayOfWeek].push(format(date, 'yyyy-MM-dd') as DateString);
    date.setDate(date.getDate() + 1);
  }

  return result;
}

export type ServiceTimePerDay = {
  date: string;
  serviceTime: {
    startTime: string;
    endTime: string;
  };
};

/**
 * 把週模板展開成整個月的時段。空白時段會被略過，
 * 所以某個星期幾只留空白時段時，不會把該星期幾的既有班表清空。
 */
export function weekScheduleToMonthSchedule({
  year,
  month,
  weekSchedule,
}: {
  weekSchedule: WeekSchedule;
  year: number;
  month: number;
}) {
  const result: ServiceTimePerDay[] = [];

  const datesByDayOfWeek = getDatesInMonthByDayOfWeek(year, month);

  Object.entries(weekSchedule).forEach(([dayOfWeek, serviceTimes]) => {
    const dates = datesByDayOfWeek[dayOfWeek as DayOfWeek];
    const filledServiceTimes = serviceTimes.filter(
      (serviceTime) => !isBlankTimeRange(serviceTime.start, serviceTime.end)
    );

    dates.forEach((date) => {
      filledServiceTimes.forEach((serviceTime) => {
        result.push({
          date,
          serviceTime: {
            startTime: serviceTime.start,
            endTime: serviceTime.end,
          },
        });
      });
    });
  });

  return result;
}

/**
 * 單日存檔用：略過空白時段；若全部空白，送出一筆空時段代表清空該日（沿用既有行為）。
 */
export function toServiceTimePerDay(
  date: string,
  slots: { start: string; end: string }[]
): ServiceTimePerDay[] {
  const filled = slots.filter(
    (slot) => !isBlankTimeRange(slot.start, slot.end)
  );

  if (!filled.length) {
    return [{ date, serviceTime: { startTime: '', endTime: '' } }];
  }

  return filled.map((slot) => ({
    date,
    serviceTime: { startTime: slot.start, endTime: slot.end },
  }));
}
