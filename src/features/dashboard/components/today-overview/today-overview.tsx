'use client';

import { useMemo, useState } from 'react';

import Link from 'next/link';
import { format, parseISO } from 'date-fns';
import { zhTW } from 'date-fns/locale';

import { DayScheduleDialog } from '@/features/schedule/components/month-schedule';
import { useGetClients, useGetSchedules } from '@/hooks/query';
import { routes } from '@/const/routes';
import Button from '@/ui/button';

import VisitRow from './_visit-row';

type Props = {
  /** 伺服器以台北時間算出的今天與明天（yyyy-MM-dd） */
  today: string;
  tomorrow: string;
};

type Visit = {
  clientId: string;
  clientName: string;
  date: string;
  start: string;
  end: string;
};

type Selected = { clientId: string; date: string };

const formatDateLabel = (date: string) =>
  format(parseISO(date), 'M月d日 EEEE', { locale: zhTW });

/**
 * 首頁總覽：跨所有案主列出今天與明天要去的時段，點一筆可直接調整當天時段。
 */
export default function TodayOverview({ today, tomorrow }: Props) {
  const [selected, setSelected] = useState<Selected | null>(null);

  const { data: schedules, isLoading } = useGetSchedules({
    startDate: today,
    endDate: tomorrow,
  });
  const { data: clients } = useGetClients();

  const visits = useMemo<Visit[]>(
    () =>
      (schedules ?? [])
        .flatMap((schedule) =>
          schedule.serviceTime.flatMap((time) =>
            time.start && time.end
              ? [
                  {
                    clientId: schedule.clientId,
                    clientName: schedule.clientName,
                    date: time.date,
                    start: time.start,
                    end: time.end,
                  },
                ]
              : []
          )
        )
        .sort((a, b) => a.start.localeCompare(b.start)),
    [schedules]
  );

  const todayVisits = visits.filter((visit) => visit.date === today);
  const tomorrowVisits = visits.filter((visit) => visit.date === tomorrow);

  const clientById = useMemo(
    () => new Map((clients ?? []).map((client) => [client.clientId, client])),
    [clients]
  );

  const renderVisits = (items: Visit[]) =>
    items.map((visit) => {
      const client = clientById.get(visit.clientId);

      return (
        <VisitRow
          key={`${visit.clientId}-${visit.date}-${visit.start}-${visit.end}`}
          clientName={visit.clientName}
          clientIcon={client?.clientIcon}
          address={client?.address}
          start={visit.start}
          end={visit.end}
          onClick={() =>
            setSelected({ clientId: visit.clientId, date: visit.date })
          }
        />
      );
    });

  const selectedSlots = selected
    ? visits
        .filter(
          (visit) =>
            visit.clientId === selected.clientId && visit.date === selected.date
        )
        .map(({ start, end }) => ({ start, end }))
    : [];

  return (
    <section className="flex flex-col gap-4 bg-card p-4 rounded-lg lg:p-8">
      <div className="flex items-center gap-2">
        <div className="w-1 h-5 bg-accent rounded-full" />
        <h2 className="text-xl font-extrabold tracking-widest">今日行程</h2>
        <div className="ml-auto text-sm text-muted-foreground">
          {formatDateLabel(today)}
        </div>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">載入行程中…</p>
      )}

      {!isLoading && todayVisits.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <p className="text-muted-foreground">今天沒有排班</p>
          <Button variant="outline" asChild>
            <Link href={routes.Schedule()}>前往班表</Link>
          </Button>
        </div>
      )}

      {todayVisits.length > 0 && (
        <div className="flex flex-col gap-2">{renderVisits(todayVisits)}</div>
      )}

      {!isLoading && (
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">明天</h3>
            <div className="text-sm text-muted-foreground">
              {formatDateLabel(tomorrow)}
            </div>
          </div>

          {tomorrowVisits.length > 0 ? (
            renderVisits(tomorrowVisits)
          ) : (
            <p className="text-sm text-muted-foreground">明天沒有排班</p>
          )}
        </div>
      )}

      {selected && (
        <DayScheduleDialog
          key={`${selected.clientId}-${selected.date}`}
          clientId={selected.clientId}
          clientName={clientById.get(selected.clientId)?.clientName}
          date={parseISO(selected.date)}
          serviceTime={selectedSlots}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  );
}
