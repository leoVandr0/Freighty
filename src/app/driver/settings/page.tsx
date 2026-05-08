import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ProfileSettingsClient } from "@/components/profile/settings-client";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Settings" };

export default async function DriverSettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user!.id).single();

  return (
    <>
      <DashboardHeader title="Settings" />
      <ProfileSettingsClient profile={profile} />
    </>
  );
}
