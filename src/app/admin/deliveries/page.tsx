import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Badge } from "@/components/ui/badge";
import { getStatusColor } from "@/lib/utils";

export const metadata = { title: "Deliveries" };

export default async function AdminDeliveriesPage() {
  const supabase = await createClient();
  const { data: deliveries } = await supabase
    .from("deliveries")
    .select(`id, status, created_at,
      load:loads(title, pickup_city, dropoff_city),
      driver:drivers(profile:profiles(full_name))`)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <>
      <DashboardHeader title="All Deliveries" />
      <main className="p-6">
        <div className="space-y-3">
          {(deliveries ?? []).map((d) => (
            <div key={d.id} className="bg-white border rounded-xl p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="font-medium text-sm truncate">{(d.load as unknown as { title: string } | null)?.title}</div>
                <div className="text-xs text-muted-foreground">
                  {(d.load as unknown as { pickup_city: string; dropoff_city: string } | null)?.pickup_city} →{" "}
                  {(d.load as unknown as { pickup_city: string; dropoff_city: string } | null)?.dropoff_city}
                </div>
                <div className="text-xs text-muted-foreground">
                  Driver: {((d.driver as unknown as { profile: { full_name: string | null } | null } | null)?.profile)?.full_name ?? "—"}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge className={getStatusColor(d.status)}>{d.status.replace(/_/g, " ")}</Badge>
                <span className="text-xs text-muted-foreground">{new Date(d.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
          {(deliveries ?? []).length === 0 && (
            <div className="text-center py-12 text-muted-foreground">No deliveries yet</div>
          )}
        </div>
      </main>
    </>
  );
}
