'use client';

import { useEffect, useTransition } from 'react';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/select';
import { useGetClients } from '@/hooks/query';
import LoadingSpinner from '@/ui/loading-spinner';
import { getLastClientId, rememberLastClientId } from '@/utils/last-client';

type Props = {
  /** 伺服器以台北時間算出的本年、本月，URL 沒帶參數時使用 */
  defaultYear: number;
  defaultMonth: number;
};

export default function ClientSelect({ defaultYear, defaultMonth }: Props) {
  const [isPending, startTransition] = useTransition();

  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const clientId = searchParams.get('clientId') || '';
  const year = searchParams.get('year') || defaultYear;
  const month = searchParams.get('month') || defaultMonth;

  const { data: clients } = useGetClients({});

  // 沒指定案主時自動帶入上次選的（或第一位），避免進來是一片空白
  useEffect(() => {
    if (clientId || !clients?.length) return;

    const lastClientId = getLastClientId();
    const defaultClientId = clients.some((c) => c.clientId === lastClientId)
      ? lastClientId
      : clients[0].clientId;

    router.replace(
      `${pathname}?clientId=${defaultClientId}&year=${year}&month=${month}`
    );
  }, [clientId, clients, month, pathname, router, year]);

  return (
    <>
      {isPending && <LoadingSpinner />}
      <Select
        onValueChange={(value) => {
          rememberLastClientId(value);
          startTransition(() =>
            router.push(
              `${pathname}?clientId=${value}&year=${year}&month=${month}`
            )
          );
        }}
        value={clientId}
      >
        <SelectTrigger>
          <SelectValue placeholder="選擇案主" />
        </SelectTrigger>
        <SelectContent>
          {clients?.map((client) => (
            <SelectItem key={client.clientId} value={client.clientId}>
              {client.clientName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
