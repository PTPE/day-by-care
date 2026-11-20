import { z } from 'zod';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';

import ClientForm from '@/features/client/components/client-form';
import { clientFormSchema } from '@/features/client/schema/client-form-schema';
import useSupabaseServer from '@/utils/supabase/supabase-server';
import { getClients } from '@/services/apis';

export default async function ClientPage({
  params,
}: {
  params: { clientId: string };
}) {
  const { clientId } = params;

  const cookieStore = cookies();
  const supabase = useSupabaseServer(cookieStore);

  const clientData = (await getClients(supabase, { clientIds: [clientId] }))[0];

  if (!clientData) {
    notFound();
  }

  // 資料庫中可能為 null 的欄位轉成空字串，讓表單顯示中文的必填訊息
  const defaultValues = {
    clientIcon: clientData.clientIcon ?? '',
    clientName: clientData.clientName ?? '',
    birthday: clientData.birthday ?? '',
    address: clientData.address ?? '',
    emergencyContact: clientData.emergencyContact ?? '',
    emergencyContactPhone: clientData.emergencyContactPhone ?? '',
    supervisorName: clientData.supervisorName ?? '',
    supervisorPhone: clientData.supervisorPhone ?? '',
    officePhone: clientData.officePhone ?? '',
    serviceItemIds: clientData.serviceItemIds ?? [],
    incomeCategory: clientData.incomeCategory ?? undefined,
    cms: clientData.cms ?? '',
    isHighRisk: clientData.isHighRisk ?? false,
  } as z.infer<typeof clientFormSchema>;

  return <ClientForm defaultValues={defaultValues} />;
}
