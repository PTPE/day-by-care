'use client';

import Link from 'next/link';

import Button from '@/ui/button';
import { routes } from '@/const/routes';

type Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function DashboardError({ error, reset }: Props) {
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <h2 className="text-xl font-bold text-primary">頁面發生錯誤</h2>
      <p className="text-muted-foreground">
        資料載入失敗，請稍後再試。若問題持續發生，請重新整理頁面。
      </p>
      {error.digest && (
        <p className="text-xs text-muted-foreground">
          錯誤代碼：{error.digest}
        </p>
      )}
      <div className="flex gap-3">
        <Button onClick={() => reset()}>重試</Button>
        <Button variant="outline" asChild>
          <Link href={routes.Dashboard()}>回首頁</Link>
        </Button>
      </div>
    </div>
  );
}
