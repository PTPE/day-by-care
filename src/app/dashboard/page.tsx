import { cookies } from 'next/headers';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';

import Attendance from '@/features/dashboard/components/attendance';
import ClientInformation from '@/features/dashboard/components/client-information';
import ClientList from '@/features/dashboard/components/client-list';
import WeekSchedule from '@/features/dashboard/components/week-schedule';
import { getThisWeekDateRange } from '@/features/dashboard/utils/getThisWeekDateRange';
import { getClients } from '@/services/apis';
import createSupabaseServer from '@/utils/supabase/supabase-server';
import getQueryClient from '@/utils/get-query-client';
import { prefetchSchedules } from '@/services/prefetch';
import { queryKeys } from '@/const/query-keys';

export default async function Dashboard({
  searchParams,
}: {
  searchParams: { clientId: string };
}) {
  const cookieStore = cookies();
  const supabaseClient = createSupabaseServer(cookieStore);

  // 以台北時間算一次，透過 props 傳給 client component
  const { startOfThisWeek, endOfThisWeek, today } = getThisWeekDateRange();

  // 不帶日期條件：本週沒排班的個案也要能選取與簽到，並與 ClientList 的清單一致
  const queryClient = getQueryClient();

  // 與 ClientList 的 useGetClients() 同一個 key，查一次同時放進要送給瀏覽器的快取
  const clientList =
    (await queryClient.fetchQuery({
      queryKey: queryKeys.clients(),
      queryFn: () => getClients(supabaseClient, {}),
    })) || [];

  const selectedClientId =
    searchParams.clientId || clientList[0]?.clientId || '';

  if (!clientList.length) return <div>尚未建立案主</div>;

  // 參數必須與 WeekSchedule 的查詢一致，key 才對得上
  await prefetchSchedules(queryClient, supabaseClient, {
    startDate: startOfThisWeek,
    endDate: endOfThisWeek,
    clientIds: [selectedClientId],
  });

  return (
    <div className="space-y-5 pb-5 lg:mt-5">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ClientList selectedClientId={selectedClientId} />
        <ClientInformation selectedClientId={selectedClientId} />
        <WeekSchedule
          selectedClientId={selectedClientId}
          startOfThisWeek={startOfThisWeek}
          endOfThisWeek={endOfThisWeek}
          today={today}
        />
        <Attendance selectedClientId={selectedClientId} today={today} />
      </HydrationBoundary>
    </div>
  );
}
