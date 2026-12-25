"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { signInSchema, type SignInInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface SignInFormProps {
  callbackUrl?: string;
  googleEnabled?: boolean;
}

function mapSignInError(code?: string, message?: string): string {
  if (code === "INVALID_EMAIL_OR_PASSWORD" || code === "INVALID_CREDENTIALS") {
    return "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
  }
  if (code === "EMAIL_NOT_VERIFIED") {
    return "กรุณายืนยันอีเมลก่อนเข้าใช้งาน";
  }
  if (message?.includes("ระงับ") || code === "FORBIDDEN") {
    return "บัญชีนี้ถูกระงับหรือไม่สามารถใช้งานได้";
  }
  return "ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้ง";
}

export function SignInForm({
  callbackUrl = "/dashboard",
  googleEnabled = false,
}: SignInFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isSocialLoading, setIsSocialLoading] = React.useState(false);

  const safeCallbackUrl =
    callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")
      ? callbackUrl
      : "/dashboard";

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  async function onSubmit(values: SignInInput) {
    setServerError(null);
    try {
      const { error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      });

      if (error) {
        setServerError(mapSignInError(error.code, error.message));
        return;
      }

      toast.success("เข้าสู่ระบบเรียบร้อยแล้ว");
      router.push(safeCallbackUrl);
      router.refresh();
    } catch {
      setServerError("เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง");
    }
  }

  async function handleGoogleSignIn() {
    setServerError(null);
    setIsSocialLoading(true);
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: safeCallbackUrl,
      });
    } catch {
      setServerError("ไม่สามารถเข้าสู่ระบบด้วย Google ได้ กรุณาลองใหม่อีกครั้ง");
      setIsSocialLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="email">อีเมล</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          disabled={isSubmitting || isSocialLoading}
          {...register("email")}
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">รหัสผ่าน</Label>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-primary hover:underline"
          >
            ลืมรหัสผ่าน?
          </Link>
        </div>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="กรอกรหัสผ่านของคุณ"
            aria-invalid={Boolean(errors.password)}
            disabled={isSubmitting || isSocialLoading}
            className="pr-10"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
      </div>

      <Controller
        control={control}
        name="rememberMe"
        render={({ field }) => (
          <div className="flex items-center gap-2">
            <Checkbox
              id="rememberMe"
              checked={Boolean(field.value)}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              disabled={isSubmitting || isSocialLoading}
            />
            <Label
              htmlFor="rememberMe"
              className="cursor-pointer font-normal text-muted-foreground"
            >
              จดจำการเข้าสู่ระบบ
            </Label>
          </div>
        )}
      />

      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting || isSocialLoading}
      >
        {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
        เข้าสู่ระบบ
      </Button>

      {googleEnabled && (
        <>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">หรือ</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={isSubmitting || isSocialLoading}
            onClick={handleGoogleSignIn}
          >
            {isSocialLoading && (
              <Loader2 className="mr-2 size-4 animate-spin" />
            )}
            เข้าสู่ระบบด้วย Google
          </Button>
        </>
      )}

      <p className="pt-2 text-center text-sm text-muted-foreground">
        ยังไม่มีบัญชี?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-primary hover:underline"
        >
          สมัครสมาชิก
        </Link>
      </p>
    </form>
  );
}
