'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies, headers } from 'next/headers';

import signUpSchema from '@/features/auth/modules/sign-up';
import signInSchema from '@/features/auth/modules/sign-in';
import createSupabaseServer from '@/utils/supabase/supabase-server';
import {
  assertNotDemoUser,
  checkRateLimit,
  enforceRateLimit,
  getClientIp,
  RATE_LIMIT_MESSAGE,
} from '@/utils/action-guards';

export type AuthActionResult = { error: string | null };

/**
 * 站台的絕對網址，用來組 OAuth / Email 驗證的導回網址。
 * 優先用 NEXT_PUBLIC_SITE_URL；未設定時才退回 request header（Supabase 仍會以
 * Dashboard 的 Redirect URLs 白名單把關）。
 */
function getSiteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, '');

  const headersList = headers();
  const host = headersList.get('x-forwarded-host') ?? headersList.get('host');
  const protocol = headersList.get('x-forwarded-proto') ?? 'http';
  return `${protocol}://${host}`;
}

export async function signUp(
  data: z.infer<typeof signUpSchema>
): Promise<AuthActionResult> {
  const parsed = signUpSchema.safeParse(data);

  if (!parsed.success) {
    return { error: '輸入資料格式不正確' };
  }

  if (!checkRateLimit('signUp', getClientIp())) {
    return { error: RATE_LIMIT_MESSAGE };
  }

  const supabaseClient = createSupabaseServer(cookies());
  const { email, password, firstName, lastName } = parsed.data;

  const { error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${getSiteUrl()}/api/auth/callback`,
      data: { firstName, lastName },
    },
  });

  if (error) {
    return { error: '註冊失敗，請確認資料或稍後再試' };
  }

  revalidatePath('/', 'layout');
  return { error: null };
}

export type SignInParams = z.infer<typeof signInSchema>;

export async function signIn(data: SignInParams): Promise<AuthActionResult> {
  const parsed = signInSchema.safeParse(data);

  if (!parsed.success) {
    return { error: '輸入資料格式不正確' };
  }

  if (!checkRateLimit('signIn', getClientIp())) {
    return { error: RATE_LIMIT_MESSAGE };
  }

  const supabaseClient = createSupabaseServer(cookies());

  const { error } = await supabaseClient.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: '帳號或密碼錯誤' };
  }

  revalidatePath('/', 'layout');
  return { error: null };
}

export async function signInWithGoogle() {
  const supabaseClient = createSupabaseServer(cookies());

  const { data, error } = await supabaseClient.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${getSiteUrl()}/api/auth/callback` },
  });

  if (error) {
    redirect('/error');
  }

  if (data.url) {
    redirect(data.url);
  }

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function signOut() {
  const supabaseClient = createSupabaseServer(cookies());

  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    redirect('/error');
  }

  revalidatePath('/', 'layout');

  redirect('/');
}

const updateUserSchema = z
  .object({
    firstName: z.string().trim().min(1).max(50).optional(),
    lastName: z.string().trim().min(1).max(50).optional(),
  })
  .strict();

export async function updateUser(data: z.infer<typeof updateUserSchema>) {
  const parsed = updateUserSchema.parse(data);
  const supabaseClient = createSupabaseServer(cookies());

  const {
    data: { user },
  } = await supabaseClient.auth.getUser();

  if (!user) {
    throw new Error('User not authenticated');
  }

  enforceRateLimit('write', user.id);

  const { error } = await supabaseClient.auth.updateUser({ data: parsed });

  if (error) {
    throw new Error(error.message);
  }
}

const updateUserPasswordSchema = z.object({
  currentPassword: z.string().min(1).max(72),
  newPassword: z.string().min(8).max(72),
});

type UpdateUserPasswordParams = z.infer<typeof updateUserPasswordSchema>;

export async function updateUserPassword(params: UpdateUserPasswordParams) {
  const { currentPassword, newPassword } =
    updateUserPasswordSchema.parse(params);
  const supabaseClient = createSupabaseServer(cookies());

  const {
    data: { user },
  } = await supabaseClient.auth.getUser();

  if (!user?.email) {
    throw new Error('User not found');
  }

  // 測試帳號是公開的，不能讓任何人把它的密碼改掉
  assertNotDemoUser(user);
  enforceRateLimit('password', user.id);

  // 用 Supabase Auth 本身驗證目前密碼（受登入頻率限制保護），
  // email 只取自伺服器端驗證過的 session，不接受前端傳入
  const { error: verifyError } = await supabaseClient.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });

  if (verifyError) {
    throw new Error('password is incorrect');
  }

  const { error: updateError } = await supabaseClient.auth.updateUser({
    password: newPassword,
  });

  if (updateError) {
    throw new Error('failed to update password');
  }
}
