import { forwardRef, useImperativeHandle, useState } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/ui/dialog';
import useReportUrlParams from '@/features/report/hooks/useReportUrlParams';
import { getServiceLogByDay } from '@/features/report/utils';
import { Schedule } from '@/types/client';

import ServiceLogPerDay from './_service-log-per-day';

type Props = {
  clientName: string;
  /** 由報表卡片傳入該個案當月的班表，避免每張卡片各自查詢 */
  schedule?: Schedule;
  totalServiceHours: number;
};

export type ClientServiceDetailDialogRef = {
  open: () => void;
  close: () => void;
};

const ClientServiceDetailDialog = forwardRef<
  ClientServiceDetailDialogRef,
  Props
>(({ schedule, totalServiceHours, clientName }, ref) => {
  const [open, setOpen] = useState(false);

  useImperativeHandle(ref, () => ({
    open: () => setOpen(true),
    close: () => setOpen(false),
  }));

  const { year, month } = useReportUrlParams();

  const serviceLogs = schedule ? getServiceLogByDay(schedule) : [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogDescription />
      <DialogContent className="w-[95%] rounded-lg max-h-[90vh] overflow-y-auto">
        <DialogTitle className="text-primary font-bold text-lg">
          {clientName}-{year}年{month}月
        </DialogTitle>
        <div className="flex justify-between items-center">
          <div className="font-bold text-lg">服務記錄</div>
          <div className="bg-accent text-primary-foreground rounded-lg px-2 py-1">
            總時數：{totalServiceHours}小時
          </div>
        </div>
        {serviceLogs.length === 0 && (
          <div className="text-muted-foreground text-center">
            本月尚無服務記錄
          </div>
        )}
        {serviceLogs.map((log) => (
          <ServiceLogPerDay key={log.date} serviceLog={log} />
        ))}
      </DialogContent>
    </Dialog>
  );
});

ClientServiceDetailDialog.displayName = 'ClientServiceRecordDialog';

export default ClientServiceDetailDialog;
