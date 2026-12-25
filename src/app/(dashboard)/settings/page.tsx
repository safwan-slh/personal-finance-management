import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { resolveCurrentUser } from "@/server/auth/session";
import {
  getUserPreferences,
  getUserProfile,
} from "@/server/services/user.service";
import { PageHeader } from "@/components/shared/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
      <PageHeader
        title="ตั้งค่าบัญชีและความปลอดภัย"
        description="จัดการข้อมูลส่วนตัว การตั้งค่าการแสดงผล และความปลอดภัยของบัญชีคุณ"
      />

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">ข้อมูลโปรไฟล์</TabsTrigger>
          <TabsTrigger value="preferences">การตั้งค่าบัญชี</TabsTrigger>
          <TabsTrigger value="security">ความปลอดภัย</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          <ProfileSettingsForm initialProfile={profile} />
        </TabsContent>

        <TabsContent value="preferences" className="space-y-4">
          <PreferencesSettingsForm initialPreferences={preferences} />
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <ChangePasswordForm />
          <DeleteAccountSection />
        </TabsContent>
      </Tabs>
    </div>
  );
}
