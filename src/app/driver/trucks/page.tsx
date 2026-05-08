import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { TrucksClient } from "@/components/driver/trucks-client";

export const metadata = { title: "My Trucks" };

export default async function TrucksPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: driver } = await supabase
    .from("drivers")
    .select("id")
    .eq("profile_id", user!.id)
    .single();

  const { data: trucks } = driver
    ? await supabase
        .from("trucks")
        .select("*")
        .eq("driver_id", driver.id)
        .order("created_at", { ascending: false })
    : { data: [] };

  return (
    <>
      <DashboardHeader title="My Trucks" />
      <TrucksClient trucks={trucks ?? []} driverId={driver?.id ?? null} />
    </>
  );
}
