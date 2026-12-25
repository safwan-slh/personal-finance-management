import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("รูปแบบอีเมลไม่ถูกต้อง"));

export const passwordPolicySchema = z
  .string()
  .min(8, "รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร")
  .max(128, "รหัสผ่านต้องไม่เกิน 128 ตัวอักษร")
  .refine(
    (val) => /[A-Za-z]/.test(val) && /\d/.test(val),
    "รหัสผ่านต้องประกอบด้วยตัวอักษรและตัวเลขอย่างน้อยอย่างละ 1 ตัว"
  );

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "ชื่อ-นามสกุลต้องมีความยาวอย่างน้อย 2 ตัวอักษร")
      .max(100, "ชื่อ-นามสกุลต้องไม่เกิน 100 ตัวอักษร"),
    email: emailSchema,
    password: passwordPolicySchema,
    confirmPassword: z.string().min(1, "กรุณายืนยันรหัสผ่าน"),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: "กรุณายอมรับข้อกำหนดการใช้งานและนโยบายความเป็นส่วนตัว",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน",
  });

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "กรุณากรอกรหัสผ่าน"),
  rememberMe: z.boolean().optional(),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "ไม่พบโทเค็นสำหรับรีเซ็ตรหัสผ่าน"),
    newPassword: passwordPolicySchema,
    confirmPassword: z.string().min(1, "กรุณายืนยันรหัสผ่านใหม่"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "กรุณากรอกรหัสผ่านปัจจุบัน"),
    newPassword: passwordPolicySchema,
    confirmPassword: z.string().min(1, "กรุณายืนยันรหัสผ่านใหม่"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน",
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    path: ["newPassword"],
    message: "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม",
  });

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
