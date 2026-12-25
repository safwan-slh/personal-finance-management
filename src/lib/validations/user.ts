import { z } from "zod";
import { currencyCodeSchema } from "@/lib/validations/common";

function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

const imageUrlSchema = z
  .union([
    z.null(),
    z.literal("").transform(() => null),
    z
      .string()
      .trim()
      .url("รูปแบบ URL รูปโปรไฟล์ไม่ถูกต้อง")
      .refine(
        (val) => val.startsWith("https://") || val.startsWith("http://"),
        "URL รูปโปรไฟล์ต้องขึ้นต้นด้วย http:// หรือ https://"
      ),
  ])
  .optional();

/**
 * Strictly allows updating only safe profile fields (`name`, `image`).
 * Unknown fields such as `role`, `status`, or `email` are rejected.
 */
export const updateProfileSchema = z
  .strictObject({
    name: z
      .string()
      .trim()
      .min(2, "ชื่อ-นามสกุลต้องมีความยาวอย่างน้อย 2 ตัวอักษร")
      .max(100, "ชื่อ-นามสกุลต้องไม่เกิน 100 ตัวอักษร")
      .optional(),
    image: imageUrlSchema,
  })
  .refine((data) => data.name !== undefined || data.image !== undefined, {
    message: "กรุณาระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 รายการ",
  });

export const notificationSettingsSchema = z.strictObject({
  budgetAlerts: z.boolean().optional(),
  billReminders: z.boolean().optional(),
  savingsUpdates: z.boolean().optional(),
  emailDigest: z.boolean().optional(),
});

export const updatePreferencesSchema = z.strictObject({
  language: z.enum(["th", "en"], {
    message: "ภาษาที่รองรับคือ th หรือ en",
  }).optional(),
  currency: currencyCodeSchema.optional(),
  timezone: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .refine(isValidTimeZone, "เขตเวลา (Timezone) ไม่ถูกต้อง")
    .optional(),
  dateFormat: z
    .enum(["DD/MM/YYYY", "YYYY-MM-DD", "MM/DD/YYYY"], {
      message: "รูปแบบวันที่ไม่ถูกต้อง",
    })
    .optional(),
  theme: z
    .enum(["LIGHT", "DARK", "SYSTEM"], {
      message: "ธีมที่รองรับคือ LIGHT, DARK หรือ SYSTEM",
    })
    .optional(),
  notificationSettings: notificationSettingsSchema.optional(),
});

export const deleteAccountSchema = z.strictObject({
  confirmation: z.literal("DELETE", {
    message: 'กรุณาพิมพ์ "DELETE" เพื่อยืนยันการปิดบัญชี',
  }),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
