import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { AllDriversMap } from "@/components/map/all-drivers-map";

export const metadata = { title: "Live Map" };

export default async function ShipperMapPage() {
  const supabase = await createClient();
  const { data: drivers } = await supabase
    .from("drivers")
    .select("id, current_lat, current_lng, is_online, profile:profiles(full_name)")
    .eq("is_online", true)
    .not("current_lat", "is", null);

  return (
    <>
      <DashboardHeader title="Live Map" subtitle="All active drivers in real-time" />
      <AllDriversMap initialDrivers={drivers ?? []} />
    </>
  );
}
