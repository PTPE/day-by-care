'use server';

import { z } from 'zod';
import { cookies } from 'next/headers';

import createSupabaseServer from '@/utils/supabase/supabase-server';
import { uploadToIbonAndNotify } from '@/services/ibon';
import { assertNotDemoUser, enforceRateLimit } from '@/utils/action-guards';

async function getAuthedSupabase() {
  const supabase = createSupabaseServer(cookies());
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error('User not authenticated');
  }

  return { supabase, user };
}

// 前端會傳空字串表示「未填」，因此時間允許 ''
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}/)
  .max(32);
const timeSchema = z.string().regex(/^(\d{2}:\d{2}(:\d{2})?)?$/);

const updateScheduleSchema = z.object({
  clientId: z.string().min(1),
  serviceTimePerDay: z
    .array(
      z.object({
        date: dateSchema,
        serviceTime: z.object({
          startTime: timeSchema,
          endTime: timeSchema,
        }),
      })
    )
    .max(400),
});

type UpdateScheduleParams = z.infer<typeof updateScheduleSchema>;

export async function updateServiceTimeByDay(params: UpdateScheduleParams) {
  const { clientId, serviceTimePerDay } = updateScheduleSchema.parse(params);
  const { supabase, user } = await getAuthedSupabase();
  enforceRateLimit('write', user.id);

  // 確認此個案屬於登入者，避免以他人的 clientId 改寫班表
  const { data: owned, error: ownError } = await supabase
    .from('client')
    .select('client_id')
    .eq('client_id', clientId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (ownError) {
    throw new Error(ownError.message);
  }
  if (!owned) {
    throw new Error('Client not found');
  }

  const { data, error } = await supabase.rpc('replace_day_schedules', {
    p_client_id: clientId,
    p_new_schedules: serviceTimePerDay.map((day) => ({
      date: day.date,
      service_start_time: day.serviceTime.startTime,
      service_end_time: day.serviceTime.endTime,
    })),
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

// base64 約為原檔 4/3；總長上限需小於 next.config 的 serverActions.bodySizeLimit
const MAX_TOTAL_BASE64_LENGTH = 9 * 1024 * 1024;

const uploadSchema = z.object({
  bufferArr: z
    .array(
      z
        .string()
        .min(1)
        .regex(/^[A-Za-z0-9+/]+={0,2}$/)
    )
    .min(1)
    .max(50)
    .refine(
      (arr) =>
        arr.reduce((sum, b) => sum + b.length, 0) <= MAX_TOTAL_BASE64_LENGTH,
      { message: 'File too large' }
    ),
  fileName: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[\w-]+\.pdf$/),
});

export async function uploadFileToIbonAndSendNotifyEmail(
  params: z.infer<typeof uploadSchema>
) {
  const input = uploadSchema.parse(params);
  const { user } = await getAuthedSupabase();

  // 測試帳號是公開的：不讓它把本服務當成 ibon 上傳跳板，取件通知也沒有真正的收件人
  assertNotDemoUser(user);
  enforceRateLimit('ibon', user.id);

  // 取件通知寄給登入者本人
  if (!user.email) {
    throw new Error('此帳號沒有 email，無法寄送 ibon 取件通知');
  }

  return uploadToIbonAndNotify({ ...input, email: user.email });
}
