/* eslint-disable arrow-body-style */

'use client';

import { useEffect, useState } from 'react';

import { z } from 'zod';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { DayOfWeek as DayOfWeekType } from '@/features/schedule/types';
import { weekScheduleSchema } from '@/features/schedule/schema/week-schedule-schema';
import { weekScheduleToMonthSchedule } from '@/features/schedule/utils';
import Button from '@/ui/button';
import LoadingSpinner from '@/ui/loading-spinner';
import { useScheduleUrlParams } from '@/features/schedule/hooks/useScheduleUrlParams';
import { useUpdateServiceTimeByDay } from '@/hooks/query';

import DayOfWeek from './_day-of-week';

const defaultValues = {
  [DayOfWeekType.MONDAY]: [],
  [DayOfWeekType.TUESDAY]: [],
  [DayOfWeekType.WEDNESDAY]: [],
  [DayOfWeekType.THURSDAY]: [],
  [DayOfWeekType.FRIDAY]: [],
  [DayOfWeekType.SATURDAY]: [],
  [DayOfWeekType.SUNDAY]: [],
};

const EMPTY_TEMPLATE_MESSAGE = '請至少填寫一個時段';

export default function WeekSchedule() {
  const [formMessage, setFormMessage] = useState('');

  const methods = useForm({
    defaultValues,
    resolver: zodResolver(weekScheduleSchema),
  });

  const { year, month, clientId } = useScheduleUrlParams();

  const {
    mutate: updateSchedule,
    isPending: isUpdating,
    error: updateError,
  } = useUpdateServiceTimeByDay({
    onSuccessCb: () => {
      methods.reset(defaultValues);
      setFormMessage('已套用至月班表');
    },
  });

  // 使用者開始修改時段後，清掉「請至少填寫一個時段」的提示
  useEffect(() => {
    const subscription = methods.watch(() => {
      setFormMessage((message) =>
        message === EMPTY_TEMPLATE_MESSAGE ? '' : message
      );
    });
    return () => subscription.unsubscribe();
  }, [methods]);

  if (!year || !month || !clientId) return null;

  const onSubmit = (data: z.infer<typeof weekScheduleSchema>) => {
    const monthSchedule = weekScheduleToMonthSchedule({
      year: Number(year),
      month: Number(month),
      weekSchedule: data,
    });

    // 空白時段已在 weekScheduleToMonthSchedule 略過；全部空白就不送出，避免清空整月
    if (!monthSchedule.length) {
      setFormMessage(EMPTY_TEMPLATE_MESSAGE);
      return;
    }

    setFormMessage('');
    updateSchedule({
      clientId,
      serviceTimePerDay: monthSchedule,
    });
  };

  return (
    <FormProvider {...methods}>
      {isUpdating && <LoadingSpinner />}
      <form
        className="flex flex-col gap-5"
        onSubmit={methods.handleSubmit(onSubmit)}
      >
        <div className="flex flex-col gap-2">
          <div className="text-lg font-bold text-primary">每週排班模板</div>
          <div className="text-sm text-muted-foreground">
            設定每週固定時段，可一鍵套用到整個月。每日可設定多個時段，方便彈性安排。
          </div>
        </div>
        {/* <div className="px-4 py-3 bg-tertiary text-tertiary-foreground rounded-t-md border border-line border-b-0 font-bold"></div> */}
        <div className="flex gap-3 rounded-b-md overflow-auto">
          {[
            DayOfWeekType.MONDAY,
            DayOfWeekType.TUESDAY,
            DayOfWeekType.WEDNESDAY,
            DayOfWeekType.THURSDAY,
            DayOfWeekType.FRIDAY,
            DayOfWeekType.SATURDAY,
            DayOfWeekType.SUNDAY,
          ].map((day) => (
            <DayOfWeek key={day} day={day} />
          ))}
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <Button
            variant="outline"
            className="w-fit border-line"
            disabled={isUpdating}
            onClick={() => {
              methods.reset(defaultValues);
              setFormMessage('');
            }}
          >
            <div className="icon-[solar--trash-bin-minimalistic-outline]" />
            清除所有時段
          </Button>
          <Button
            className="w-[200px] self-center"
            variant="accent"
            type="submit"
            disabled={isUpdating}
          >
            <div className="icon-[uil--schedule]" />
            一鍵套用至月班表
          </Button>
        </div>

        {updateError && (
          <p className="text-red-500 text-sm">套用失敗，請稍後再試。</p>
        )}
        {!updateError && formMessage && (
          <p className="text-sm text-muted-foreground">{formMessage}</p>
        )}
      </form>
    </FormProvider>
  );
}
