import type { jsPDF as JsPDF } from 'jspdf';

type PdfOptions = {
  orientation?: 'l' | 'p';
  /** html2canvas 的縮放比例，不傳時使用裝置像素比 */
  scale?: number;
};

/**
 * 把多個 DOM 元素依序截圖，每個元素一頁置中放入 A4 PDF。
 * html2canvas 與 jspdf 在呼叫時才載入，避免進入頁面的初始 bundle。
 * 找不到任何一個元素時會丟出錯誤，不會產生缺頁的 PDF。
 */
export async function createPdfFromElements(
  ids: string[],
  { orientation = 'l', scale }: PdfOptions = {}
): Promise<JsPDF> {
  if (ids.length === 0) {
    throw new Error('沒有要匯出的內容');
  }

  const elements = ids.map((id) => {
    const element = document.getElementById(id);
    if (!element) {
      throw new Error(`找不到要匯出的元素：${id}`);
    }
    return element;
  });

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  // eslint-disable-next-line new-cap
  const pdf = new jsPDF(orientation, 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  for (let i = 0; i < elements.length; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    const canvas = await html2canvas(
      elements[i],
      scale === undefined ? undefined : { scale }
    );
    const imgData = canvas.toDataURL('image/jpeg', 0.7);

    const ratio = Math.min(pdfWidth / canvas.width, pdfHeight / canvas.height);
    const imgWidth = canvas.width * ratio;
    const imgHeight = canvas.height * ratio;
    const x = (pdfWidth - imgWidth) / 2;
    const y = (pdfHeight - imgHeight) / 2;

    if (i > 0) {
      pdf.addPage();
    }
    pdf.addImage(imgData, 'JPEG', x, y, imgWidth, imgHeight);
  }

  return pdf;
}

/** 產生 PDF 並讓瀏覽器下載 */
export async function downloadPdf(
  ids: string[],
  fileName: string,
  options?: PdfOptions
) {
  const pdf = await createPdfFromElements(ids, options);
  pdf.save(fileName);
}

/** 產生 PDF 並回傳 base64 字串（不含 data URI 前綴），供 ibon 上傳使用 */
export async function pdfToBase64(ids: string[], options?: PdfOptions) {
  const pdf = await createPdfFromElements(ids, { scale: 0.7, ...options });
  return pdf.output('datauristring').split(',')[1];
}
