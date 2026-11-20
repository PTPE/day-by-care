'use client';

import { useMemo, useRef, useState } from 'react';

import { useSearchParams } from 'next/navigation';

import PreviewSelectedClient from '@/components/preview-selected-client';
import SelectExportClient from '@/components/select-export-client';
import ScheduleTimeSelect from '@/features/schedule/components/schedule-time-select';
import Button from '@/ui/button';
import {
  useGetClients,
  useGetSchedules,
  useUploadFileToIbonAndSendNotifyEmail,
} from '@/hooks/query';
import { getMonthRange } from '@/utils/get-month-range';
import { downloadPdf, pdfToBase64 } from '@/utils/pdf';
import IbonPrintDialog from '@/components/ibon-print-dialog.tsx';
import { IbonPrintDialogRef } from '@/components/ibon-print-dialog.tsx/ibon-print-dialog';
import LoadingSpinner from '@/ui/loading-spinner';

import DownloadPdf, { ClientWithSchedule } from './_download-pdf';
import { getSchedulePdfId } from './_schedule-pdf';

type Props = {
  /** 伺服器以台北時間算出的本年、本月，URL 沒帶參數時使用 */
  defaultYear: number;
  defaultMonth: number;
};

export default function ExportSection({ defaultYear, defaultMonth }: Props) {
  // 只存 id，實際的個案由當月清單推導：換年月後不在清單內的個案會自動排除
  const [selectedClientIds, setSelectedClientIds] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [exportError, setExportError] = useState('');
  const [pincode, setPincode] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  const ibonPrintDialogRef = useRef<IbonPrintDialogRef>(null);

  const searchParams = useSearchParams();
  const month = Number(searchParams.get('month')) || defaultMonth;
  const year = Number(searchParams.get('year')) || defaultYear;

  const { startDate, endDate } = getMonthRange(year, month);

  const { data: schedules } = useGetSchedules({
    startDate,
    endDate,
  });

  const { data: clients } = useGetClients({
    startDate,
    endDate,
  });

  const {
    mutate: uploadFileToIbonAndSendNotifyEmail,
    isPending: isUploadingFileToIbon,
  } = useUploadFileToIbonAndSendNotifyEmail({
    onSuccessCb: (data) => {
      setPincode(data.pincode);
      setExpiryDate(data.deadline);
      ibonPrintDialogRef.current?.open();
    },
  });

  const selectedClients = useMemo(
    () =>
      selectedClientIds.flatMap((clientId) => {
        const client = clients?.find((c) => c.clientId === clientId);
        return client ? [client] : [];
      }),
    [clients, selectedClientIds]
  );

  // 依 clientId 配對個案與班表（不靠陣列位置），順序為點選順序；沒有班表的個案不會產生表格
  const exportItems = useMemo<ClientWithSchedule[]>(
    () =>
      selectedClients.flatMap((client) => {
        const schedule = schedules?.find((s) => s.clientId === client.clientId);
        return schedule ? [{ client, schedule }] : [];
      }),
    [selectedClients, schedules]
  );

  const handleSelectClientId = (clientId: string) => {
    setSelectedClientIds((prev) =>
      prev.includes(clientId)
        ? prev.filter((id) => id !== clientId)
        : [...prev, clientId]
    );
  };

  const isBusy = isGenerating || isUploadingFileToIbon;
  const isExportDisabled = exportItems.length === 0 || isBusy;

  // id 由實際渲染的表格產生，確保每個 id 都找得到元素
  const getPdfIds = (item: ClientWithSchedule) => [
    getSchedulePdfId('first', item.client.clientId),
    getSchedulePdfId('second', item.client.clientId),
  ];

  async function handleDownloadPdf() {
    setExportError('');
    setIsGenerating(true);
    try {
      await downloadPdf(
        exportItems.flatMap(getPdfIds),
        `schedule-${year}-${month}.pdf`
      );
    } catch {
      setExportError('PDF 生成失敗，請稍後再試。');
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleIbonPrint() {
    setExportError('');
    setIsGenerating(true);
    try {
      const buffers = await Promise.all(
        exportItems.map(async (item) => {
          const buffer = await pdfToBase64(getPdfIds(item));
          if (!buffer) {
            throw new Error('PDF 生成失敗');
          }
          return buffer;
        })
      );

      uploadFileToIbonAndSendNotifyEmail(
        {
          bufferArr: buffers,
          fileName: 'schedule.pdf',
        },
        {
          onError: () => setExportError('上傳至 iBon 失敗，請稍後再試。'),
        }
      );
    } catch {
      setExportError('PDF 生成失敗，請稍後再試。');
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {isBusy && <LoadingSpinner />}
      <ScheduleTimeSelect
        defaultYear={defaultYear}
        defaultMonth={defaultMonth}
      />

      <div className="flex items-center gap-2 text-primary text-lg font-bold">
        <span className="icon-[material-symbols--calendar-month-outline]" />
        <span>
          {year}年{month}月
        </span>
      </div>

      <SelectExportClient
        selectedClients={selectedClients}
        onHandleSelectClient={handleSelectClientId}
        clients={clients || []}
      />

      <PreviewSelectedClient
        selectedSchedules={exportItems.map((item) => item.schedule)}
      />

      <DownloadPdf year={year} month={month} items={exportItems} />

      {exportError && (
        <p className="text-red-500 text-sm" role="alert">
          {exportError}
        </p>
      )}

      {exportItems.length === 0 && (
        <p className="text-sm text-muted-foreground text-center">
          {selectedClients.length === 0
            ? '請先勾選要匯出的案主'
            : '所選案主這個月沒有班表可匯出'}
        </p>
      )}

      <div className="flex justify-around">
        <Button
          className="text-sm"
          variant="accent"
          onClick={() => handleDownloadPdf()}
          disabled={isExportDisabled}
        >
          下載PDF
        </Button>

        <Button
          disabled={isExportDisabled}
          className="text-sm"
          onClick={() => handleIbonPrint()}
        >
          至iBon列印
        </Button>

        <IbonPrintDialog
          ref={ibonPrintDialogRef}
          pincode={pincode}
          expiryDate={expiryDate}
        />
      </div>
    </div>
  );
}
