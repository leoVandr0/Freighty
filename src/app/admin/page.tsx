import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { AdminOverviewClient, type KycEntry } from "@/components/admin/overview-client";

export const metadata = { title: "Admin Overview" };

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: analytics } = await supabase.from("admin_analytics").select("*").single();

  const { data: recentLoads } = await supabase
    .from("loads")
    .select("id, title, status, pickup_city, dropoff_city, created_at, shipper_id")
    .order("created_at", { ascending: false })
    .limit(8);

  const { data: pendingKyc } = await supabase
    .from("drivers")
    .select("id, profile_id, kyc_status, created_at, profile:profiles(full_name, email)")
    .eq("kyc_status", "pending")
    .limit(5);

  return (
    <>
      <DashboardHeader title="Admin Overview" />
      <AdminOverviewClient
        analytics={analytics}
        recentLoads={recentLoads ?? []}
        pendingKyc={(pendingKyc as unknown as KycEntry[]) ?? []}
      />
    </>
  );
}
