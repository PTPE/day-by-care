/**
 * 案主頭像是 Iconify 的 Tailwind class（例如 `icon-[twemoji--old-woman]`），
 * 會直接放進 className。資料庫裡的值可能被人繞過表單直接寫入，
 * 所以只接受「單一個 icon class」的格式，擋掉夾帶其他 class（例如
 * `fixed inset-0 z-50`）把畫面蓋掉的值。
 *
 * 用格式比對而不是只比對目前的 icons 清單，是為了讓舊資料裡已下架的圖示仍能顯示、編輯。
 */
const CLIENT_ICON_PATTERN =
  /^icon-\[[a-z0-9]+(?:-[a-z0-9]+)*--[a-z0-9]+(?:-[a-z0-9]+)*\]$/;

export function isValidClientIcon(icon: string): boolean {
  return icon.length <= 100 && CLIENT_ICON_PATTERN.test(icon);
}

/** 不合格式的值回傳空字串，畫面會顯示預設頭像 */
export function getSafeClientIcon(icon: string | null | undefined): string {
  return icon && isValidClientIcon(icon) ? icon : '';
}
