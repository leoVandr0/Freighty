import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MyLoadsClient } from "@/components/shipper/my-loads-client";

export const metadata = { title: "My Loads" };

export default async function MyLoadsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: loads } = await supabase
    .from("loads")
    .select(`id, title, status, cargo_type, weight_kg, pickup_city, dropoff_city,
      pickup_date, budget_max, final_price, created_at,
      bids(id, status)`)
    .eq("shipper_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <>
      <DashboardHeader title="My Loads" />
      <MyLoadsClient loads={loads ?? []} userId={user!.id} />
    </>
  );
}
