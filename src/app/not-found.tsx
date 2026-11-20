import Link from 'next/link';

import Button from '@/ui/button';
import { routes } from '@/const/routes';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-20 px-5 text-center">
      <h2 className="text-xl font-bold text-primary">找不到這個頁面</h2>
      <p className="text-muted-foreground">網址可能有誤，或頁面已被移除。</p>
      <Button asChild>
        <Link href={routes.Dashboard()}>回首頁</Link>
      </Button>
    </div>
  );
}
