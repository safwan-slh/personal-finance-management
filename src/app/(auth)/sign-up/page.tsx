import type { Metadata } from "next";
import { SignUpForm } from "@/features/auth/components/SignUpForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "สมัครสมาชิก",
};

export default function SignUpPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle>สร้างบัญชีใหม่</CardTitle>
        <CardDescription>
          เริ่มต้นวางแผนและติดตามการเงินส่วนบุคคลของคุณได้ฟรี
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SignUpForm />
      </CardContent>
    </Card>
  );
}
