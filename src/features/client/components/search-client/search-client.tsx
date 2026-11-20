'use client';

import { useEffect, useRef } from 'react';

import { usePathname, useSearchParams, useRouter } from 'next/navigation';

import Input from '@/ui/input';

const DEBOUNCE_MS = 300;

export default function SearchClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const isComposingRef = useRef(false);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const scheduleSearch = (value: string) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      const keyword = value.trim();
      if (keyword) {
        params.set('search', keyword);
      } else {
        params.delete('search');
      }
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    }, DEBOUNCE_MS);
  };

  return (
    <Input
      placeholder="搜尋案主..."
      className="bg-card max-w-96"
      defaultValue={searchParams.get('search') ?? ''}
      onCompositionStart={() => {
        isComposingRef.current = true;
      }}
      onCompositionEnd={(e) => {
        isComposingRef.current = false;
        scheduleSearch(e.currentTarget.value);
      }}
      onChange={(e) => {
        // 注音等輸入法組字中不送出，等 compositionend 再處理
        if (isComposingRef.current) return;
        scheduleSearch(e.target.value);
      }}
    />
  );
}
