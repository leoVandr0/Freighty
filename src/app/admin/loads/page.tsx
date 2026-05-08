import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Badge } from "@/components/ui/badge";
import { getStatusColor, formatCurrency } from "@/lib/utils";

export const metadata = { title: "Loads" };

export default async function AdminLoadsPage() {
  const supabase = await createClient();
  const { data: loads } = await supabase
    .from("loads")
    .select("id, title, status, pickup_city, dropoff_city, weight_kg, budget_max, created_at, shipper_id")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <>
      <DashboardHeader title="All Loads" />
      <main className="p-6">
        <div className="bg-white border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {["Title", "Route", "Weight", "Budget", "Status", "Date"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {(loads ?? []).map((l) => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium max-w-48 truncate">{l.title}</td>
                  <td className="px-5 py-3 text-muted-foreground">{l.pickup_city} → {l.dropoff_city}</td>
                  <td className="px-5 py-3">{l.weight_kg.toLocaleString()}kg</td>
                  <td className="px-5 py-3">{l.budget_max ? formatCurrency(l.budget_max) : "—"}</td>
                  <td className="px-5 py-3"><Badge className={getStatusColor(l.status)}>{l.status}</Badge></td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{new Date(l.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
