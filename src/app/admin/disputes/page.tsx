import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Badge } from "@/components/ui/badge";
import { getStatusColor } from "@/lib/utils";

export const metadata = { title: "Disputes" };

export default async function AdminDisputesPage() {
  const supabase = await createClient();
  const { data: disputes } = await supabase
    .from("disputes")
    .select(`id, reason, status, created_at,
      raised_by:profiles!disputes_raised_by_id_fkey(full_name),
      against:profiles!disputes_against_id_fkey(full_name)`)
    .order("created_at", { ascending: false });

  return (
    <>
      <DashboardHeader title="Disputes" />
      <main className="p-6">
        <div className="space-y-3">
          {(disputes ?? []).length === 0 && <div className="text-center py-12 text-muted-foreground">No disputes</div>}
          {(disputes ?? []).map((d) => (
            <div key={d.id} className="bg-white border rounded-xl p-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-sm">{d.reason}</div>
                <div className="text-xs text-muted-foreground">
                  {(d.raised_by as unknown as { full_name: string | null } | null)?.full_name} vs {(d.against as unknown as { full_name: string | null } | null)?.full_name}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge className={getStatusColor(d.status)}>{d.status}</Badge>
                <span className="text-xs text-muted-foreground">{new Date(d.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
