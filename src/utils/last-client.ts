const STORAGE_KEY = 'lastClientId';

/** 記住最近一次選的案主，讓首頁與班表頁之間不用重選。localStorage 不可用時靜默略過。 */
export function rememberLastClientId(clientId: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, clientId);
  } catch {
    // 無痕模式或儲存空間被封鎖時不影響操作
  }
}

export function getLastClientId(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}
