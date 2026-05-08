"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Package, Truck, DollarSign, AlertTriangle, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StaggerContainer, StaggerItem } from "@/components/animations/stagger-container";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, getStatusColor, timeAgo } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

interface Analytics {
  total_shippers: number;
  total_drivers: number;
  active_loads: number;
  active_deliveries: number;
  total_revenue: number;
  pending_kyc: number;
  open_disputes: number;
  deliveries_last_30d: number;
}

export interface KycEntry {
  id: string;
  profile_id: string;
  kyc_status: string;
  created_at: string;
  profile: { full_name: string | null; email: string } | null;
}

export function AdminOverviewClient({
  analytics,
  recentLoads,
  pendingKyc: initialPendingKyc,
}: {
  analytics: Analytics | null;
  recentLoads: { id: string; title: string; status: string; pickup_city: string; dropoff_city: string; created_at: string }[];
  pendingKyc: KycEntry[];
}) {
  const [pendingKyc, setPendingKyc] = useState<KycEntry[]>(initialPendingKyc);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleKyc = async (driverId: string, action: "approved" | "rejected") => {
    setProcessingId(driverId);
    const supabase = createClient();
    const { error } = await supabase
      .from("drivers")
      .update({ kyc_status: action, kyc_reviewed_at: new Date().toISOString() })
      .eq("id", driverId);

    if (!error) {
      setPendingKyc((prev) => prev.filter((k) => k.id !== driverId));
      toast({ title: `Driver ${action}`, description: `KYC has been ${action}.` });
    }
    setProcessingId(null);
  };

  const statCards = [
    { label: "Total Shippers", value: analytics?.total_shippers ?? 0, icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "Total Drivers", value: analytics?.total_drivers ?? 0, icon: Truck, color: "text-brand-600 bg-brand-50" },
    { label: "Active Loads", value: analytics?.active_loads ?? 0, icon: Package, color: "text-green-600 bg-green-50" },
    { label: "Revenue (Total)", value: analytics?.total_revenue ?? 0, icon: DollarSign, color: "text-purple-600 bg-purple-50", currency: true },
    { label: "Active Deliveries", value: analytics?.active_deliveries ?? 0, icon: Truck, color: "text-orange-600 bg-orange-50" },
    { label: "Pending KYC", value: analytics?.pending_kyc ?? 0, icon: Clock, color: "text-yellow-600 bg-yellow-50" },
    { label: "Open Disputes", value: analytics?.open_disputes ?? 0, icon: AlertTriangle, color: "text-red-600 bg-red-50" },
    { label: "Deliveries (30d)", value: analytics?.deliveries_last_30d ?? 0, icon: CheckCircle2, color: "text-teal-600 bg-teal-50" },
  ];

  return (
    <main className="p-6 space-y-6">
      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, currency }) => (
          <StaggerItem key={label}>
            <Card>
              <CardContent className="p-5">
                <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-2xl font-bold mb-0.5">
                  {currency ? formatCurrency(value) : value.toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </CardContent>
            </Card>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent loads */}
        <Card>
          <CardHeader><CardTitle className="text-base">Recent Loads</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {recentLoads.map((load, i) => (
                <motion.div
                  key={load.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ backgroundColor: "rgb(249 250 251)" }}
                  className="flex items-center justify-between px-5 py-3 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{load.title}</div>
                    <div className="text-xs text-muted-foreground">{load.pickup_city} → {load.dropoff_city}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge className={getStatusColor(load.status)}>{load.status}</Badge>
                    <span className="text-xs text-muted-foreground">{timeAgo(load.created_at)}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* KYC Review */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2">
            KYC Pending Review
            {pendingKyc.length > 0 && (
              <span className="w-5 h-5 bg-yellow-500 rounded-full text-white text-xs flex items-center justify-center font-bold">
                {pendingKyc.length}
              </span>
            )}
          </CardTitle></CardHeader>
          <CardContent className="p-0">
            {pendingKyc.length === 0 ? (
              <div className="text-center py-10">
                <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">All KYC reviews done</p>
              </div>
            ) : (
              <div className="divide-y">
                {pendingKyc.map((entry, i) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between px-5 py-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{entry.profile?.full_name ?? "Unknown"}</div>
                      <div className="text-xs text-muted-foreground truncate">{entry.profile?.email}</div>
                      <div className="text-xs text-muted-foreground">{timeAgo(entry.created_at)}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 border-red-200 hover:bg-red-50 h-7 px-2"
                        onClick={() => handleKyc(entry.id, "rejected")}
                        disabled={processingId === entry.id}
                      >
                        {processingId === entry.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-green-600 border-green-200 hover:bg-green-50 h-7 px-2"
                        onClick={() => handleKyc(entry.id, "approved")}
                        disabled={processingId === entry.id}
                      >
                        {processingId === entry.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
