import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="max-w-md space-y-4 rounded-xl border border-border bg-surface p-8 shadow-xs">
        <p className="text-sm font-semibold text-primary">404</p>
        <h1 className="text-2xl font-semibold text-foreground">
          ไม่พบหน้าที่คุณต้องการ
        </h1>
        <p className="text-sm text-muted-foreground">
          ลิงก์นี้อาจถูกย้าย ลบออก หรือไม่ถูกต้อง กรุณากลับไปที่หน้าหลัก
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            กลับหน้าหลัก
          </Link>
        </div>
      </div>
    </main>
  );
}
