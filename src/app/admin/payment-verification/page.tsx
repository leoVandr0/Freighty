import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import {
  AdminPaymentVerificationClient,
  type PendingPaymentMethod,
} from "@/components/admin/payment-verification-client";

export const metadata = { title: "Payment Verification" };

export default async function AdminPaymentVerificationPage() {
  const supabase = await createClient();

  const { data: methods } = await supabase
    .from("payment_methods")
    .select("*, profile:profiles(full_name, email, role, kyc_status)")
    .eq("verification_status", "pending")
    .order("created_at", { ascending: false });

  return (
    <>
      <DashboardHeader title="Payment Verification Queue" />
      <AdminPaymentVerificationClient
        methods={(methods as unknown as PendingPaymentMethod[]) ?? []}
      />
    </>
  );
}
