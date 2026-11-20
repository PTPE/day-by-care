'use client';

import { useEffect, useSyncExternalStore } from 'react';

type ToastState = {
  message: string;
  /** 每次顯示都遞增，同一句訊息連續出現時也會重新計時 */
  id: number;
};

const EMPTY_STATE: ToastState = { message: '', id: 0 };
const TOAST_DURATION_MS = 2500;

let state: ToastState = EMPTY_STATE;
const listeners = new Set<() => void>();

function setState(next: ToastState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => EMPTY_STATE;

/** 顯示一則短暫的操作結果提示（例如「已儲存」），可在任何 client 端程式呼叫 */
export function showToast(message: string) {
  setState({ message, id: state.id + 1 });
}

export default function Toaster() {
  const { message, id } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    if (!message) return undefined;

    const timer = setTimeout(
      () => setState({ message: '', id }),
      TOAST_DURATION_MS
    );
    return () => clearTimeout(timer);
  }, [message, id]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-5 lg:bottom-8"
    >
      {message && (
        <div
          key={id}
          className="flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-bold text-card-foreground shadow-lg animate-in fade-in slide-in-from-bottom-2"
        >
          <span className="icon-[material-symbols--check-circle-rounded] text-lg text-accent-strong" />
          {message}
        </div>
      )}
    </div>
  );
}
