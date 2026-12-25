import { z } from "zod";
import {
  isoDateSchema,
  paginationQuerySchema,
  positiveAmountSchema,
  uuidSchema,
} from "@/lib/validations/common";
import { sortOrderSchema } from "@/lib/validations/transaction";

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

export const createTransferSchema = z
  .object({
    fromWalletId: uuidSchema,
    toWalletId: uuidSchema,
    amount: positiveAmountSchema,
    description: optionalNullableDescriptionSchema,
    transferDate: isoDateSchema,
  })
  .refine((data) => data.fromWalletId !== data.toWalletId, {
    path: ["toWalletId"],
    message: "กระเป๋าเงินต้นทางและปลายทางต้องไม่ซ้ำกัน",
  });

export const transferSortBySchema = z.enum([
  "transferDate",
  "amount",
  "createdAt",
]);

export const listTransfersQuerySchema = paginationQuerySchema
  .extend({
    walletId: uuidSchema.optional(),
    fromWalletId: uuidSchema.optional(),
    toWalletId: uuidSchema.optional(),
    startDate: isoDateSchema.optional(),
    endDate: isoDateSchema.optional(),
    search: z
      .string()
      .trim()
      .max(100, "คำค้นหาต้องไม่เกิน 100 ตัวอักษร")
      .optional()
      .transform((value) => (value === "" ? undefined : value)),
    sortBy: transferSortBySchema.default("transferDate"),
    sortOrder: sortOrderSchema.default("desc"),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return (
          new Date(data.startDate).getTime() <= new Date(data.endDate).getTime()
        );
      }
      return true;
    },
    {
      path: ["endDate"],
      message: "วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น",
    }
  );

export type CreateTransferInput = z.infer<typeof createTransferSchema>;
export type ListTransfersQuery = z.infer<typeof listTransfersQuerySchema>;
