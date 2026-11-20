import { memo } from 'react';

import type { TimeRange } from './_check-in-out-dialog';

type Props = {
  date: Date;
  serviceTime: TimeRange[];
  onSelect: (date: Date) => void;
};

/**
 * 月曆上單日的顯示。資料由 MonthSchedule 一次查好後傳入，本身不查資料也不持有 dialog。
 */
function DayTile({ date, serviceTime, onSelect }: Props) {
  return (
    <>
      <div
        className="absolute w-full h-full top-0 left-0"
        onClick={() => onSelect(date)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            onSelect(date);
          }
        }}
        role="button"
        tabIndex={0}
      />
      <div className="space-y-1 sm:space-y-2 w-full">
        {serviceTime.map(
          (time, index) =>
            time.start &&
            time.end && (
              <div
                className="flex flex-col items-center sm:flex-row sm:flex-wrap bg-accent/30 text-[11px] leading-tight sm:text-xs p-0.5 sm:p-1 rounded-sm break-normal"
                // 同一天可能有相同時段，加上 index 避免 key 重複
                // eslint-disable-next-line react/no-array-index-key
                key={`${time.start}-${time.end}-${index}`}
              >
                <span>{time.start}</span>
                <span className="hidden sm:inline">-</span>
                <span>{time.end}</span>
              </div>
            )
        )}
      </div>
    </>
  );
}

export default memo(DayTile);
