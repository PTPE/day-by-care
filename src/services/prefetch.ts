import 'server-only';

import type { QueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/const/query-keys';
import { TypedSupabaseClient } from '@/utils/supabase/types';
import {
  getClients,
  GetClientsParams,
  getSchedules,
  GetSchedulesParams,
} from '@/services/apis';

export function prefetchClients(
  queryClient: QueryClient,
  supabase: TypedSupabaseClient,
  params: GetClientsParams = {}
) {
  return queryClient.prefetchQuery({
    queryKey: queryKeys.clients(params),
    queryFn: () => getClients(supabase, params),
  });
}

export function prefetchSchedules(
  queryClient: QueryClient,
  supabase: TypedSupabaseClient,
  params: GetSchedulesParams = {}
) {
  return queryClient.prefetchQuery({
    queryKey: queryKeys.schedules(params),
    queryFn: () => getSchedules(supabase, params),
  });
}
