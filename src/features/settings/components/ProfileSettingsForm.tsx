"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import type { UserProfileDto } from "@/server/services/user.service";
import { Badge } from "@/components/ui/badge";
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

const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "ชื่อ-นามสกุลต้องมีความยาวอย่างน้อย 2 ตัวอักษร")
    .max(100, "ชื่อ-นามสกุลต้องไม่เกิน 100 ตัวอักษร"),
  image: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === "" || val.startsWith("https://") || val.startsWith("http://"),
      "URL รูปโปรไฟล์ต้องขึ้นต้นด้วย http:// หรือ https://"
    ),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

interface ProfileSettingsFormProps {
  initialProfile: UserProfileDto;
}

export function ProfileSettingsForm({
  initialProfile,
}: ProfileSettingsFormProps) {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: initialProfile.name ?? "",
      image: initialProfile.image ?? "",
    },
  });

  async function onSubmit(values: ProfileFormValues) {
    try {
      const response = await fetch("/api/v1/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          image: values.image || null,
        }),
      });
      const json = await response.json();

      if (!response.ok || !json.success) {
        toast.error(json.error?.message || "ไม่สามารถบันทึกข้อมูลโปรไฟล์ได้");
        return;
      }

      toast.success("บันทึกข้อมูลโปรไฟล์เรียบร้อยแล้ว");
      router.refresh();
    } catch {
      toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง");
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1">
          <CardTitle>ข้อมูลโปรไฟล์</CardTitle>
          <CardDescription>
            จัดการชื่อที่แสดงและรูปโปรไฟล์ของคุณ อีเมลและสิทธิ์การใช้งานไม่สามารถแก้ไขได้จากหน้านี้
          </CardDescription>
        </div>
        <Badge variant={initialProfile.role === "ADMIN" ? "default" : "secondary"}>
          {initialProfile.role === "ADMIN" ? "ผู้ดูแลระบบ" : "สมาชิกทั่วไป"}
        </Badge>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="profile-email">อีเมล</Label>
            <Input
              id="profile-email"
              type="email"
              value={initialProfile.email}
              disabled
              readOnly
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-name">ชื่อ-นามสกุล</Label>
            <Input
              id="profile-name"
              type="text"
              aria-invalid={Boolean(errors.name)}
              disabled={isSubmitting}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-image">ลิงก์รูปโปรไฟล์ (ไม่บังคับ)</Label>
            <Input
              id="profile-image"
              type="url"
              placeholder="https://example.com/avatar.png"
              aria-invalid={Boolean(errors.image)}
              disabled={isSubmitting}
              {...register("image")}
            />
            {errors.image && (
              <p className="text-xs text-destructive">{errors.image.message}</p>
            )}
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting || !isDirty}>
              {isSubmitting && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}
              บันทึกโปรไฟล์
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
