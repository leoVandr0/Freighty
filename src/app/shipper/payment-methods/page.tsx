import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { PaymentMethodsClient, type PaymentMethod } from "@/components/payment/payment-methods-client";

export const metadata = { title: "Payment Methods" };

export default async function ShipperPaymentMethodsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: methods } = await supabase
    .from("payment_methods")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <>
      <DashboardHeader title="Payment Methods" />
      <PaymentMethodsClient methods={(methods ?? []) as PaymentMethod[]} userId={user.id} />
    </>
  );
}
