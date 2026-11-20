/* eslint-disable react/no-array-index-key */

import { format, parseISO } from 'date-fns';
import { zhTW } from 'date-fns/locale';

import { Schedule } from '@/types/client';
import fillMissingServiceDates from '@/utils/fill-missing-service-dates';
import { getMonthRange } from '@/utils/get-month-range';
import getTotalServiceHours from '@/utils/calculate-total-service-time-in-hours';
import useReportUrlParams from '@/features/report/hooks/useReportUrlParams';
import './report.css';

type Props = {
  schedules: Schedule[];
};

/** PDF 版面固定 8 欄個案，選擇時由 ExportSection 限制 */
export const MAX_CLIENTS_PER_REPORT = 8;

export default function ReportPdf({ schedules }: Props) {
  const { year, month } = useReportUrlParams();

  const { startDate, endDate } = getMonthRange(year, month);

  const reportSchedules = schedules.slice(0, MAX_CLIENTS_PER_REPORT);

  const clients = reportSchedules.map((schedule) => ({
    clientName: schedule.clientName,
    serviceTime: fillMissingServiceDates(
      startDate,
      endDate,
      schedule.serviceTime
    ),
  }));

  const dates = clients[0]?.serviceTime?.map((item) => item.date) || [];

  const emptyColumnCount = MAX_CLIENTS_PER_REPORT - clients.length;

  const totalHoursPerClient = reportSchedules.map((schedule) => ({
    clientId: schedule.clientId,
    serviceTime: getTotalServiceHours(schedule.serviceTime),
  }));

  const totalHous = getTotalServiceHours(
    reportSchedules.flatMap((schecule) => schecule.serviceTime)
  );

  return (
    <table
      id={`report-${year}-${month}`}
      className="pdf-table report-pdf-table absolute -top-[9999px] -left-[9999px] mt-4 border-collapse border border-black bg-white table-fixed w-full text-center text-black"
    >
      <colgroup>
        <col className="w-[60px]" />
        <col className="w-[60px]" />
        <col span={MAX_CLIENTS_PER_REPORT} className="w-[100px]" />
      </colgroup>

      <thead>
        <tr>
          <th scope="col" colSpan={MAX_CLIENTS_PER_REPORT + 2}>
            <div className="flex gap-10 items-center">
              <span className="text-lg">臺北市私立安家居家長照機構</span>
              <span className="text-lg">
                {year}年{month}月時數薪資統計表單
              </span>
              <span className="text-lg">居服員：</span>
            </div>
          </th>
        </tr>
        <tr className="h-[35px]">
          <td
            colSpan={2}
            className="relative w-[100px] h-[40px] overflow-hidden pb-3"
          >
            <div
              className="absolute left-0 top-0 w-full h-full pointer-events-none"
              style={{
                transform: 'rotate(18deg)',
                transformOrigin: 'top left',
                borderTop: '1px solid black',
                width: '141.5%',
              }}
            />

            <span className="absolute bottom-1 left-1 text-sm">日期</span>

            <span className="absolute top-0 right-1 text-sm">案主</span>
          </td>
          {clients.map((client) => (
            <td key={client.clientName}>{client.clientName}</td>
          ))}
          {Array.from({ length: emptyColumnCount }).map((_, i) => (
            <td key={i} />
          ))}
        </tr>
      </thead>

      <tbody>
        {dates.map((date, i) => {
          const dateObj = parseISO(date);
          const day = format(dateObj, 'd');
          const weekday = format(dateObj, 'EEEEE', { locale: zhTW });

          return (
            <tr key={date}>
              <td>{day}</td>
              <td>{weekday}</td>
              {clients.map((client) => {
                const dayService = client.serviceTime[i];
                const serviceTimeLength =
                  getTotalServiceHours(
                    dayService.serviceTime.map((time) => ({
                      date: dayService.date,
                      start: time.start,
                      end: time.end,
                    }))
                  ) || '';
                return <td key={client.clientName}>{serviceTimeLength}</td>;
              })}
              {Array.from({ length: emptyColumnCount }).map((_, index) => (
                <td key={index} />
              ))}
            </tr>
          );
        })}

        <tr>
          <td colSpan={2}>單項統計</td>
          {totalHoursPerClient.map((client) => (
            <td key={client.clientId}>{client.serviceTime}</td>
          ))}
          {Array.from({ length: emptyColumnCount }).map((_, index) => (
            <td key={index} />
          ))}
        </tr>

        <tr>
          <td colSpan={2}>總時數</td>
          <td colSpan={MAX_CLIENTS_PER_REPORT}>{totalHous}</td>
        </tr>
      </tbody>
    </table>
  );
}
