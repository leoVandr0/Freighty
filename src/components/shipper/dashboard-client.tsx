"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Package, Truck, CheckCircle2, Clock, Plus, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StaggerContainer, StaggerItem } from "@/components/animations/stagger-container";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, timeAgo, getStatusColor } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface Stats {
  totalLoads: number;
  activeDeliveries: number;
  completedDeliveries: number;
  openLoads: number;
}

export function ShipperDashboardClient({ stats, userId }: { stats: Stats; userId: string }) {
  const { data: recentLoads } = useQuery({
    queryKey: ["shipper-recent-loads", userId],
    queryFn: async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("loads")
        .select("id, title, status, pickup_city, dropoff_city, created_at, budget_max")
        .eq("shipper_id", userId)
        .order("created_at", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });

  const statCards = [
    { label: "Total Loads Posted", value: stats.totalLoads, icon: Package, color: "text-blue-600 bg-blue-50" },
    { label: "Active Deliveries", value: stats.activeDeliveries, icon: Truck, color: "text-brand-600 bg-brand-50" },
    { label: "Completed", value: stats.completedDeliveries, icon: CheckCircle2, color: "text-green-600 bg-green-50" },
    { label: "Awaiting Bids", value: stats.openLoads, icon: Clock, color: "text-purple-600 bg-purple-50" },
  ];

  return (
    <main className="p-6 space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-xl font-semibold">Good day 👋</h2>
          <p className="text-muted-foreground text-sm">Here's what's happening with your shipments.</p>
        </motion.div>
        <Button variant="brand" asChild>
          <Link href="/shipper/post-load">
            <Plus className="w-4 h-4" /> Post a Load
          </Link>
        </Button>
      </div>

      {/* Stats grid */}
      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <StaggerItem key={label}>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-2xl font-bold mb-0.5"
                >
                  {value}
                </motion.div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </CardContent>
            </Card>
          </StaggerItem>
        ))}
      </StaggerContainer>

      {/* Recent loads */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Recent Loads</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/shipper/my-loads">View all <ArrowRight className="w-3.5 h-3.5" /></Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {recentLoads && recentLoads.length > 0 ? (
            <div className="divide-y">
              {recentLoads.map((load, i) => (
                <motion.div
                  key={load.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4 text-gray-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-sm truncate">{load.title}</div>
                      <div className="text-xs text-muted-foreground">{load.pickup_city} → {load.dropoff_city}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge className={getStatusColor(load.status)}>{load.status}</Badge>
                    <span className="text-xs text-muted-foreground hidden sm:block">{timeAgo(load.created_at)}</span>
                    {load.budget_max && (
                      <span className="text-sm font-semibold text-brand-600">{formatCurrency(load.budget_max)}</span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Package className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm mb-4">No loads yet</p>
              <Button variant="brand" size="sm" asChild>
                <Link href="/shipper/post-load">Post your first load</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
