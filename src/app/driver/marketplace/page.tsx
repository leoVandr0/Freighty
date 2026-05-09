import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MarketplaceClient } from "@/components/driver/marketplace-client";
import { redirect } from "next/navigation";

export const metadata = { title: "Load Marketplace" };

export default async function MarketplacePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: driver } = await supabase
    .from("drivers")
    .select("id, kyc_status")
    .eq("profile_id", user.id)
    .single();

  const { data: loads } = await supabase
    .from("loads")
    .select(`id, title, cargo_type, trailer_type, weight_kg, urgency, budget_max,
      pickup_address, pickup_city, pickup_state, pickup_date,
      dropoff_city, dropoff_state, distance_km, created_at,
      shipper_id, bids(id)`)
    .in("status", ["open", "bidding"])
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <>
      <DashboardHeader title="Find Loads" />
      <MarketplaceClient loads={loads ?? []} driver={driver} />
    </>
  );
}
