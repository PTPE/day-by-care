# 日日安 DayByCare

居家照護排班系統，協助照服員輕鬆安排每日照護行程。

---

## 功能

-  **月曆排程**：可依月份查看個別案主的服務安排與時段
-  **時段管理與統計**：支援時數統計、班表紀錄
-  **PDF 匯出**：可匯出每月排班表，方便列印與保存
-  **ibon 列印**：可直接上傳至 7-11 ibon 網頁，產生列印代碼至超商列印
-  **Email 寄發**：註冊驗證信由 Supabase Auth 寄出（可在 Supabase 後台把 SMTP 設為 Resend，程式碼中沒有直接呼叫 Resend）
-  **帳號登入**：以 Supabase 管理使用者資料

---

## 使用技術

- **前端**：Next.js 14（App Router）、Tailwind CSS
- **後端服務**：Supabase
- **Email**：Supabase Auth（SMTP 可接 Resend）
- **部署**：Vercel

## 專案啟動方式
```bash
npm install
cp .env.example .env.local   # 填入下表的環境變數
npm run dev
```

### 環境變數

| 變數 | 必填 | 說明 |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | 是 | Supabase 專案網址（Project Settings → API） |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 是 | Supabase anon key |
| `NEXT_PUBLIC_SITE_URL` | 否 | 對外網址，用於 OAuth／驗證信導回；未設定時使用請求的 host |

注意：本專案未附上金鑰，若未設定 `.env.local`，登入與資料讀寫都無法運作。

### 常用指令

```bash
npm run lint     # ESLint
npm test         # 單元測試（Vitest）
npm run build    # 正式版建置
```

## 測試帳號

可以使用以下測試帳號登入系統進行體驗：

demo：https://day-by-care.ptpe.one/

帳號：test@mail.com
密碼：12345678

