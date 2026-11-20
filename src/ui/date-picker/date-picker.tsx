'use client';

import * as React from 'react';

import { CalendarIcon } from '@radix-ui/react-icons';
import { format, getMonth, getYear, setMonth, setYear } from 'date-fns';
import { zhTW } from 'date-fns/locale';

import Button from '@/ui/button';
import Calendar from '@/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/select';

type Props = {
  startYear?: number;
  endYear?: number;
  onChange?: (date: Date) => void;
  /**
   * 傳入時為受控元件（null 代表尚未選擇）；省略時沿用內部狀態，預設為今天。
   */
  value?: Date | null;
  placeholder?: string;
  className?: string;
};

const months = Array.from({ length: 12 }, (_, i) => `${i + 1}月`);

export function DatePicker({
  startYear = getYear(new Date()) - 100,
  endYear = getYear(new Date()) + 100,
  onChange,
  value,
  placeholder = '請選擇日期',
  className,
}: Props) {
  const isControlled = value !== undefined;
  const [innerDate, setInnerDate] = React.useState<Date>(new Date());
  const selectedDate = isControlled ? (value ?? undefined) : innerDate;

  // 月曆目前顯示的月份，與已選日期分開，切換月份/年份不會改到已選值
  const [viewDate, setViewDate] = React.useState<Date>(
    selectedDate ?? new Date()
  );
  const selectedTime = selectedDate?.getTime();

  React.useEffect(() => {
    if (selectedTime !== undefined) {
      setViewDate(new Date(selectedTime));
    }
  }, [selectedTime]);

  const handleMonthChange = (month: string) => {
    setViewDate(setMonth(viewDate, months.indexOf(month)));
  };

  const handleYearChange = (year: string) => {
    setViewDate(setYear(viewDate, parseInt(year, 10)));
  };

  const handleSelect = (selectedData: Date | undefined) => {
    if (selectedData) {
      if (!isControlled) setInnerDate(selectedData);
      onChange?.(selectedData);
    }
  };

  const years = Array.from(
    { length: endYear - startYear + 1 },
    (_, i) => startYear + i
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className={className}>
          <CalendarIcon />
          {selectedDate ? (
            format(selectedDate, 'PPP', { locale: zhTW })
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        // 上下空間都不夠時限制高度並可捲動，月份/年份選單才不會被裁到畫面外
        className="w-auto p-0 max-h-[var(--radix-popover-content-available-height)] overflow-y-auto"
        align="start"
        collisionPadding={8}
      >
        <div className="flex justify-between p-2">
          <Select
            onValueChange={handleMonthChange}
            value={months[getMonth(viewDate)]}
          >
            <SelectTrigger className="w-[110px]">
              <SelectValue placeholder="月份" />
            </SelectTrigger>
            <SelectContent>
              {months.map((month) => (
                <SelectItem key={month} value={month}>
                  {month}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            onValueChange={handleYearChange}
            value={getYear(viewDate).toString()}
          >
            <SelectTrigger className="w-[110px]">
              <SelectValue placeholder="年份" />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}年
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Calendar
          mode="single"
          locale={zhTW}
          // 與 App 其他月曆一致，從週日開始
          weekStartsOn={0}
          formatters={{
            formatCaption: (date) => format(date, 'yyyy年M月'),
          }}
          selected={selectedDate}
          onSelect={handleSelect}
          month={viewDate}
          onMonthChange={setViewDate}
        />
      </PopoverContent>
    </Popover>
  );
}
