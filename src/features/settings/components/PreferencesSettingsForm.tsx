"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { z } from "zod";
import type { UserPreferencesDto } from "@/server/services/user.service";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

interface PreferencesSettingsFormProps {
  initialPreferences: UserPreferencesDto;
}

export function PreferencesSettingsForm({
  initialPreferences,
}: PreferencesSettingsFormProps) {
  const router = useRouter();
  const { setTheme } = useTheme();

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
    control,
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
    try {
      const response = await fetch("/api/v1/users/me/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await response.json();

      if (!response.ok || !json.success) {
        toast.error(json.error?.message || "ไม่สามารถบันทึกการตั้งค่าได้");
        return;
      }

      setTheme(values.theme.toLowerCase());
      toast.success("บันทึกการตั้งค่าบัญชีเรียบร้อยแล้ว");
      router.refresh();
    } catch {
      toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง");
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
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              control={control}
              name="language"
              render={({ field }) => (
                <div className="space-y-1.5">
                  <Label htmlFor="pref-language">ภาษา</Label>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="pref-language" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="th">ไทย (TH)</SelectItem>
                      <SelectItem value="en">English (EN)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            />

            <Controller
              control={control}
              name="currency"
              render={({ field }) => (
                <div className="space-y-1.5">
                  <Label htmlFor="pref-currency">สกุลเงินหลัก</Label>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="pref-currency" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="THB">THB — บาทไทย (฿)</SelectItem>
                      <SelectItem value="USD">USD — ดอลลาร์สหรัฐ ($)</SelectItem>
                      <SelectItem value="EUR">EUR — ยูโร (€)</SelectItem>
                      <SelectItem value="JPY">JPY — เยนญี่ปุ่น (¥)</SelectItem>
                      <SelectItem value="GBP">GBP — ปอนด์อังกฤษ (£)</SelectItem>
                      <SelectItem value="SGD">SGD — ดอลลาร์สิงคโปร์ (S$)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            />

            <Controller
              control={control}
              name="timezone"
              render={({ field }) => (
                <div className="space-y-1.5">
                  <Label htmlFor="pref-timezone">เขตเวลา (Timezone)</Label>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="pref-timezone" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONE_OPTIONS.map((tz) => (
                        <SelectItem key={tz.value} value={tz.value}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            />

            <Controller
              control={control}
              name="dateFormat"
              render={({ field }) => (
                <div className="space-y-1.5">
                  <Label htmlFor="pref-date-format">รูปแบบวันที่</Label>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="pref-date-format" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD/MM/YYYY">
                        DD/MM/YYYY (25/12/2026)
                      </SelectItem>
                      <SelectItem value="YYYY-MM-DD">
                        YYYY-MM-DD (2026-12-25)
                      </SelectItem>
                      <SelectItem value="MM/DD/YYYY">
                        MM/DD/YYYY (12/25/2026)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            />

            <Controller
              control={control}
              name="theme"
              render={({ field }) => (
                <div className="space-y-1.5">
                  <Label htmlFor="pref-theme">ธีมการแสดงผล</Label>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="pref-theme" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SYSTEM">ตามระบบ (System)</SelectItem>
                      <SelectItem value="LIGHT">โหมดสว่าง (Light)</SelectItem>
                      <SelectItem value="DARK">โหมดมืด (Dark)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting || !isDirty}>
              {isSubmitting && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}
              บันทึกการตั้งค่า
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
