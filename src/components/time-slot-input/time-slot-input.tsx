'use client';

import { useId } from 'react';

import { UseFormRegister } from 'react-hook-form';

import Input from '@/ui/input';
import Label from '@/ui/label';
import { DayScheduleFormValues } from '@/features/schedule/schema/week-schedule-schema';

type Props = {
  index: number;
  onRemove: () => void;
  register: UseFormRegister<DayScheduleFormValues>;
  error?: string;
  startLabel?: string;
  endLabel?: string;
  disabled?: boolean;
};

/**
 * 單一時段（開始／結束）輸入，月班表的單日編輯與首頁簽到簽退共用。
 */
export default function TimeSlotInput({
  index,
  register,
  onRemove,
  error,
  startLabel = '開始',
  endLabel = '結束',
  disabled = false,
}: Props) {
  const id = useId();
  const startId = `${id}-start`;
  const endId = `${id}-end`;

  return (
    <div className="border border-line p-4 rounded-md space-y-3">
      <div className="flex items-center gap-2">
        <div className="icon-[material-symbols--nest-clock-farsight-analog-outline]" />
        時段 {index + 1}
        <button
          type="button"
          aria-label="刪除時段"
          className="ml-auto -my-2 -mr-2 h-10 w-10 flex items-center justify-center rounded-md cursor-pointer hover:bg-destructive/10 disabled:opacity-50 disabled:pointer-events-none"
          onClick={onRemove}
          disabled={disabled}
        >
          <span className="icon-[material-symbols--delete-outline] text-destructive text-xl" />
        </button>
      </div>

      <div className="flex items-end gap-2">
        <div className="flex-1 space-y-1">
          <Label htmlFor={startId} className="text-sm md:text-base">
            {startLabel}
          </Label>
          <Input
            id={startId}
            type="time"
            className="inline w-full text-base h-auto p-2 cursor-pointer"
            disabled={disabled}
            aria-invalid={!!error}
            {...register(`serviceTime.${index}.start`)}
          />
        </div>
        <div className="flex-1 space-y-1">
          <Label htmlFor={endId} className="text-sm md:text-base">
            {endLabel}
          </Label>
          <Input
            id={endId}
            type="time"
            className="inline w-full text-base h-auto p-2 cursor-pointer"
            disabled={disabled}
            aria-invalid={!!error}
            {...register(`serviceTime.${index}.end`)}
          />
        </div>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}
    </div>
  );
}
