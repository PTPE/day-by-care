import { z } from 'zod';

import { DayOfWeek as DayOfWeekType } from '@/features/schedule/types';
import { getTimeRangeError } from '@/utils/time-range';

/**
 * 單一時段：兩者皆空，或兩者皆有且開始早於結束（不支援跨夜）。
 * 錯誤掛在 `end` 欄位上，讓畫面在時段下方顯示。
 */
export const serviceTimeSlotSchema = z
  .object({
    start: z.string(),
    end: z.string(),
  })
  .superRefine(({ start, end }, ctx) => {
    const message = getTimeRangeError(start, end);
    if (message) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message, path: ['end'] });
    }
  });

export const dayScheduleSchema = z.object({
  serviceTime: z.array(serviceTimeSlotSchema),
});

export type DayScheduleFormValues = z.infer<typeof dayScheduleSchema>;

export const weekScheduleSchema = z.object({
  [DayOfWeekType.MONDAY]: z.array(serviceTimeSlotSchema),
  [DayOfWeekType.TUESDAY]: z.array(serviceTimeSlotSchema),
  [DayOfWeekType.WEDNESDAY]: z.array(serviceTimeSlotSchema),
  [DayOfWeekType.THURSDAY]: z.array(serviceTimeSlotSchema),
  [DayOfWeekType.FRIDAY]: z.array(serviceTimeSlotSchema),
  [DayOfWeekType.SATURDAY]: z.array(serviceTimeSlotSchema),
  [DayOfWeekType.SUNDAY]: z.array(serviceTimeSlotSchema),
});
