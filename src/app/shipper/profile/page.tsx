import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ProfileClient, type ProfileData } from "@/components/profile/profile-client";

export const metadata = { title: "Profile" };

export default async function ShipperProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/auth/login");

  return (
    <>
      <DashboardHeader title="Profile" />
      <ProfileClient profile={profile as ProfileData} />
    </>
  );
}
