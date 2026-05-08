import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { EarningsClient, type Payment } from "@/components/driver/earnings-client";

export const metadata = { title: "My Earnings" };

export default async function EarningsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: driver } = await supabase
    .from("drivers")
    .select("id")
    .eq("profile_id", user!.id)
    .single();

  const { data: payments } = driver ? await supabase
    .from("payments")
    .select("id, amount, driver_payout, platform_fee, status, released_at, created_at, load:loads(title, pickup_city, dropoff_city)")
    .eq("driver_id", driver.id)
    .order("created_at", { ascending: false })
    .limit(30) : { data: [] };

  const typedPayments = (payments as unknown as Payment[]) ?? [];
  const total = typedPayments.filter((p) => p.status === "released").reduce((sum, p) => sum + Number(p.driver_payout), 0);
  const pending = typedPayments.filter((p) => p.status === "held").reduce((sum, p) => sum + Number(p.driver_payout), 0);

  return (
    <>
      <DashboardHeader title="Earnings" />
      <EarningsClient payments={typedPayments} total={total} pending={pending} />
    </>
  );
}
