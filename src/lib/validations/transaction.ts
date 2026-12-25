import { z } from "zod";
import { compareDecimal } from "@/lib/decimal";
import {
  isoDateSchema,
  nonNegativeAmountSchema,
  paginationQuerySchema,
  positiveAmountSchema,
  uuidSchema,
} from "@/lib/validations/common";

export const transactionTypeSchema = z.enum(["INCOME", "EXPENSE"], {
  error: "ประเภทธุรกรรมต้องเป็น INCOME หรือ EXPENSE",
});

export const idempotencyKeySchema = z
  .string()
  .trim()
  .min(1, "Idempotency-Key ต้องไม่เป็นค่าว่าง")
  .max(128, "Idempotency-Key ต้องไม่เกิน 128 ตัวอักษร");

const optionalNullableDescriptionSchema = z
  .string()
  .trim()
  .max(255, "คำอธิบายต้องไม่เกิน 255 ตัวอักษร")
  .nullable()
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    return value === "" ? null : value;
  });

const optionalNullableNoteSchema = z
  .string()
  .trim()
  .max(1000, "หมายเหตุต้องไม่เกิน 1,000 ตัวอักษร")
  .nullable()
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    return value === "" ? null : value;
  });

const optionalNullableCategoryIdSchema = z
  .union([uuidSchema, z.literal(""), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    return value === "" ? null : value;
  });

export const createTransactionSchema = z.object({
  type: transactionTypeSchema,
  amount: positiveAmountSchema,
  walletId: uuidSchema,
  categoryId: optionalNullableCategoryIdSchema,
  description: optionalNullableDescriptionSchema,
  note: optionalNullableNoteSchema,
  transactionDate: isoDateSchema,
});

export const updateTransactionSchema = z
  .object({
    type: z
      .never({
        error: "ไม่สามารถเปลี่ยนประเภทธุรกรรมผ่านการแก้ไขได้",
      })
      .optional(),
    amount: positiveAmountSchema.optional(),
    walletId: uuidSchema.optional(),
    categoryId: optionalNullableCategoryIdSchema,
    description: optionalNullableDescriptionSchema,
    note: optionalNullableNoteSchema,
    transactionDate: isoDateSchema.optional(),
  })
  .refine(
    (data) =>
      data.amount !== undefined ||
      data.walletId !== undefined ||
      data.categoryId !== undefined ||
      data.description !== undefined ||
      data.note !== undefined ||
      data.transactionDate !== undefined,
    {
      message: "กรุณาระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 รายการ",
    }
  );

export const transactionSortBySchema = z.enum([
  "transactionDate",
  "amount",
  "createdAt",
]);

export const sortOrderSchema = z.enum(["asc", "desc"]);

export const listTransactionsQuerySchema = paginationQuerySchema
  .extend({
    type: transactionTypeSchema.optional(),
    walletId: uuidSchema.optional(),
    categoryId: uuidSchema.optional(),
    startDate: isoDateSchema.optional(),
    endDate: isoDateSchema.optional(),
    minAmount: nonNegativeAmountSchema.optional(),
    maxAmount: nonNegativeAmountSchema.optional(),
    search: z
      .string()
      .trim()
      .max(100, "คำค้นหาต้องไม่เกิน 100 ตัวอักษร")
      .optional()
      .transform((value) => (value === "" ? undefined : value)),
    sortBy: transactionSortBySchema.default("transactionDate"),
    sortOrder: sortOrderSchema.default("desc"),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate).getTime() <= new Date(data.endDate).getTime();
      }
      return true;
    },
    {
      path: ["endDate"],
      message: "วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น",
    }
  )
  .refine(
    (data) => {
      if (data.minAmount !== undefined && data.maxAmount !== undefined) {
        return compareDecimal(data.minAmount, data.maxAmount) <= 0;
      }
      return true;
    },
    {
      path: ["maxAmount"],
      message: "จำนวนเงินสูงสุดต้องไม่น้อยกว่าจำนวนเงินขั้นต่ำ",
    }
  );

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type ListTransactionsQuery = z.infer<typeof listTransactionsQuerySchema>;
