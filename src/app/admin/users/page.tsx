import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Badge } from "@/components/ui/badge";
import { getStatusColor } from "@/lib/utils";

export const metadata = { title: "Users" };

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <>
      <DashboardHeader title="User Management" />
      <main className="p-6">
        <div className="bg-white border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {["Name", "Email", "Role", "Verified", "Joined"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {(profiles ?? []).map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-medium">{p.full_name ?? "—"}</td>
                  <td className="px-5 py-3 text-muted-foreground">{p.email}</td>
                  <td className="px-5 py-3"><Badge variant="outline" className="capitalize">{p.role}</Badge></td>
                  <td className="px-5 py-3">
                    <Badge className={p.is_verified ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}>
                      {p.is_verified ? "Yes" : "No"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
