"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      const response = await fetch("/api/v1/users/me", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation }),
      });
      const json = await response.json();

      if (!response.ok || !json.success) {
        toast.error(
          json.error?.message || "ไม่สามารถปิดบัญชีได้ กรุณาลองใหม่อีกครั้ง"
        );
        setIsDeleting(false);
        return;
      }

      toast.success("ปิดบัญชีเรียบร้อยแล้ว");
      setDialogOpen(false);
      router.push("/sign-in");
      router.refresh();
    } catch {
      toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง");
      setIsDeleting(false);
    }
  }

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <div className="flex items-center gap-2 text-destructive">
          <AlertTriangle className="size-5" aria-hidden="true" />
          <CardTitle className="text-destructive">ปิดบัญชีผู้ใช้งาน</CardTitle>
        </div>
        <CardDescription>
          เมื่อยืนยันปิดบัญชี ระบบจะยกเลิกการเข้าสู่ระบบทั้งหมดทันที
          และคุณจะไม่สามารถเข้าใช้งานบัญชีนี้ได้อีก
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="delete-confirmation">
            พิมพ์คำว่า <span className="font-semibold text-destructive">DELETE</span>{" "}
            เพื่อเปิดใช้งานปุ่มปิดบัญชี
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
            type="button"
            variant="destructive"
            disabled={isDeleting || confirmation !== "DELETE"}
            onClick={() => setDialogOpen(true)}
          >
            ปิดบัญชีผู้ใช้งาน
          </Button>
        </div>

        <ConfirmationDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="ยืนยันการปิดบัญชีถาวร?"
          description="บัญชีของคุณจะถูกปิดใช้งานและออกจากระบบทุกอุปกรณ์ทันที การดำเนินการนี้ไม่สามารถย้อนกลับได้"
          confirmLabel="ยืนยันปิดบัญชี"
          variant="destructive"
          isLoading={isDeleting}
          onConfirm={handleConfirmDelete}
        />
      </CardContent>
    </Card>
  );
}
