import { z } from "zod";
import { hexColorSchema, iconNameSchema } from "@/lib/validations/wallet";

export const categoryTypeSchema = z.enum(["INCOME", "EXPENSE"], {
  error: "ประเภทหมวดหมู่ต้องเป็น INCOME หรือ EXPENSE",
});

const booleanQuerySchema = z
  .enum(["true", "false"])
  .transform((val) => val === "true");

export const createCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "กรุณากรอกชื่อหมวดหมู่")
      .max(100, "ชื่อหมวดหมู่ต้องไม่เกิน 100 ตัวอักษร"),
    type: categoryTypeSchema,
    icon: iconNameSchema.nullable().optional(),
    color: hexColorSchema.nullable().optional(),
  })
  .strict();

export const updateCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "กรุณากรอกชื่อหมวดหมู่")
      .max(100, "ชื่อหมวดหมู่ต้องไม่เกิน 100 ตัวอักษร")
      .optional(),
    type: categoryTypeSchema.optional(),
    icon: iconNameSchema.nullable().optional(),
    color: hexColorSchema.nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "กรุณาระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 รายการ",
  });

export const listCategoriesQuerySchema = z.object({
  type: categoryTypeSchema.optional(),
  includeInactive: booleanQuerySchema.optional().default(false),
  search: z.string().trim().max(100).optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type ListCategoriesQuery = z.infer<typeof listCategoriesQuerySchema>;
