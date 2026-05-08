import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { KycShipperForm } from "@/components/kyc/kyc-shipper-form";

export const metadata = { title: "Identity Verification" };

export default async function ShipperKycPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, kyc_status, kyc_notes")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/auth/login");

  return (
    <>
      <DashboardHeader title="Identity Verification" />
      <main className="p-6 max-w-2xl mx-auto w-full">
        <KycShipperForm
          profileId={profile.id}
          kycStatus={(profile as { id: string; kyc_status?: string; kyc_notes?: string }).kyc_status ?? "not_submitted"}
          kycNotes={(profile as { id: string; kyc_status?: string; kyc_notes?: string }).kyc_notes}
        />
      </main>
    </>
  );
}
