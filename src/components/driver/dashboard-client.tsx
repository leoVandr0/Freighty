"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { BarChart3, CheckCircle2, Clock, Search, Star, Truck, TrendingUp, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StaggerContainer, StaggerItem } from "@/components/animations/stagger-container";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

interface EarningsData {
  total_trips: number;
  total_earned: number;
  earned_last_7d: number;
  earned_last_30d: number;
  rating: number;
  is_online: boolean;
}

interface DriverData {
  id: string;
  is_online: boolean;
  kyc_status: string;
  rating: number;
  total_trips: number;
}

interface BidStats { total: number; pending: number; accepted: number; }

function AnimatedNumber({ value, prefix = "", decimal = false }: { value: number; prefix?: string; decimal?: boolean }) {
  const [current, setCurrent] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView || value === 0) { setCurrent(value); return; }
    const duration = 1400;
    const start = Date.now();
    const tick = () => {
      const p = Math.min((Date.now() - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCurrent(eased * value);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, value]);

  return <span ref={ref}>{prefix}{decimal ? current.toFixed(1) : Math.round(current).toLocaleString()}</span>;
}

export function DriverDashboardClient({
  earnings, driver, bidStats, userId,
}: {
  earnings: EarningsData | null;
  driver: DriverData | null;
  bidStats: BidStats;
  userId: string;
}) {
  const [isOnline, setIsOnline] = useState(driver?.is_online ?? false);
  const [togglingOnline, setTogglingOnline] = useState(false);

  const toggleOnline = async () => {
    if (!driver?.id) return;
    setTogglingOnline(true);
    const supabase = createClient();
    const next = !isOnline;
    const { error } = await supabase
      .from("drivers")
      .update({ is_online: next, last_location_at: next ? new Date().toISOString() : null })
      .eq("id", driver.id);

    if (!error) {
      setIsOnline(next);
      toast({ title: next ? "You're online!" : "You're offline", description: next ? "Loads are now visible to you." : "You won't receive new loads." });
    }
    setTogglingOnline(false);
  };

  const statCards = [
    { label: "Total Earned", value: earnings?.total_earned ?? 0, icon: BarChart3, color: "text-green-600 bg-green-50", prefix: "$", format: "currency" },
    { label: "This Month", value: earnings?.earned_last_30d ?? 0, icon: TrendingUp, color: "text-blue-600 bg-blue-50", prefix: "$", format: "currency" },
    { label: "Total Trips", value: earnings?.total_trips ?? 0, icon: Truck, color: "text-brand-600 bg-brand-50", prefix: "", format: "number" },
    { label: "Avg. Rating", value: earnings?.rating ?? 0, icon: Star, color: "text-yellow-600 bg-yellow-50", prefix: "", format: "decimal" },
  ];

  return (
    <main className="p-6 space-y-6">
      {/* Online/Offline toggle + KYC warning */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Welcome back 👋</h2>
          <p className="text-muted-foreground text-sm">
            {isOnline ? "You're visible to shippers" : "Go online to start receiving loads"}
          </p>
        </div>

        <motion.button
          onClick={toggleOnline}
          disabled={togglingOnline || driver?.kyc_status !== "approved"}
          whileTap={{ scale: 0.97 }}
          className={`relative flex items-center gap-3 px-5 py-2.5 rounded-full font-medium text-sm transition-colors ${
            isOnline
              ? "bg-green-500 text-white shadow-lg shadow-green-500/30"
              : "bg-gray-200 text-gray-600 hover:bg-gray-300"
          }`}
        >
          <motion.span
            animate={{ scale: isOnline ? [1, 1.4, 1] : 1 }}
            transition={{ duration: 1.5, repeat: isOnline ? Infinity : 0 }}
            className={`w-2.5 h-2.5 rounded-full ${isOnline ? "bg-white" : "bg-gray-400"}`}
          />
          {togglingOnline ? "..." : isOnline ? "Online" : "Go Online"}
        </motion.button>
      </div>

      {driver?.kyc_status !== "approved" && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center justify-between"
        >
          <div>
            <div className="font-medium text-yellow-800 text-sm">Complete your verification</div>
            <div className="text-yellow-700 text-xs">KYC is required before you can accept loads.</div>
          </div>
          <Button size="sm" variant="outline" asChild>
            <Link href="/driver/kyc">Verify now</Link>
          </Button>
        </motion.div>
      )}

      {/* Stats */}
      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, prefix, format }) => (
          <StaggerItem key={label}>
            <Card>
              <CardContent className="p-5">
                <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-2xl font-bold mb-0.5">
                  {format === "currency" ? (
                    <AnimatedNumber value={value} prefix="$" />
                  ) : format === "decimal" ? (
                    <AnimatedNumber value={value} decimal />
                  ) : (
                    <AnimatedNumber value={value} />
                  )}
                </div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </CardContent>
            </Card>
          </StaggerItem>
        ))}
      </StaggerContainer>

      {/* Bid status + Quick actions */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">My Bids</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Total bids", value: bidStats.total, icon: Clock, color: "bg-gray-100 text-gray-600" },
              { label: "Pending response", value: bidStats.pending, icon: Clock, color: "bg-yellow-100 text-yellow-700" },
              { label: "Accepted bids", value: bidStats.accepted, icon: CheckCircle2, color: "bg-green-100 text-green-700" },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b last:border-0">
                <div className="flex items-center gap-2 text-sm">
                  <div className={`w-6 h-6 rounded-full ${color} flex items-center justify-center`}>
                    <Icon className="w-3 h-3" />
                  </div>
                  {label}
                </div>
                <span className="font-bold">{value}</span>
              </div>
            ))}
            <Button variant="outline" size="sm" className="w-full mt-2" asChild>
              <Link href="/driver/my-bids">View all bids <ArrowRight className="w-3.5 h-3.5" /></Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            {[
              { label: "Find Loads", href: "/driver/marketplace", icon: Search, color: "bg-brand-50 text-brand-700 hover:bg-brand-100" },
              { label: "Active Trip", href: "/driver/active-trip", icon: Truck, color: "bg-green-50 text-green-700 hover:bg-green-100" },
              { label: "My Earnings", href: "/driver/earnings", icon: BarChart3, color: "bg-blue-50 text-blue-700 hover:bg-blue-100" },
              { label: "Messages", href: "/driver/chat", icon: Search, color: "bg-purple-50 text-purple-700 hover:bg-purple-100" },
            ].map(({ label, href, icon: Icon, color }) => (
              <Link key={label} href={href}>
                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={`${color} p-4 rounded-xl flex flex-col gap-2 cursor-pointer transition-colors`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{label}</span>
                </motion.div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
