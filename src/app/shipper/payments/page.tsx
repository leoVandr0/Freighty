import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { formatCurrency } from "@/lib/utils";

export const metadata = { title: "Payments" };

export default async function ShipperPaymentsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: payments } = await supabase
    .from("payments")
    .select(`id, amount, platform_fee, status, payment_reference, created_at,
      load:loads(title, pickup_city, dropoff_city)`)
    .eq("shipper_id", user!.id)
    .order("created_at", { ascending: false });

  const total = (payments ?? []).reduce((s, p) => s + Number(p.amount), 0);

  return (
    <>
      <DashboardHeader title="Payments" />
      <main className="p-6 space-y-5">
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Paid", value: formatCurrency(total) },
            { label: "Completed", value: (payments ?? []).filter((p) => p.status === "released").length },
            { label: "Pending", value: (payments ?? []).filter((p) => p.status === "held").length },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white border rounded-xl p-4">
              <div className="text-2xl font-bold">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border divide-y">
          {(payments ?? []).map((p) => (
            <div key={p.id} className="flex items-center justify-between px-5 py-3">
              <div>
                <div className="font-medium text-sm">{(p.load as unknown as { title: string } | null)?.title ?? "Payment"}</div>
                <div className="text-xs text-muted-foreground">{p.payment_reference ?? "No reference"}</div>
              </div>
              <div className="text-right">
                <div className="font-bold">{formatCurrency(Number(p.amount))}</div>
                <div className={`text-xs px-2 py-0.5 rounded-full inline-block ${
                  p.status === "released" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                }`}>{p.status}</div>
              </div>
            </div>
          ))}
          {(payments ?? []).length === 0 && (
            <div className="text-center py-10 text-muted-foreground text-sm">No payments yet</div>
          )}
        </div>
      </main>
    </>
  );
}
