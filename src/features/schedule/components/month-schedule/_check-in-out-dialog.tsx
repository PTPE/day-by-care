'use client';

import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/ui/dialog';
import Button from '@/ui/button';
import LoadingSpinner from '@/ui/loading-spinner';
import TimeSlotInput from '@/components/time-slot-input';
import {
  dayScheduleSchema,
  DayScheduleFormValues,
} from '@/features/schedule/schema/week-schedule-schema';
import { toServiceTimePerDay } from '@/features/schedule/utils';
import { useUpdateServiceTimeByDay } from '@/hooks/query';
import { showToast } from '@/ui/toast';

export type TimeRange = { start: string; end: string };

type Props = {
  clientId: string;
  /** 有傳入時顯示在標題下方，用於跨案主的畫面（例如首頁今日行程） */
  clientName?: string;
  date: Date;
  serviceTime: TimeRange[];
  onClose: () => void;
};

const EMPTY_SLOT: TimeRange = { start: '', end: '' };

/**
 * 單日班表編輯。由父層在開啟時以 key 重新掛載，
 * 所以 defaultValues 就是開啟當下的班表，不需要額外 reset 同步。
 */
export default function CheckInOutDialog({
  clientId,
  clientName,
  date,
  serviceTime,
  onClose,
}: Props) {
  const {
    mutate: updateSchedule,
    isPending: isUpdating,
    error: updateError,
  } = useUpdateServiceTimeByDay({
    onSuccessCb: () => {
      showToast('已儲存');
      onClose();
    },
  });

  const {
    control,
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<DayScheduleFormValues>({
    defaultValues: {
      serviceTime: serviceTime.length ? serviceTime : [EMPTY_SLOT],
    },
    resolver: zodResolver(dayScheduleSchema),
  });

  const { fields, remove, update, append } = useFieldArray({
    control,
    name: 'serviceTime',
  });

  const onSubmit = handleSubmit((data) => {
    updateSchedule({
      clientId,
      serviceTimePerDay: toServiceTimePerDay(
        format(date, 'yyyy-MM-dd'),
        data.serviceTime
      ),
    });
  });

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen && !isUpdating) onClose();
      }}
    >
      <DialogContent className="bg-primary w-[95%] rounded-md">
        {isUpdating && <LoadingSpinner />}
        <DialogDescription className="sr-only">
          調整這一天的服務時段
        </DialogDescription>

        <DialogHeader>
          <DialogTitle className={clientName ? 'mb-2' : undefined}>
            {format(date, 'yyyy年MM月dd日')}排程
          </DialogTitle>
          {clientName && (
            <p className="mb-3 text-sm text-muted-foreground">{clientName}</p>
          )}
        </DialogHeader>

        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          {fields.map((field, index) => (
            <TimeSlotInput
              key={field.id}
              register={register}
              index={index}
              disabled={isUpdating}
              error={errors.serviceTime?.[index]?.end?.message}
              onRemove={() => {
                if (fields.length === 1) {
                  update(0, EMPTY_SLOT);
                } else {
                  remove(index);
                }
              }}
            />
          ))}

          <Button
            type="button"
            variant="outline"
            className="text-accent-strong w-full"
            disabled={isUpdating}
            onClick={() => append(EMPTY_SLOT)}
          >
            新增時段
          </Button>

          {updateError && (
            <p className="text-red-500 text-sm">儲存失敗，請稍後再試。</p>
          )}

          <div className="w-full h-[1px] bg-line" />

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Button
              variant="ghost"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              type="button"
              disabled={isUpdating}
              onClick={() => reset({ serviceTime: [EMPTY_SLOT] })}
            >
              清空時段
            </Button>

            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                className="flex-1 sm:flex-none border-line"
                type="button"
                disabled={isUpdating}
                onClick={onClose}
              >
                取消變更
              </Button>

              <Button
                variant="accent"
                type="submit"
                className="flex-1 sm:flex-none"
                disabled={isUpdating}
              >
                儲存變更
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
