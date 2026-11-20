import fillMissingServiceDates from '@/utils/fill-missing-service-dates';
import { getMonthRange } from '@/utils/get-month-range';
import getTotalServiceHours from '@/utils/calculate-total-service-time-in-hours';
import { ServiceTime } from '@/types/client';
import useReportUrlParams from '@/features/report/hooks/useReportUrlParams';

type Props = {
  serviceTime: ServiceTime[];
};

export default function ServiceTimePerClient({ serviceTime }: Props) {
  const { year, month } = useReportUrlParams();

  const { startDate, endDate } = getMonthRange(year, month);

  const thisMonthServiceTime = fillMissingServiceDates(
    startDate,
    endDate,
    serviceTime
  );

  const totalTenthHours = getTotalServiceHours(serviceTime);

  return (
    <>
      <div className="flex gap-5 flex-1">
        {thisMonthServiceTime.map((day) => {
          const thisDayServiceHours = getTotalServiceHours(
            day.serviceTime.map((time) => ({
              date: day.date || '',
              start: time.start || '',
              end: time.end || '',
            }))
          );
          const hasMissingCheckout = day.serviceTime.some(
            (time) => time.start && !time.end
          );

          return (
            <div
              key={day.date}
              className="flex items-center justify-center w-[20px] min-w-[20px] text-sm"
            >
              {hasMissingCheckout && (
                <div
                  className="text-destructive text-[10px] leading-tight text-center"
                  title="未簽退"
                >
                  未簽退
                </div>
              )}
              {!hasMissingCheckout && thisDayServiceHours === 0 && (
                <div className="text-destructive">x</div>
              )}
              {!hasMissingCheckout &&
                thisDayServiceHours !== 0 &&
                thisDayServiceHours}
            </div>
          );
        })}
      </div>
      <div className="min-w-[50px]">{totalTenthHours}</div>
    </>
  );
}
