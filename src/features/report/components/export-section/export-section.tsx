'use client';

import { useRef, useState } from 'react';

import SelectExportClient from '@/components/select-export-client';
import {
  useGetClients,
  useGetSchedules,
  useUploadFileToIbonAndSendNotifyEmail,
} from '@/hooks/query';
import { getMonthRange } from '@/utils/get-month-range';
import { Client } from '@/types/client';
import PreviewSelectedClient from '@/components/preview-selected-client';
import Button from '@/ui/button';
import IbonPrintDialog from '@/components/ibon-print-dialog.tsx';
import { IbonPrintDialogRef } from '@/components/ibon-print-dialog.tsx/ibon-print-dialog';
import { downloadPdf, pdfToBase64 } from '@/utils/pdf';
import LoadingSpinner from '@/ui/loading-spinner';
import useReportUrlParams from '@/features/report/hooks/useReportUrlParams';

import ReportPdf, { MAX_CLIENTS_PER_REPORT } from './_report-pdf';

export default function ExportSection() {
  const ibonPrintDialogRef = useRef<IbonPrintDialogRef>(null);
  const [selectedClients, setSelectedClients] = useState<Client[]>([]);
  const [pincode, setPincode] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [exportError, setExportError] = useState('');
  const [selectLimitMessage, setSelectLimitMessage] = useState('');

  const { year, month } = useReportUrlParams();

  const { startDate, endDate } = getMonthRange(year, month);

  const { data: clients } = useGetClients({
    startDate,
    endDate,
  });

  const { data: schedules } = useGetSchedules({
    startDate,
    endDate,
  });

  const {
    mutate: uploadFileToIbonAndSendNotifyEmail,
    isPending: isUploadingFileToIbon,
    error: uploadError,
  } = useUploadFileToIbonAndSendNotifyEmail({
    onSuccessCb: (data) => {
      setPincode(data.pincode);
      setExpiryDate(data.deadline);
      ibonPrintDialogRef.current?.open();
    },
  });

  const selectedClientSchedule =
    schedules?.filter((schedule) => {
      const selectedClientIds = selectedClients.map(
        (client) => client.clientId
      );
      return selectedClientIds.includes(schedule.clientId);
    }) || [];

  const handleSelectedClients = (clientId: string) => {
    const newClient = clients?.find((client) => client.clientId === clientId);
    if (!newClient) return;

    const isSelected = selectedClients.some(
      (client) => client.clientId === clientId
    );

    if (isSelected) {
      setSelectLimitMessage('');
      setSelectedClients((prev) =>
        prev.filter((client) => client.clientId !== clientId)
      );
      return;
    }

    if (selectedClients.length >= MAX_CLIENTS_PER_REPORT) {
      setSelectLimitMessage(
        `一份報表最多選擇 ${MAX_CLIENTS_PER_REPORT} 位案主`
      );
      return;
    }

    setSelectedClients((prev) => [...prev, newClient]);
  };

  const isExporting = isGeneratingPdf || isUploadingFileToIbon;

  async function handleDownloadPdf() {
    if (isExporting) return;

    setExportError('');
    setIsGeneratingPdf(true);

    try {
      const downloadPdfId = `report-${year}-${month}`;
      await downloadPdf([downloadPdfId], `${downloadPdfId}.pdf`, {
        orientation: 'p',
      });
    } catch {
      setExportError('PDF 下載失敗，請稍後再試。');
    } finally {
      setIsGeneratingPdf(false);
    }
  }

  async function handleIbonPrint() {
    if (isExporting) return;

    setExportError('');
    setIsGeneratingPdf(true);

    try {
      const downloadPdfId = `report-${year}-${month}`;
      const buffer = await pdfToBase64([downloadPdfId]);

      if (!buffer) {
        throw new Error('PDF 生成失敗');
      }

      uploadFileToIbonAndSendNotifyEmail({
        bufferArr: [buffer],
        fileName: `report-${year}-${month}.pdf`,
      });
    } catch {
      setExportError('PDF 生成失敗，請稍後再試。');
    } finally {
      setIsGeneratingPdf(false);
    }
  }

  return (
    <div className="space-y-5">
      {isExporting && <LoadingSpinner />}

      <div className="flex items-center gap-2 text-primary text-lg font-bold">
        <span className="icon-[material-symbols--calendar-month-outline]" />
        <span>
          {year}年{month}月
        </span>
      </div>

      <SelectExportClient
        clients={clients || []}
        selectedClients={selectedClients}
        onHandleSelectClient={handleSelectedClients}
      />

      {selectLimitMessage && (
        <p className="text-red-500 text-sm" role="alert">
          {selectLimitMessage}
        </p>
      )}

      <PreviewSelectedClient selectedSchedules={selectedClientSchedule || []} />

      {(exportError || uploadError) && (
        <p className="text-red-500 text-sm text-center" role="alert">
          {exportError || '上傳至 ibon 失敗，請稍後再試。'}
        </p>
      )}

      {selectedClientSchedule.length === 0 && (
        <p className="text-sm text-muted-foreground text-center">
          {selectedClients.length === 0
            ? '請先勾選要匯出的案主'
            : '所選案主這個月沒有服務紀錄可匯出'}
        </p>
      )}

      <div className="flex justify-around">
        <Button
          className="text-sm"
          variant="accent"
          onClick={() => handleDownloadPdf()}
          disabled={selectedClientSchedule?.length === 0 || isExporting}
        >
          下載PDF
        </Button>

        <Button
          disabled={selectedClientSchedule?.length === 0 || isExporting}
          className="text-sm"
          onClick={() => handleIbonPrint()}
        >
          {isExporting ? '處理中...' : '至iBon列印'}
        </Button>

        <IbonPrintDialog
          ref={ibonPrintDialogRef}
          pincode={pincode}
          expiryDate={expiryDate}
        />
      </div>

      <ReportPdf schedules={selectedClientSchedule} />
    </div>
  );
}
