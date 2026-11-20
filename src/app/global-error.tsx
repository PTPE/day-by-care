'use client';

type Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

// 根 layout 本身出錯時才會顯示，必須自帶 <html> 與 <body>，也拿不到全域樣式，所以用 inline style
export default function GlobalError({ error, reset }: Props) {
  return (
    <html lang="zh-Hant-TW">
      <body
        style={{
          fontFamily: 'sans-serif',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          padding: '80px 20px',
          textAlign: 'center',
        }}
      >
        <h2>系統發生錯誤</h2>
        <p>請稍後再試，或重新整理頁面。</p>
        {error.digest && (
          <p style={{ fontSize: 12, color: '#666' }}>
            錯誤代碼：{error.digest}
          </p>
        )}
        <button
          type="button"
          onClick={() => reset()}
          style={{ padding: '8px 16px', cursor: 'pointer' }}
        >
          重試
        </button>
      </body>
    </html>
  );
}
