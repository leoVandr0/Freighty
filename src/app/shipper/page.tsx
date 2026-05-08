import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ShipperDashboardClient } from "@/components/shipper/dashboard-client";

export const metadata = { title: "Shipper Dashboard" };

export default async function ShipperDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [loadsResult, deliveriesResult] = await Promise.all([
    supabase.from("loads").select("id, status").eq("shipper_id", user!.id),
    supabase.from("deliveries").select("id, status").eq("shipper_id", user!.id),
  ]);

  const stats = {
    totalLoads: loadsResult.data?.length ?? 0,
    activeDeliveries: deliveriesResult.data?.filter((d) => d.status === "in_transit").length ?? 0,
    completedDeliveries: deliveriesResult.data?.filter((d) => d.status === "delivered").length ?? 0,
    openLoads: loadsResult.data?.filter((l) => l.status === "open" || l.status === "bidding").length ?? 0,
  };

  return (
    <>
      <DashboardHeader title="Dashboard" />
      <ShipperDashboardClient stats={stats} userId={user!.id} />
    </>
  );
}
