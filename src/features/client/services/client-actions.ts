'use server';

import { z } from 'zod';
import { cookies } from 'next/headers';

import { clientFormSchema } from '@/features/client/schema/client-form-schema';
import createSupabaseServer from '@/utils/supabase/supabase-server';
import {
  DEMO_MAX_CLIENTS,
  enforceRateLimit,
  isDemoUser,
} from '@/utils/action-guards';

type ClientFormData = z.infer<typeof clientFormSchema>;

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

function toClientRow(formData: ClientFormData) {
  return {
    client_name: formData.clientName,
    client_icon: formData.clientIcon,
    birthday: formData.birthday,
    address: formData.address,
    emergency_contact: formData.emergencyContact,
    emergency_contact_phone: formData.emergencyContactPhone,
    service_item_ids: formData.serviceItemIds,
    supervisor_name: formData.supervisorName,
    supervisor_phone: formData.supervisorPhone,
    office_phone: formData.officePhone,
    cms: formData.cms,
    is_high_risk: formData.isHighRisk,
    income_category: formData.incomeCategory,
  };
}

export async function createClient(input: ClientFormData) {
  const formData = clientFormSchema.parse(input);
  const { supabase, user } = await getAuthedSupabase();
  enforceRateLimit('write', user.id);

  if (isDemoUser(user)) {
    const { count, error: countError } = await supabase
      .from('client')
      .select('client_id', { count: 'exact', head: true })
      .eq('user_id', user.id);

    if (countError) {
      throw new Error(countError.message);
    }
    if ((count ?? 0) >= DEMO_MAX_CLIENTS) {
      throw new Error('測試帳號的個案數已達上限');
    }
  }

  const { error } = await supabase
    .from('client')
    .insert({ ...toClientRow(formData), user_id: user.id });

  if (error) {
    throw new Error(error.message);
  }
}

type UpdateClientParams = {
  clientId: string;
  formData: ClientFormData;
};

export async function updateClient({
  clientId,
  formData: input,
}: UpdateClientParams) {
  const id = z.string().min(1).parse(clientId);
  const formData = clientFormSchema.parse(input);
  const { supabase, user } = await getAuthedSupabase();
  enforceRateLimit('write', user.id);

  const { data, error } = await supabase
    .from('client')
    .update(toClientRow(formData))
    .eq('client_id', id)
    .eq('user_id', user.id)
    .select('client_id');

  if (error) {
    throw new Error(error.message);
  }
  if (!data?.length) {
    throw new Error('Client not found');
  }
}
