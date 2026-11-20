'use client';

import getDaysFromSchedules from '@/features/dashboard/utils/getDaysFromSchedule';
import { useGetSchedules } from '@/hooks/query';

import DayItem from './day-item';

type Props = {
  selectedClientId: string;
  /** 以下三者由伺服器以台北時間算一次後傳入，避免伺服器與瀏覽器時區不同而算出不同的週 */
  startOfThisWeek: string;
  endOfThisWeek: string;
  today: string;
};

export default function WeekSchedule({
  selectedClientId,
  startOfThisWeek,
  endOfThisWeek,
  today,
}: Props) {
  const { data: schedules } = useGetSchedules({
    startDate: startOfThisWeek,
    endDate: endOfThisWeek,
    clientIds: [selectedClientId],
  });

  const days = getDaysFromSchedules(
    schedules || [],
    selectedClientId,
    startOfThisWeek,
    today
  );

  return (
    <div className="flex flex-col gap-5 bg-card p-4 rounded-lg lg:p-8">
      <div className="flex items-center gap-2">
        <div className="w-1 h-5 bg-accent rounded-full " />
        <div className="text-xl font-extrabold tracking-widest">本週班表</div>
      </div>
      <div className="flex justify-between">
        {days.map((day) => (
          <DayItem
            key={day.day}
            day={day.day}
            date={day.date}
            time={day.time}
            isToday={day.isToday}
          />
        ))}
      </div>
    </div>
  );
}
