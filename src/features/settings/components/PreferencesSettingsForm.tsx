"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import type { UserPreferencesDto } from "@/server/services/user.service";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const preferencesFormSchema = z.object({
  language: z.enum(["th", "en"]),
  currency: z.enum(["THB", "USD", "EUR", "JPY", "GBP", "SGD"]),
  timezone: z.string().min(1),
  dateFormat: z.enum(["DD/MM/YYYY", "YYYY-MM-DD", "MM/DD/YYYY"]),
  theme: z.enum(["LIGHT", "DARK", "SYSTEM"]),
});

type PreferencesFormValues = z.infer<typeof preferencesFormSchema>;

const TIMEZONE_OPTIONS = [
  { value: "Asia/Bangkok", label: "Asia/Bangkok (GMT+7)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (GMT+8)" },
  { value: "Asia/Tokyo", label: "Asia/Tokyo (GMT+9)" },
  { value: "UTC", label: "UTC (GMT+0)" },
];

const SELECT_CLASS =
  "flex h-10 w-full rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50";

interface PreferencesSettingsFormProps {
  initialPreferences: UserPreferencesDto;
}

export function PreferencesSettingsForm({
  initialPreferences,
}: PreferencesSettingsFormProps) {
  const router = useRouter();
  const [status, setStatus] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const defaultCurrency = ["THB", "USD", "EUR", "JPY", "GBP", "SGD"].includes(
    initialPreferences.currency
  )
    ? (initialPreferences.currency as PreferencesFormValues["currency"])
    : "THB";

  const defaultDateFormat = [
    "DD/MM/YYYY",
    "YYYY-MM-DD",
    "MM/DD/YYYY",
  ].includes(initialPreferences.dateFormat)
    ? (initialPreferences.dateFormat as PreferencesFormValues["dateFormat"])
    : "DD/MM/YYYY";

  const {
    register,
    handleSubmit,
    formState: { isSubmitting, isDirty },
  } = useForm<PreferencesFormValues>({
    resolver: zodResolver(preferencesFormSchema),
    defaultValues: {
      language: initialPreferences.language === "en" ? "en" : "th",
      currency: defaultCurrency,
      timezone: initialPreferences.timezone || "Asia/Bangkok",
      dateFormat: defaultDateFormat,
      theme: initialPreferences.theme,
    },
  });

  async function onSubmit(values: PreferencesFormValues) {
    setStatus(null);
    try {
      const response = await fetch("/api/v1/users/me/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await response.json();

      if (!response.ok || !json.success) {
        setStatus({
          type: "error",
          message: json.error?.message || "ไม่สามารถบันทึกการตั้งค่าได้",
        });
        return;
      }

      setStatus({
        type: "success",
        message: "บันทึกการตั้งค่าบัญชีเรียบร้อยแล้ว",
      });
      router.refresh();
    } catch {
      setStatus({
        type: "error",
        message: "เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง",
      });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>การตั้งค่าบัญชีและการแสดงผล</CardTitle>
        <CardDescription>
          กำหนดสกุลเงินหลัก เขตเวลา ภาษา รูปแบบวันที่ และธีมของระบบ
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {status && (
            <Alert
              variant={status.type === "error" ? "destructive" : "success"}
            >
              {status.message}
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="pref-language">ภาษา</Label>
              <select
                id="pref-language"
                className={SELECT_CLASS}
                disabled={isSubmitting}
                {...register("language")}
              >
                <option value="th">ไทย (TH)</option>
                <option value="en">English (EN)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pref-currency">สกุลเงินหลัก</Label>
              <select
                id="pref-currency"
                className={SELECT_CLASS}
                disabled={isSubmitting}
                {...register("currency")}
              >
                <option value="THB">THB — บาทไทย (฿)</option>
                <option value="USD">USD — ดอลลาร์สหรัฐ ($)</option>
                <option value="EUR">EUR — ยูโร (€)</option>
                <option value="JPY">JPY — เยนญี่ปุ่น (¥)</option>
                <option value="GBP">GBP — ปอนด์อังกฤษ (£)</option>
                <option value="SGD">SGD — ดอลลาร์สิงคโปร์ (S$)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pref-timezone">เขตเวลา (Timezone)</Label>
              <select
                id="pref-timezone"
                className={SELECT_CLASS}
                disabled={isSubmitting}
                {...register("timezone")}
              >
                {TIMEZONE_OPTIONS.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pref-date-format">รูปแบบวันที่</Label>
              <select
                id="pref-date-format"
                className={SELECT_CLASS}
                disabled={isSubmitting}
                {...register("dateFormat")}
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY (25/12/2026)</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD (2026-12-25)</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY (12/25/2026)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pref-theme">ธีมการแสดงผล</Label>
              <select
                id="pref-theme"
                className={SELECT_CLASS}
                disabled={isSubmitting}
                {...register("theme")}
              >
                <option value="SYSTEM">ตามระบบ (System)</option>
                <option value="LIGHT">สว่าง (Light)</option>
                <option value="DARK">มืด (Dark)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting || !isDirty}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              บันทึกการตั้งค่า
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
