/* eslint-disable arrow-body-style */

'use client';

import { useEffect, useState } from 'react';

import { z } from 'zod';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { DayOfWeek as DayOfWeekType } from '@/features/schedule/types';
import { weekScheduleSchema } from '@/features/schedule/schema/week-schedule-schema';
import {
  ServiceTimePerDay,
  weekScheduleToMonthSchedule,
} from '@/features/schedule/utils';
import Button from '@/ui/button';
import LoadingSpinner from '@/ui/loading-spinner';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/ui/collapsible';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/ui/dialog';
import { showToast } from '@/ui/toast';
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
  // 模板一個月大概只用一次，預設收合，把畫面留給月曆
  const [isOpen, setIsOpen] = useState(false);
  // 通過驗證、等待使用者確認的整月時段
  const [pendingSchedule, setPendingSchedule] = useState<
    ServiceTimePerDay[] | null
  >(null);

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
      setFormMessage('');
      setPendingSchedule(null);
      setIsOpen(false);
      showToast('已套用至月班表');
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
    // 套用會取代這些日期原有的時段，先讓使用者確認
    setPendingSchedule(monthSchedule);
  };

  const pendingDayCount = new Set(pendingSchedule?.map((item) => item.date))
    .size;

  const handleConfirmApply = () => {
    if (!pendingSchedule) return;

    updateSchedule(
      { clientId, serviceTimePerDay: pendingSchedule },
      { onError: () => setPendingSchedule(null) }
    );
  };

  return (
    <FormProvider {...methods}>
      {isUpdating && <LoadingSpinner />}
      <form
        className="flex flex-col gap-5"
        onSubmit={methods.handleSubmit(onSubmit)}
      >
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger className="flex w-full items-center gap-3 rounded-lg bg-card p-4 text-left">
            <span className="icon-[uil--schedule] shrink-0 text-2xl text-primary" />
            <div className="min-w-0 flex-1">
              <div className="text-lg font-bold text-primary">每週排班模板</div>
              <div className="text-sm text-muted-foreground">
                設定每週固定時段，一鍵套用到整個月
              </div>
            </div>
            <span
              className={`icon-[material-symbols--expand-more-rounded] shrink-0 text-2xl text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
          </CollapsibleTrigger>

          <CollapsibleContent>
            <div className="flex flex-col gap-5 pt-4">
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
            </div>
          </CollapsibleContent>
        </Collapsible>
      </form>

      <Dialog
        open={!!pendingSchedule}
        onOpenChange={(open) => {
          if (!open && !isUpdating) setPendingSchedule(null);
        }}
      >
        <DialogContent className="bg-primary w-[95%] rounded-md">
          <DialogHeader>
            <DialogTitle>套用每週模板？</DialogTitle>
            <DialogDescription className="text-base">
              將套用到 {year}年{month}月 共 {pendingDayCount}{' '}
              天。這些日期原有的時段會被取代，其他日期不受影響。
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 border-line"
              disabled={isUpdating}
              onClick={() => setPendingSchedule(null)}
            >
              取消
            </Button>
            <Button
              variant="accent"
              className="flex-1"
              disabled={isUpdating}
              onClick={handleConfirmApply}
            >
              {isUpdating ? '套用中…' : '確認套用'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </FormProvider>
  );
}
