import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { formatCurrency } from "@/lib/utils";
import { BarChart3 } from "lucide-react";

export const metadata = { title: "Analytics" };

interface Analytics {
  total_shippers: number; total_drivers: number; active_loads: number;
  active_deliveries: number; total_revenue: number; pending_kyc: number;
  open_disputes: number; deliveries_last_30d: number;
}

export default async function AdminAnalyticsPage() {
  const supabase = await createClient();
  const result = await supabase.from("admin_analytics").select("*").single();
  const analytics = result.data as Analytics | null;

  const cards = [
    { label: "Total Shippers", value: analytics?.total_shippers ?? 0 },
    { label: "Total Drivers", value: analytics?.total_drivers ?? 0 },
    { label: "Active Loads", value: analytics?.active_loads ?? 0 },
    { label: "Active Deliveries", value: analytics?.active_deliveries ?? 0 },
    { label: "Platform Revenue", value: formatCurrency(analytics?.total_revenue ?? 0) },
    { label: "Pending KYC", value: analytics?.pending_kyc ?? 0 },
    { label: "Open Disputes", value: analytics?.open_disputes ?? 0 },
    { label: "Deliveries (30d)", value: analytics?.deliveries_last_30d ?? 0 },
  ];

  return (
    <>
      <DashboardHeader title="Analytics" />
      <main className="p-6 space-y-6">
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <BarChart3 className="w-4 h-4" />
          Live platform metrics
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map(({ label, value }) => (
            <div key={label} className="bg-white border rounded-xl p-5">
              <div className="text-2xl font-bold mb-0.5">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
