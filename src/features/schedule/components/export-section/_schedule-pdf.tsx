import { Fragment, ReactNode } from 'react';

import { format, parseISO } from 'date-fns';
import { zhTW } from 'date-fns/locale';

import { Client } from '@/types/client';
import { serviceItemMap } from '@/const/service-items';
import { incomeCategoryMap } from '@/const/income-category';
import { FilledServiceTime } from '@/utils/fill-missing-service-dates';

export type ScheduleHalf = 'first' | 'second';

type Props = {
  half: ScheduleHalf;
  year: number;
  month: number;
  serviceTime: FilledServiceTime[];
  client: Client;
};

const CELL_CLASS = 'p-[3px] pb-5';
const LABEL_COL_SPAN = 5;

export function getSchedulePdfId(half: ScheduleHalf, clientId: string) {
  return `${half}-half-month-${clientId}`;
}

function getWeekdayInChinese(dateString: string): string {
  // parseISO 取本地午夜；new Date('yyyy-MM-dd') 會被當成 UTC 午夜，負時區會差一天
  return format(parseISO(dateString), 'EEEEE', { locale: zhTW });
}

/**
 * 工作紀錄表（半個月一頁）。只渲染在畫面外，供 html2canvas 截圖成 PDF。
 * 前半月（1–15 日）有機構表頭；後半月（16 日–月底）有案主狀況與特殊事故兩列。
 */
export default function SchedulePdf({
  half,
  year,
  month,
  serviceTime,
  client,
}: Props) {
  // 整列跨欄：標題欄 5 欄 + 每天 1 欄（前半 15 天、後半 13–16 天）
  const fullColSpan = LABEL_COL_SPAN + serviceTime.length;

  const renderDayRow = (
    label: ReactNode,
    renderCell: (time: FilledServiceTime) => ReactNode = () => null,
    labelClassName = `text-center ${CELL_CLASS}`
  ) => (
    <tr>
      <th className={labelClassName} colSpan={LABEL_COL_SPAN}>
        {label}
      </th>
      {serviceTime.map((time) => (
        <td key={time.date} className={`text-center ${CELL_CLASS}`} colSpan={1}>
          {renderCell(time)}
        </td>
      ))}
    </tr>
  );

  const renderSectionRow = (label: string) => (
    <tr>
      <th className={`text-center ${CELL_CLASS}`} colSpan={fullColSpan}>
        {label}
      </th>
    </tr>
  );

  return (
    <table
      id={getSchedulePdfId(half, client.clientId)}
      className="pdf-table mt-4 border-collapse border bg-white table-fixed absolute w-[1440px] h-[990px] top-[-9999px] left-[-9999px]"
    >
      {half === 'first' && (
        <thead>
          <tr>
            <th
              scope="col"
              colSpan={fullColSpan - 3}
              className={`text-center border-none ${CELL_CLASS}`}
            >
              臺北市私立安家居家長照機構
            </th>
            <th className="text-right border-none" colSpan={3}>
              {year}年{month}月工作紀錄表
            </th>
          </tr>
          <tr>
            <th
              scope="col"
              colSpan={fullColSpan}
              className={`border-none ${CELL_CLASS}`}
            >
              <div className="flex justify-between">
                <div>個案姓名：{client.clientName}</div>
                <div> 個案地址：{client.address}</div>
                <div>身份別：{incomeCategoryMap[client.incomeCategory]}</div>
                <div>CMS:：{client.cms}</div>
                <div>{client.isHighRisk ? '為' : '非'}重點看視對象</div>
              </div>
            </th>
          </tr>
        </thead>
      )}

      <tbody>
        {renderDayRow('日期', (time) => time.date.split('-').pop())}
        {renderDayRow('星期', (time) => getWeekdayInChinese(time.date))}
        {renderDayRow('體溫')}
        {renderDayRow('簽到', (time) =>
          time.serviceTime.map((t, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <Fragment key={i}>
              {t.start}
              <br />
            </Fragment>
          ))
        )}
        {renderDayRow('簽退', (time) =>
          time.serviceTime.map((t, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <Fragment key={i}>
              {t.end}
              <br />
            </Fragment>
          ))
        )}

        {renderSectionRow('服務項目')}
        {client.serviceItemIds.map((id) => (
          <Fragment key={id}>
            {renderDayRow(`${id} ${serviceItemMap[id]}`)}
          </Fragment>
        ))}

        {renderSectionRow('其他')}
        {renderDayRow('衛教教導')}
        {renderDayRow('轉介服務')}
        {renderDayRow('手部清潔')}

        {renderSectionRow('簽名')}
        {renderDayRow('居服員簽名', undefined, 'text-center py-12')}
        {renderDayRow('案主簽名', undefined, 'text-center py-12')}

        {half === 'second' && (
          <>
            <tr>
              <th
                className="text-center p-[3px] pb-7 py-5"
                colSpan={LABEL_COL_SPAN}
              >
                案主狀況
              </th>
              <td colSpan={serviceTime.length} />
            </tr>
            <tr>
              <th
                className="text-center p-[3px] pb-7 py-5"
                colSpan={LABEL_COL_SPAN}
              >
                特殊事故紀錄與意見
              </th>
              <td colSpan={serviceTime.length - 4} />
              <td colSpan={4} />
            </tr>
          </>
        )}
      </tbody>
    </table>
  );
}
