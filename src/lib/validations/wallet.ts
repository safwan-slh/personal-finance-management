import { z } from "zod";
import {
  currencyCodeSchema,
  isoDateSchema,
  nonNegativeAmountSchema,
  paginationQuerySchema,
} from "@/lib/validations/common";

export const walletTypeSchema = z.enum(
  ["CASH", "BANK", "E_WALLET", "CREDIT_CARD", "OTHER"],
  {
    error: "ประเภทกระเป๋าเงินไม่ถูกต้อง",
  }
);

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, "รูปแบบสีต้องเป็นรหัส Hex เช่น #166534");

export const iconNameSchema = z
  .string()
  .trim()
  .min(1, "กรุณาระบุชื่อไอคอน")
  .max(50, "ชื่อไอคอนยาวเกินกำหนด")
  .regex(/^[a-z0-9-]+$/, "รูปแบบชื่อไอคอนไม่ถูกต้อง");

const booleanQuerySchema = z
  .enum(["true", "false"])
  .transform((val) => val === "true");

export const createWalletSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "กรุณากรอกชื่อกระเป๋าเงิน")
      .max(100, "ชื่อกระเป๋าเงินต้องไม่เกิน 100 ตัวอักษร"),
    type: walletTypeSchema,
    currency: currencyCodeSchema.default("THB"),
    openingBalance: nonNegativeAmountSchema.default("0.00"),
    color: hexColorSchema.nullable().optional(),
    icon: iconNameSchema.nullable().optional(),
    isDefault: z.boolean().optional(),
  })
  .strict();

export const updateWalletSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "กรุณากรอกชื่อกระเป๋าเงิน")
      .max(100, "ชื่อกระเป๋าเงินต้องไม่เกิน 100 ตัวอักษร")
      .optional(),
    type: walletTypeSchema.optional(),
    currency: currencyCodeSchema.optional(),
    openingBalance: nonNegativeAmountSchema.optional(),
    color: hexColorSchema.nullable().optional(),
    icon: iconNameSchema.nullable().optional(),
    isDefault: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "กรุณาระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 รายการ",
  });

export const listWalletsQuerySchema = z.object({
  includeInactive: booleanQuerySchema.optional().default(false),
  type: walletTypeSchema.optional(),
  search: z.string().trim().max(100).optional(),
});

export const listWalletTransactionsQuerySchema = paginationQuerySchema.extend({
  type: z.enum(["INCOME", "EXPENSE"]).optional(),
  from: isoDateSchema.optional(),
  to: isoDateSchema.optional(),
});

export type CreateWalletInput = z.infer<typeof createWalletSchema>;
export type UpdateWalletInput = z.infer<typeof updateWalletSchema>;
export type ListWalletsQuery = z.infer<typeof listWalletsQuerySchema>;
export type ListWalletTransactionsQuery = z.infer<
  typeof listWalletTransactionsQuerySchema
>;
