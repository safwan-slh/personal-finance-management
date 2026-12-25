import { z } from "zod";
import { AppError, ErrorCodes } from "@/lib/api-error";
import { isNonNegativeDecimal, isPositiveDecimal } from "@/lib/decimal";
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from "@/lib/pagination";

const DECIMAL_STRING_REGEX = /^-?\d{1,15}(\.\d{1,4})?$/;

export const uuidSchema = z.uuid("รูปแบบรหัสอ้างอิงไม่ถูกต้อง");

export const positiveAmountSchema = z
  .string()
  .trim()
  .regex(
    DECIMAL_STRING_REGEX,
    "รูปแบบจำนวนเงินไม่ถูกต้อง (รองรับทศนิยมสูงสุด 4 ตำแหน่ง)"
  )
  .refine(isPositiveDecimal, "จำนวนเงินต้องมากกว่า 0");

export const nonNegativeAmountSchema = z
  .string()
  .trim()
  .regex(
    DECIMAL_STRING_REGEX,
    "รูปแบบจำนวนเงินไม่ถูกต้อง (รองรับทศนิยมสูงสุด 4 ตำแหน่ง)"
  )
  .refine(isNonNegativeDecimal, "จำนวนเงินต้องไม่ติดลบ");

export const currencyCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/, "รหัสสกุลเงินต้องเป็นตัวอักษร 3 ตัว เช่น THB");

export const isoDateSchema = z
  .string()
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)), "รูปแบบวันที่ไม่ถูกต้อง");

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
  limit: z.coerce.number().int().min(1).max(MAX_LIMIT).default(DEFAULT_LIMIT),
});

export async function parseJsonBody<T extends z.ZodTypeAny>(
  request: Request,
  schema: T
): Promise<z.infer<T>> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new AppError(
      ErrorCodes.BAD_REQUEST,
      "รูปแบบข้อมูล JSON ไม่ถูกต้อง",
      400
    );
  }
  return schema.parse(raw);
}

export function parseSearchParams<T extends z.ZodTypeAny>(
  searchParams: URLSearchParams,
  schema: T
): z.infer<T> {
  const obj: Record<string, string> = {};
  searchParams.forEach((value, key) => {
    obj[key] = value;
  });
  return schema.parse(obj);
}
