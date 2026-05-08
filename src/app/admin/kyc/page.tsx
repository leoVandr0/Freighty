import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { AdminKycClient, type KycDriver, type KycShipper } from "@/components/admin/kyc-client";

export const metadata = { title: "KYC Review" };

export default async function AdminKycPage() {
  const supabase = await createClient();

  const [{ data: drivers }, { data: shippers }] = await Promise.all([
    supabase
      .from("drivers")
      .select(`id, kyc_status, license_number, license_url, id_document_url, selfie_url,
               truck_photo_urls, created_at, profile:profiles(full_name, email, phone)`)
      .in("kyc_status", ["pending", "rejected"])
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, selfie_url, kyc_status, kyc_notes, created_at")
      .eq("role", "shipper")
      .in("kyc_status", ["pending", "rejected"])
      .order("created_at", { ascending: false }),
  ]);

  return (
    <>
      <DashboardHeader title="KYC Review Queue" />
      <AdminKycClient
        drivers={(drivers as unknown as KycDriver[]) ?? []}
        shippers={(shippers as unknown as KycShipper[]) ?? []}
      />
    </>
  );
}
