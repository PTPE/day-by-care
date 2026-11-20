import { Fragment } from 'react';

import { Client, Schedule } from '@/types/client';
import { getMonthRange } from '@/utils/get-month-range';
import fillMissingServiceDates from '@/utils/fill-missing-service-dates';

import SchedulePdf from './_schedule-pdf';

export type ClientWithSchedule = {
  client: Client;
  schedule: Schedule;
};

type Props = {
  year: number;
  month: number;
  /** 已依 clientId 配對好的個案與班表 */
  items: ClientWithSchedule[];
};

/** 取 yyyy-MM-dd 字串的「日」，不經過 Date 以免受時區影響 */
function getDayOfMonth(date: string) {
  return Number(date.slice(8, 10));
}

export default function DownloadPdf({ year, month, items }: Props) {
  if (!items.length) return null;

  const { startDate, endDate } = getMonthRange(year, month);

  return (
    <div>
      {items.map(({ client, schedule }) => {
        const filledServiceTime = fillMissingServiceDates(
          startDate,
          endDate,
          schedule.serviceTime
        );
        const firstHalfMonthSchedule = filledServiceTime.filter(
          (item) => getDayOfMonth(item.date) <= 15
        );
        const secondHalfMonthSchedule = filledServiceTime.filter(
          (item) => getDayOfMonth(item.date) >= 16
        );

        return (
          <Fragment key={client.clientId}>
            <SchedulePdf
              half="first"
              year={year}
              month={month}
              client={client}
              serviceTime={firstHalfMonthSchedule}
            />
            <SchedulePdf
              half="second"
              year={year}
              month={month}
              client={client}
              serviceTime={secondHalfMonthSchedule}
            />
          </Fragment>
        );
      })}
    </div>
  );
}
