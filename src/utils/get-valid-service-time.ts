import { getTimeRangeError } from './time-range';

/**
 * 時段是否可以存檔：兩者皆空，或兩者皆有且開始早於結束。
 * `date` 保留在參數中以維持既有呼叫端的介面，比較時不需要日期。
 */
export function getValidServiceTime({
  service_start_time,
  service_end_time,
}: {
  date: string;
  service_start_time: string;
  service_end_time: string;
}) {
  return getTimeRangeError(service_start_time, service_end_time) === null;
}
