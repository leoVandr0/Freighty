import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { redirect } from "next/navigation";

export const metadata = { title: "My Bids" };

export default async function MyBidsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: driver } = await supabase.from("drivers").select("id").eq("profile_id", user.id).single();

  const { data: bids } = driver
    ? await supabase
        .from("bids")
        .select(`id, amount, status, eta_hours, created_at, message,
          load:loads(id, title, status, pickup_city, dropoff_city, budget_max, shipper_id)`)
        .eq("driver_id", driver.id)
        .order("created_at", { ascending: false })
    : { data: [] };

  return (
    <>
      <DashboardHeader title="My Bids" />
      <main className="p-6">
        <div className="space-y-3">
          {(bids ?? []).length === 0 && (
            <div className="text-center py-16 text-muted-foreground">No bids placed yet.</div>
          )}
          {(bids ?? []).map((bid) => (
            <div key={bid.id} className="bg-white border rounded-xl p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="font-semibold truncate">{(bid.load as unknown as { title: string } | null)?.title}</div>
                <div className="text-xs text-muted-foreground">
                  {(bid.load as unknown as { pickup_city: string; dropoff_city: string } | null)?.pickup_city} →{" "}
                  {(bid.load as unknown as { pickup_city: string; dropoff_city: string } | null)?.dropoff_city}
                </div>
                {bid.message && <div className="text-xs text-muted-foreground mt-0.5 italic">&ldquo;{bid.message}&rdquo;</div>}
              </div>
              <div className="text-right shrink-0">
                <div className="font-bold text-brand-600">${Number(bid.amount).toLocaleString()}</div>
                <div className={`text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block ${
                  bid.status === "accepted" ? "bg-green-100 text-green-700" :
                  bid.status === "rejected" ? "bg-red-100 text-red-700" :
                  "bg-yellow-100 text-yellow-700"
                }`}>
                  {bid.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
