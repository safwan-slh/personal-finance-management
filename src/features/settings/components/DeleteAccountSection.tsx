"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function DeleteAccountSection() {
  const router = useRouter();
  const [confirmation, setConfirmation] = React.useState("");
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleDeleteAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (confirmation !== "DELETE") {
      setError('กรุณาพิมพ์ "DELETE" เพื่อยืนยันการปิดบัญชี');
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch("/api/v1/users/me", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation }),
      });
      const json = await response.json();

      if (!response.ok || !json.success) {
        setError(json.error?.message || "ไม่สามารถปิดบัญชีได้ กรุณาลองใหม่อีกครั้ง");
        setIsDeleting(false);
        return;
      }

      router.push("/sign-in");
      router.refresh();
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง");
      setIsDeleting(false);
    }
  }

  return (
    <Card className="border-expense/30">
      <CardHeader>
        <div className="flex items-center gap-2 text-expense">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          <CardTitle className="text-expense">ปิดบัญชีผู้ใช้งาน</CardTitle>
        </div>
        <CardDescription>
          เมื่อยืนยันปิดบัญชี ระบบจะยกเลิกการเข้าสู่ระบบทั้งหมดทันที
          และคุณจะไม่สามารถเข้าใช้งานบัญชีนี้ได้อีก
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleDeleteAccount} className="space-y-4">
          {error && <Alert variant="destructive">{error}</Alert>}

          <div className="space-y-1.5">
            <Label htmlFor="delete-confirmation">
              พิมพ์คำว่า <span className="font-semibold text-expense">DELETE</span>{" "}
              เพื่อยืนยัน
            </Label>
            <Input
              id="delete-confirmation"
              type="text"
              placeholder="DELETE"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              disabled={isDeleting}
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="destructive"
              disabled={isDeleting || confirmation !== "DELETE"}
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              ยืนยันการปิดบัญชี
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
