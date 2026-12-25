"use client";

import { useEffect } from "react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("Application error boundary:", error.digest ?? error.message);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="max-w-md space-y-4 rounded-xl border border-border bg-surface p-8 shadow-xs">
        <p className="text-sm font-semibold text-destructive">เกิดข้อผิดพลาด</p>
        <h1 className="text-2xl font-semibold text-foreground">
          ไม่สามารถแสดงผลหน้านี้ได้ชั่วคราว
        </h1>
        <p className="text-sm text-muted-foreground">
          ระบบพบข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      </div>
    </main>
  );
}
