'use client';

import { useCallback, useMemo, useState } from 'react';

import Calendar from 'react-calendar';
import { format } from 'date-fns';

import { useScheduleUrlParams } from '@/features/schedule/hooks/useScheduleUrlParams';
import { getMonthRange } from '@/utils/get-month-range';
import { useGetSchedules } from '@/hooks/query';

import './calendar.css';
import DayTile from './_day-tile';
import CheckInOutDialog, { TimeRange } from './_check-in-out-dialog';

const EMPTY_SLOTS: TimeRange[] = [];

// 1 號要放在哪一欄（週日開始）；其餘日期由 grid 自動往後排。寫成完整字串 Tailwind 才掃得到
const FIRST_DAY_COLUMN = [
  'col-start-1',
  'col-start-2',
  'col-start-3',
  'col-start-4',
  'col-start-5',
  'col-start-6',
  'col-start-7',
];

export default function MonthSchedule() {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const { year, month, clientId } = useScheduleUrlParams();

  const yearNumber = Number(year);
  const monthNumber = Number(month);
  const hasValidMonth =
    Number.isInteger(yearNumber) &&
    yearNumber > 0 &&
    Number.isInteger(monthNumber) &&
    monthNumber >= 1 &&
    monthNumber <= 12;

  const { startDate, endDate } = hasValidMonth
    ? getMonthRange(yearNumber, monthNumber)
    : { startDate: '', endDate: '' };

  // 整個月只查一次，再依日期分組給各個 DayTile
  const { data: schedules } = useGetSchedules({
    clientIds: [clientId || ''],
    startDate,
    endDate,
  });

  const serviceTimeByDate = useMemo(() => {
    const map = new Map<string, TimeRange[]>();
    const serviceTime =
      schedules?.find((s) => s.clientId === clientId)?.serviceTime ?? [];

    serviceTime.forEach((s) => {
      const slots = map.get(s.date) ?? [];
      slots.push({ start: s.start || '', end: s.end || '' });
      map.set(s.date, slots);
    });

    return map;
  }, [schedules, clientId]);

  const handleSelectDate = useCallback((date: Date) => {
    setSelectedDate(date);
  }, []);

  if (!hasValidMonth) return null;

  const selectedDateKey = selectedDate
    ? format(selectedDate, 'yyyy-MM-dd')
    : '';

  return (
    <>
      <div className="text-lg font-bold mb-5 text-primary">月班表</div>

      <Calendar
        value={selectedDate}
        locale="zh-TW"
        calendarType="hebrew"
        // 月份由上方的年月選單（URL 參數）控制；隱藏無作用的導覽箭頭並停用切換到年檢視
        prevLabel={null}
        nextLabel={null}
        next2Label={null}
        prev2Label={null}
        minDetail="month"
        maxDetail="month"
        // 鄰月日期只查得到當月資料，顯示出來會看起來是空的，點開存檔還可能覆蓋該日班表
        showNeighboringMonth={false}
        activeStartDate={new Date(yearNumber, monthNumber - 1, 1)}
        formatShortWeekday={(_, date) =>
          date.toLocaleDateString('zh-TW', { weekday: 'narrow' })
        }
        tileClassName={({ date, view }) =>
          view === 'month' && date.getDate() === 1
            ? FIRST_DAY_COLUMN[date.getDay()]
            : null
        }
        formatDay={(_, date) =>
          date.toLocaleDateString('en-US', { day: 'numeric' })
        }
        // eslint-disable-next-line react/no-unstable-nested-components
        tileContent={({ date, view }) =>
          view === 'month' ? (
            <DayTile
              date={date}
              serviceTime={
                serviceTimeByDate.get(format(date, 'yyyy-MM-dd')) ?? EMPTY_SLOTS
              }
              onSelect={handleSelectDate}
            />
          ) : null
        }
      />

      {selectedDate && clientId && (
        <CheckInOutDialog
          key={selectedDateKey}
          clientId={clientId}
          date={selectedDate}
          serviceTime={serviceTimeByDate.get(selectedDateKey) ?? EMPTY_SLOTS}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </>
  );
}
