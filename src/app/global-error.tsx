"use client";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="th">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] px-4 text-center text-[#0f172a]">
        <div className="max-w-md space-y-4 rounded-xl border border-[#e2e8f0] bg-white p-8 shadow-xs">
          <p className="text-sm font-semibold text-[#dc2626]">
            เกิดข้อผิดพลาดของระบบ
          </p>
          <h1 className="text-2xl font-semibold">
            ระบบไม่สามารถทำงานได้ชั่วคราว
          </h1>
          <p className="text-sm text-[#475569]">
            กรุณารีโหลดหน้าเว็บหรือลองใหม่อีกครั้ง
            {error.digest ? ` (รหัสอ้างอิง: ${error.digest})` : ""}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={reset}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#166534] px-4 py-2 text-sm font-medium text-white hover:bg-[#14532d]"
            >
              ลองใหม่อีกครั้ง
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
