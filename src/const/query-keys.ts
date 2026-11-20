import type { GetClientsParams, GetSchedulesParams } from '@/services/apis';

import { QUERY_KEYS } from './QUERY_KEYS';

const normalize = (p: GetClientsParams = {}) => ({
  clientIds: p.clientIds?.length ? [...p.clientIds].sort() : undefined,
  startDate: p.startDate || undefined,
  endDate: p.endDate || undefined,
  clientName: p.clientName || undefined,
});

export const queryKeys = {
  clients: (p?: GetClientsParams) =>
    [QUERY_KEYS.CLIENTS, normalize(p)] as const,
  schedules: (p?: GetSchedulesParams) =>
    [QUERY_KEYS.SCHEDULES, normalize(p)] as const,
};
