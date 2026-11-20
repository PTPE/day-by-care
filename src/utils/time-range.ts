const TIME_PATTERN = /^(\d{1,2}):(\d{2})(?::\d{2})?$/;

/**
 * 把 `HH:mm`（或資料庫回傳的 `HH:mm:ss`）換算成當天的分鐘數。
 * 空字串或格式不符回傳 null。
 */
export function timeToMinutes(time: string | null | undefined): number | null {
  if (!time) return null;
  const match = TIME_PATTERN.exec(time.trim());
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;

  return hours * 60 + minutes;
}

/** 開始與結束都沒填 */
export function isBlankTimeRange(start: string, end: string): boolean {
  return !start && !end;
}

/**
 * 驗證單一時段，回傳錯誤訊息；合法時回傳 null。
 * 規則：兩者皆空（代表沒有時段），或兩者皆有且開始早於結束。
 * 不支援跨夜時段（例如 22:00–02:00），需拆成兩天各自填寫。
 */
export function getTimeRangeError(start: string, end: string): string | null {
  if (isBlankTimeRange(start, end)) return null;
  if (!start || !end) return '請同時填寫開始與結束時間';

  const startMinutes = timeToMinutes(start);
  const endMinutes = timeToMinutes(end);
  if (startMinutes === null || endMinutes === null) return '時間格式不正確';
  if (startMinutes >= endMinutes) {
    return '結束時間需晚於開始時間（不支援跨夜時段）';
  }

  return null;
}
