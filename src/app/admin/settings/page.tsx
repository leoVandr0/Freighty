import { DashboardHeader } from "@/components/layout/dashboard-header";

export const metadata = { title: "Admin Settings" };

export default function AdminSettingsPage() {
  return (
    <>
      <DashboardHeader title="Platform Settings" />
      <main className="p-6">
        <div className="bg-white border rounded-xl p-6 max-w-lg">
          <h3 className="font-semibold mb-4">Commission Settings</h3>
          <div className="space-y-3 text-sm text-muted-foreground">
            <div className="flex justify-between border-b pb-2">
              <span>Platform commission</span>
              <span className="font-medium text-foreground">10%</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span>Driver payout</span>
              <span className="font-medium text-foreground">90%</span>
            </div>
            <div className="flex justify-between">
              <span>Payment hold period</span>
              <span className="font-medium text-foreground">24 hours</span>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
