import type { Metadata } from "next";
import { isGoogleOAuthEnabled } from "@/lib/auth";
import { SignInForm } from "@/features/auth/components/SignInForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "เข้าสู่ระบบ",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle>เข้าสู่ระบบ</CardTitle>
        <CardDescription>
          เข้าสู่ระบบเพื่อจัดการรายรับ-รายจ่ายและงบประมาณของคุณ
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SignInForm
          callbackUrl={callbackUrl}
          googleEnabled={isGoogleOAuthEnabled}
        />
      </CardContent>
    </Card>
  );
}
