"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, Package, Clock, Filter, Zap, X, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { BidModal } from "@/components/driver/bid-modal";
import { formatCurrency, formatWeight, timeAgo, getStatusColor } from "@/lib/utils";
import { cn } from "@/lib/utils";

const CARGO_FILTERS = ["all", "general", "refrigerated", "electronics", "construction", "vehicles", "oversized"];
const URGENCY_COLORS: Record<string, string> = {
  standard: "bg-gray-100 text-gray-700",
  express: "bg-blue-100 text-blue-700",
  urgent: "bg-red-100 text-red-700",
};

interface Load {
  id: string;
  title: string;
  cargo_type: string;
  trailer_type: string | null;
  weight_kg: number;
  urgency: string;
  budget_max: number | null;
  pickup_address: string;
  pickup_city: string;
  pickup_state: string | null;
  pickup_date: string;
  dropoff_city: string;
  dropoff_state: string | null;
  distance_km: number | null;
  created_at: string;
  shipper_id: string;
  bids: { id: string }[];
}

interface Driver { id: string; kyc_status: string; }

export function MarketplaceClient({ loads, driver }: { loads: Load[]; driver: Driver | null }) {
  const [search, setSearch] = useState("");
  const [cargoFilter, setCargoFilter] = useState("all");
  const [selectedLoad, setSelectedLoad] = useState<Load | null>(null);

  const kycState = driver === null
    ? "no-profile"
    : driver.kyc_status === "approved"
      ? "approved"
      : driver.kyc_status === "rejected"
        ? "rejected"
        : "pending";

  const filtered = loads.filter((l) => {
    const matchesSearch =
      !search ||
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      l.pickup_city.toLowerCase().includes(search.toLowerCase()) ||
      l.dropoff_city.toLowerCase().includes(search.toLowerCase());
    const matchesCargo = cargoFilter === "all" || l.cargo_type === cargoFilter;
    return matchesSearch && matchesCargo;
  });

  return (
    <main className="p-6 space-y-4">
      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search loads, cities..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
          {CARGO_FILTERS.map((c) => (
            <button
              key={c}
              onClick={() => setCargoFilter(c)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors capitalize",
                cargoFilter === c ? "bg-brand-500 text-white" : "bg-gray-100 text-muted-foreground hover:bg-gray-200"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {kycState !== "approved" && (
        <div className={cn(
          "flex items-start gap-3 rounded-lg border px-4 py-3 text-sm",
          kycState === "rejected" && "border-red-200 bg-red-50 text-red-800",
          kycState === "pending"  && "border-amber-200 bg-amber-50 text-amber-800",
          kycState === "no-profile" && "border-blue-200 bg-blue-50 text-blue-800",
        )}>
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            {kycState === "no-profile" && (
              <>You need to complete your driver profile before placing bids.{" "}
                <Link href="/driver/kyc" className="underline font-medium">Start KYC →</Link>
              </>
            )}
            {kycState === "pending" && "Your KYC verification is under review. You'll be able to bid once approved."}
            {kycState === "rejected" && (
              <>Your KYC verification was rejected. Please resubmit.{" "}
                <Link href="/driver/kyc" className="underline font-medium">Resubmit KYC →</Link>
              </>
            )}
          </span>
        </div>
      )}

      <div className="text-sm text-muted-foreground">
        {filtered.length} load{filtered.length !== 1 ? "s" : ""} available
      </div>

      {/* Load cards */}
      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No loads match your search</p>
          </motion.div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((load, i) => (
              <motion.div
                key={load.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ delay: Math.min(i * 0.04, 0.4) }}
                layout
                whileHover={{ y: -3, transition: { duration: 0.15 } }}
              >
                <Card className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-brand-200">
                  <CardContent className="p-4 space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm truncate">{load.title}</div>
                        <div className="text-xs text-muted-foreground">{load.bids.length} bid{load.bids.length !== 1 ? "s" : ""}</div>
                      </div>
                      <Badge className={URGENCY_COLORS[load.urgency] ?? ""}>
                        {load.urgency === "urgent" && <Zap className="w-3 h-3 mr-0.5" />}
                        {load.urgency}
                      </Badge>
                    </div>

                    {/* Route */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <MapPin className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                        <span className="text-muted-foreground">From</span>
                        <span className="font-medium truncate">{load.pickup_city}, {load.pickup_state}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span className="text-muted-foreground">To</span>
                        <span className="font-medium truncate">{load.dropoff_city}, {load.dropoff_state}</span>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                        <Package className="w-3 h-3 inline mr-0.5" />{formatWeight(load.weight_kg)}
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full capitalize">{load.cargo_type}</span>
                      {load.distance_km && (
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">{load.distance_km.toFixed(0)}km</span>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        {load.budget_max ? (
                          <div className="font-bold text-brand-600 text-base">{formatCurrency(load.budget_max)}</div>
                        ) : (
                          <div className="text-muted-foreground text-sm">Open price</div>
                        )}
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {timeAgo(load.created_at)}
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setSelectedLoad(load)}
                        disabled={driver?.kyc_status !== "approved"}
                        className="bg-brand-500 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Place Bid
                      </motion.button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Bid modal */}
      {selectedLoad && driver && (
        <BidModal
          load={selectedLoad}
          driverId={driver.id}
          onClose={() => setSelectedLoad(null)}
        />
      )}
    </main>
  );
}
