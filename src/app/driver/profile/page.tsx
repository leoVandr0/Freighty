import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ProfileClient, type ProfileData, type DriverStats } from "@/components/profile/profile-client";

export const metadata = { title: "Profile" };

export default async function DriverProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const [{ data: profile }, { data: driver }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("drivers")
      .select("kyc_status, rating, total_trips, total_earnings")
      .eq("profile_id", user.id)
      .single(),
  ]);

  if (!profile) redirect("/auth/login");

  return (
    <>
      <DashboardHeader title="Profile" />
      <ProfileClient
        profile={profile as ProfileData}
        driverStats={driver as DriverStats | null}
      />
    </>
  );
}
