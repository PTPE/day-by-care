import SectionTabs from '@/components/section-tabs';
import EditSection from '@/features/schedule/components/edit-section';
import ExportSection from '@/features/schedule/components/export-section';
import { getTaipeiYearMonth } from '@/utils/taipei-time';

const tabs = [
  {
    id: 'edit',
    label: '編輯班表',
  },
  {
    id: 'export',
    label: '匯出班表',
  },
];

export default function SchedulePage({
  searchParams,
}: {
  searchParams: { tab?: string; month?: string; year?: string };
}) {
  const selectedSectionId = searchParams.tab || tabs[0].id;
  // 以台北時間在伺服器算一次「本月」，作為沒有 URL 參數時的預設值
  const { year: defaultYear, month: defaultMonth } = getTaipeiYearMonth();

  return (
    <div className="flex flex-col gap-5">
      <div>
        <SectionTabs tabs={tabs} />
      </div>

      {selectedSectionId === 'edit' && (
        <EditSection defaultYear={defaultYear} defaultMonth={defaultMonth} />
      )}
      {selectedSectionId === 'export' && (
        <ExportSection defaultYear={defaultYear} defaultMonth={defaultMonth} />
      )}
    </div>
  );
}
