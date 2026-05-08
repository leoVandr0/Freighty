"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Package, MapPin, Clock, ChevronRight, Plus, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, getStatusColor, timeAgo } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { LoadStatus } from "@/types/database";

const STATUS_FILTERS: Array<LoadStatus | "all"> = ["all", "open", "bidding", "assigned", "in_transit", "delivered", "cancelled"];

interface Load {
  id: string;
  title: string;
  status: string;
  cargo_type: string;
  weight_kg: number;
  pickup_city: string;
  dropoff_city: string;
  pickup_date: string;
  budget_max: number | null;
  final_price: number | null;
  created_at: string;
  bids: { id: string; status: string }[];
}

export function MyLoadsClient({ loads, userId }: { loads: Load[]; userId: string }) {
  const [filter, setFilter] = useState<LoadStatus | "all">("all");

  const filtered = filter === "all" ? loads : loads.filter((l) => l.status === filter);
  const pendingBids = (bids: Load["bids"]) => bids.filter((b) => b.status === "pending").length;

  return (
    <main className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <div className="flex gap-1 flex-wrap">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium transition-colors capitalize",
                  filter === s ? "bg-brand-500 text-white" : "bg-gray-100 text-muted-foreground hover:bg-gray-200"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <Button variant="brand" size="sm" asChild>
          <Link href="/shipper/post-load"><Plus className="w-4 h-4" /> New</Link>
        </Button>
      </div>

      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No loads found</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {filtered.map((load, i) => (
              <motion.div
                key={load.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ delay: i * 0.04 }}
                layout
              >
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold truncate">{load.title}</span>
                          <Badge className={getStatusColor(load.status)}>{load.status}</Badge>
                          {pendingBids(load.bids) > 0 && (
                            <Badge variant="info">{pendingBids(load.bids)} bids</Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-brand-500" />
                            {load.pickup_city} → {load.dropoff_city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Package className="w-3 h-3" />
                            {load.weight_kg}kg · {load.cargo_type}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {timeAgo(load.created_at)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          {load.final_price ? (
                            <div className="font-bold text-green-600">{formatCurrency(load.final_price)}</div>
                          ) : load.budget_max ? (
                            <div className="font-semibold text-brand-600">≤ {formatCurrency(load.budget_max)}</div>
                          ) : null}
                          <div className="text-xs text-muted-foreground">
                            {new Date(load.pickup_date).toLocaleDateString()}
                          </div>
                        </div>
                        <Link href={`/shipper/loads/${load.id}`}>
                          <ChevronRight className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
