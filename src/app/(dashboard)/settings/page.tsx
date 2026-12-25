import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { resolveCurrentUser } from "@/server/auth/session";
import {
  getUserPreferences,
  getUserProfile,
} from "@/server/services/user.service";
import { ProfileSettingsForm } from "@/features/settings/components/ProfileSettingsForm";
import { PreferencesSettingsForm } from "@/features/settings/components/PreferencesSettingsForm";
import { ChangePasswordForm } from "@/features/settings/components/ChangePasswordForm";
import { DeleteAccountSection } from "@/features/settings/components/DeleteAccountSection";

export const metadata: Metadata = {
  title: "ตั้งค่าบัญชี",
};

export default async function SettingsPage() {
  const user = await resolveCurrentUser();
  if (!user || user.status !== "ACTIVE") {
    redirect("/sign-in");
  }

  const [profile, preferences] = await Promise.all([
    getUserProfile(user.id),
    getUserPreferences(user.id),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          ตั้งค่าบัญชีและความปลอดภัย
        </h1>
        <p className="text-sm text-muted-foreground">
          จัดการข้อมูลส่วนตัว การตั้งค่าการแสดงผล และความปลอดภัยของบัญชีคุณ
        </p>
      </div>

      <ProfileSettingsForm initialProfile={profile} />
      <PreferencesSettingsForm initialPreferences={preferences} />
      <ChangePasswordForm />
      <DeleteAccountSection />
    </div>
  );
}
