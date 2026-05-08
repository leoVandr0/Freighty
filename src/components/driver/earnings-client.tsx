"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { DollarSign, Clock, CheckCircle2, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StaggerContainer, StaggerItem } from "@/components/animations/stagger-container";
import { formatCurrency, getStatusColor, timeAgo } from "@/lib/utils";

function CountUpValue({ value, prefix = "$" }: { value: number; prefix?: string }) {
  const [current, setCurrent] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView || value === 0) { setCurrent(value); return; }
    const duration = 1600;
    const start = Date.now();
    const tick = () => {
      const p = Math.min((Date.now() - start) / duration, 1);
      setCurrent((1 - Math.pow(1 - p, 3)) * value);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, value]);

  return <span ref={ref}>{prefix}{Math.round(current).toLocaleString()}</span>;
}

export interface Payment {
  id: string;
  amount: number;
  driver_payout: number;
  status: string;
  released_at: string | null;
  created_at: string;
  load: { title: string; pickup_city: string; dropoff_city: string } | null;
}

export function EarningsClient({ payments, total, pending }: { payments: Payment[]; total: number; pending: number }) {
  // Build monthly chart data
  const monthly: Record<string, number> = {};
  payments
    .filter((p) => p.status === "released" && p.released_at)
    .forEach((p) => {
      const month = new Date(p.released_at!).toLocaleString("default", { month: "short" });
      monthly[month] = (monthly[month] ?? 0) + Number(p.driver_payout);
    });
  const chartData = Object.entries(monthly).map(([month, earned]) => ({ month, earned }));

  return (
    <main className="p-6 space-y-6">
      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: "Total Earned", value: total, icon: DollarSign, color: "text-green-600 bg-green-50" },
          { label: "Pending Payout", value: pending, icon: Clock, color: "text-yellow-600 bg-yellow-50" },
          { label: "Completed Trips", value: payments.filter((p) => p.status === "released").length, icon: CheckCircle2, color: "text-blue-600 bg-blue-50", plain: true },
        ].map(({ label, value, icon: Icon, color, plain }) => (
          <StaggerItem key={label}>
            <Card>
              <CardContent className="p-5">
                <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-2xl font-bold mb-0.5">
                  {plain ? value : <CountUpValue value={value} />}
                </div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </CardContent>
            </Card>
          </StaggerItem>
        ))}
      </StaggerContainer>

      {/* Chart */}
      {chartData.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-brand-500" />Monthly Earnings</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="earned" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Transaction history */}
      <Card>
        <CardHeader><CardTitle className="text-base">Transaction History</CardTitle></CardHeader>
        <CardContent className="p-0">
          {payments.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">No transactions yet</div>
          ) : (
            <div className="divide-y">
              {payments.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center justify-between px-5 py-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{p.load?.title ?? "Delivery"}</div>
                    <div className="text-xs text-muted-foreground">
                      {p.load?.pickup_city} → {p.load?.dropoff_city} · {timeAgo(p.created_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge className={getStatusColor(p.status)}>{p.status}</Badge>
                    <span className={`font-bold ${p.status === "released" ? "text-green-600" : "text-muted-foreground"}`}>
                      {formatCurrency(Number(p.driver_payout))}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
