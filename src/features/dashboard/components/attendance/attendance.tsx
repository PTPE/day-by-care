'use client';

import { useEffect, useMemo, useState } from 'react';

import { format, parseISO } from 'date-fns';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Button from '@/ui/button';
import DatePicker from '@/ui/date-picker';
import Label from '@/ui/label';
import TimeSlotInput from '@/components/time-slot-input';
import {
  dayScheduleSchema,
  DayScheduleFormValues,
} from '@/features/schedule/schema/week-schedule-schema';
import { toServiceTimePerDay } from '@/features/schedule/utils';
import { useGetSchedules, useUpdateServiceTimeByDay } from '@/hooks/query';

type Props = {
  selectedClientId: string;
  /** 伺服器以台北時間算出的今天（yyyy-MM-dd） */
  today: string;
};

const EMPTY_SLOT = { start: '', end: '' };

type SubmitStatus = 'idle' | 'success' | 'error';

export default function Attendance({ selectedClientId, today }: Props) {
  const [selectedDate, setSelectedDate] = useState<Date>(() => parseISO(today));
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>('idle');

  const dateKey = format(selectedDate, 'yyyy-MM-dd');

  const { data: schedules, isLoading } = useGetSchedules({
    startDate: dateKey,
    endDate: dateKey,
    clientIds: [selectedClientId],
  });

  const serviceTime = schedules?.find(
    (s) => s.clientId === selectedClientId
  )?.serviceTime;

  const { mutate: updateServiceTime, isPending: isUpdating } =
    useUpdateServiceTimeByDay();

  const defaultValues = useMemo<DayScheduleFormValues>(
    () => ({
      serviceTime: serviceTime?.length
        ? serviceTime.map((time) => ({
            start: time.start || '',
            end: time.end || '',
          }))
        : [EMPTY_SLOT],
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(serviceTime)]
  );

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<DayScheduleFormValues>({
    defaultValues,
    resolver: zodResolver(dayScheduleSchema),
  });

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'serviceTime',
  });

  // 換日期或資料回來時，以 reset 整個重設欄位陣列（含 field id 與錯誤狀態）
  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  useEffect(() => {
    setSubmitStatus('idle');
  }, [dateKey, selectedClientId]);

  const handleRemoveServiceTime = (index: number) => {
    if (fields.length === 1) update(index, EMPTY_SLOT);
    else remove(index);
  };

  // 資料還沒回來時表單只有一個空時段，此時送出會清空當天，所以載入中也要停用
  const isDisabled = isLoading || isUpdating || !selectedClientId;

  const onSubmit = (data: DayScheduleFormValues) => {
    if (isDisabled) return;

    setSubmitStatus('idle');
    updateServiceTime(
      {
        clientId: selectedClientId,
        serviceTimePerDay: toServiceTimePerDay(dateKey, data.serviceTime),
      },
      {
        onSuccess: () => setSubmitStatus('success'),
        onError: () => setSubmitStatus('error'),
      }
    );
  };

  return (
    <form
      className="flex flex-col gap-5 bg-card p-4 rounded-lg lg:p-8"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="flex items-center gap-2">
        <div className="w-1 h-5 bg-accent rounded-full " />
        <div className="text-xl font-extrabold tracking-widest">簽到簽退</div>
      </div>

      <div className="flex flex-col gap-2">
        <Label className="text-sm md:text-base">日期</Label>
        <DatePicker
          value={selectedDate}
          onChange={(date) => setSelectedDate(date)}
        />
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">載入當日班表中…</p>
      )}

      {fields.map((field, index) => (
        <TimeSlotInput
          key={field.id}
          register={register}
          index={index}
          startLabel="簽到"
          endLabel="簽退"
          disabled={isDisabled}
          error={errors.serviceTime?.[index]?.end?.message}
          onRemove={() => handleRemoveServiceTime(index)}
        />
      ))}

      <Button
        type="button"
        variant="outline"
        className="border-accent text-sm"
        disabled={isDisabled}
        onClick={() => append(EMPTY_SLOT)}
      >
        <div className="flex items-center gap-1 text-accent-strong">
          <span className="icon-[material-symbols--add-2-rounded] text-lg" />
          新增時段
        </div>
      </Button>

      <Button type="submit" variant="default" disabled={isDisabled}>
        <div className="flex items-center gap-1 text-primary-foreground">
          <span className="icon-[material-symbols--check-rounded] text-xl" />
          {isUpdating ? '儲存中…' : '確認'}
        </div>
      </Button>

      {submitStatus === 'success' && (
        <p className="text-sm text-muted-foreground" role="status">
          已儲存
        </p>
      )}
      {submitStatus === 'error' && (
        <p className="text-red-500 text-sm" role="alert">
          儲存失敗，請稍後再試。
        </p>
      )}
    </form>
  );
}
