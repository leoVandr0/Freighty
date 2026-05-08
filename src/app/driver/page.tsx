import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { DriverDashboardClient } from "@/components/driver/dashboard-client";

export const metadata = { title: "Driver Dashboard" };

export default async function DriverDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [earningsView, driverResult, bidsResult] = await Promise.all([
    supabase.from("driver_earnings").select("*").eq("profile_id", user!.id).single(),
    supabase.from("drivers").select("*").eq("profile_id", user!.id).single(),
    supabase.from("bids").select("id, status").eq("driver_id",
      (await supabase.from("drivers").select("id").eq("profile_id", user!.id).single()).data?.id ?? ""
    ),
  ]);

  return (
    <>
      <DashboardHeader title="Driver Dashboard" />
      <DriverDashboardClient
        earnings={earningsView.data}
        driver={driverResult.data}
        bidStats={{
          total: bidsResult.data?.length ?? 0,
          pending: bidsResult.data?.filter((b) => b.status === "pending").length ?? 0,
          accepted: bidsResult.data?.filter((b) => b.status === "accepted").length ?? 0,
        }}
        userId={user!.id}
      />
    </>
  );
}
