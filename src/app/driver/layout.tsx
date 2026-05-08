import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";

export default async function DriverLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const result = await supabase.from("profiles").select("role").eq("id", user.id).single();
  const profile = result.data as { role: string } | null;
  if (profile?.role === "shipper") redirect("/shipper");

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="driver" />
      <div className="flex-1 flex flex-col min-w-0">{children}</div>
    </div>
  );
}
