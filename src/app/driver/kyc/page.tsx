import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { KycForm } from "@/components/driver/kyc-form";

export const metadata = { title: "Driver Verification" };

export default async function KycPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: driver } = await supabase
    .from("drivers")
    .select("id, kyc_status, license_number, license_expiry, kyc_notes")
    .eq("profile_id", user!.id)
    .single();

  return (
    <>
      <DashboardHeader title="Identity Verification" />
      <main className="p-6 max-w-2xl mx-auto w-full">
        <KycForm driver={driver} userId={user!.id} />
      </main>
    </>
  );
}
