import Link from 'next/link';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { cookies } from 'next/headers';

import Button from '@/ui/button';
import SearchClient from '@/features/client/components/search-client';
import ClientList from '@/features/client/components/client-list/client-list';
import getQueryClient from '@/utils/get-query-client';
import createSupabaseServer from '@/utils/supabase/supabase-server';
import { prefetchClients } from '@/services/prefetch';

export default async function Clients() {
  const queryClient = getQueryClient();
  const supabase = createSupabaseServer(cookies());

  // ClientList 以 { clientName: '' } 查詢，正規化後與 {} 為同一個 key
  await prefetchClients(queryClient, supabase);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-5 md:justify-start">
          <SearchClient />
          <Link href="/dashboard/clients/create">
            <Button>
              <div className="icon-[material-symbols-light--add-circle-rounded]" />
              新增
            </Button>
          </Link>
        </div>

        <ClientList />
      </div>
    </HydrationBoundary>
  );
}
