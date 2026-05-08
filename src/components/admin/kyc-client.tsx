"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, Eye, Loader2, FileCheck, AlertTriangle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { timeAgo, getStatusColor, cn } from "@/lib/utils";

export interface KycDriver {
  id: string;
  kyc_status: string;
  license_number: string | null;
  license_url: string | null;
  id_document_url: string | null;
  selfie_url: string | null;
  truck_photo_urls: string[] | null;
  created_at: string;
  profile: { full_name: string | null; email: string; phone: string | null } | null;
}

export interface KycShipper {
  id: string;
  full_name: string | null;
  email: string;
  phone: string | null;
  selfie_url: string | null;
  kyc_status: string;
  kyc_notes: string | null;
  created_at: string;
}

function DocImage({ url, label }: { url: string | null; label: string }) {
  if (!url) {
    return (
      <div className="aspect-[4/3] bg-gray-100 rounded-lg flex items-center justify-center text-xs text-muted-foreground border">
        Not uploaded
      </div>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="block">
      <div className="aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden border hover:border-brand-300 transition-colors">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={label} className="w-full h-full object-cover" />
      </div>
    </a>
  );
}

export function AdminKycClient({
  drivers: initialDrivers,
  shippers: initialShippers,
}: {
  drivers: KycDriver[];
  shippers: KycShipper[];
}) {
  const [drivers, setDrivers] = useState<KycDriver[]>(initialDrivers);
  const [shippers, setShippers] = useState<KycShipper[]>(initialShippers);
  const [tab, setTab] = useState<"drivers" | "shippers">("drivers");
  const [viewingDriver, setViewingDriver] = useState<KycDriver | null>(null);
  const [viewingShipper, setViewingShipper] = useState<KycShipper | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const handleDriverKyc = async (driverId: string, action: "approved" | "rejected") => {
    setProcessingId(driverId);
    const supabase = createClient();
    const { error } = await supabase
      .from("drivers")
      .update({ kyc_status: action, kyc_reviewed_at: new Date().toISOString(), kyc_notes: notes || null })
      .eq("id", driverId);
    if (!error) {
      setDrivers((prev) => prev.filter((d) => d.id !== driverId));
      setViewingDriver(null);
      setNotes("");
      toast({ title: `Driver ${action}` });
    }
    setProcessingId(null);
  };

  const handleShipperKyc = async (shipperId: string, action: "approved" | "rejected") => {
    setProcessingId(shipperId);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        kyc_status: action,
        kyc_notes: notes || null,
        ...(action === "approved" ? { is_verified: true } : {}),
      })
      .eq("id", shipperId);
    if (!error) {
      setShippers((prev) => prev.filter((s) => s.id !== shipperId));
      setViewingShipper(null);
      setNotes("");
      toast({ title: `Shipper ${action}` });
    }
    setProcessingId(null);
  };

  const totalPending = drivers.length + shippers.length;

  return (
    <main className="p-6 space-y-4">
      {/* Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setTab("drivers")}
          className={cn(
            "px-4 py-1.5 rounded-lg text-sm font-medium transition-colors",
            tab === "drivers" ? "bg-brand-100 text-brand-700" : "text-muted-foreground hover:bg-gray-100"
          )}
        >
          Drivers ({drivers.length})
        </button>
        <button
          onClick={() => setTab("shippers")}
          className={cn(
            "px-4 py-1.5 rounded-lg text-sm font-medium transition-colors",
            tab === "shippers" ? "bg-brand-100 text-brand-700" : "text-muted-foreground hover:bg-gray-100"
          )}
        >
          Shippers ({shippers.length})
        </button>
      </div>

      <div className="text-sm text-muted-foreground">
        {totalPending} application{totalPending !== 1 ? "s" : ""} pending total
      </div>

      {/* Drivers list */}
      {tab === "drivers" && (
        <>
          {drivers.length === 0 && (
            <div className="text-center py-16">
              <FileCheck className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <p className="font-medium">All driver KYC reviews complete!</p>
            </div>
          )}
          <AnimatePresence>
            {drivers.map((d, i) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ delay: i * 0.05 }}
                layout
              >
                <Card>
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-semibold">{d.profile?.full_name ?? "Unknown"}</div>
                      <div className="text-xs text-muted-foreground">{d.profile?.email} · {d.profile?.phone}</div>
                      <div className="text-xs text-muted-foreground">{timeAgo(d.created_at)} · {d.license_number}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge className={getStatusColor(d.kyc_status)}>{d.kyc_status}</Badge>
                      <Button size="sm" variant="outline" onClick={() => { setNotes(""); setViewingDriver(d); }}>
                        <Eye className="w-3.5 h-3.5 mr-1" /> Review
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => handleDriverKyc(d.id, "rejected")} disabled={processingId === d.id}>
                        {processingId === d.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                      </Button>
                      <Button size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50"
                        onClick={() => handleDriverKyc(d.id, "approved")} disabled={processingId === d.id}>
                        {processingId === d.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </>
      )}

      {/* Shippers list */}
      {tab === "shippers" && (
        <>
          {shippers.length === 0 && (
            <div className="text-center py-16">
              <FileCheck className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <p className="font-medium">All shipper KYC reviews complete!</p>
            </div>
          )}
          <AnimatePresence>
            {shippers.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ delay: i * 0.05 }}
                layout
              >
                <Card>
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-semibold">{s.full_name ?? "Unknown"}</div>
                      <div className="text-xs text-muted-foreground">{s.email} · {s.phone}</div>
                      <div className="text-xs text-muted-foreground">{timeAgo(s.created_at)}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge className={getStatusColor(s.kyc_status)}>{s.kyc_status}</Badge>
                      <Button size="sm" variant="outline" onClick={() => { setNotes(""); setViewingShipper(s); }}>
                        <Eye className="w-3.5 h-3.5 mr-1" /> Review
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => handleShipperKyc(s.id, "rejected")} disabled={processingId === s.id}>
                        {processingId === s.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                      </Button>
                      <Button size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50"
                        onClick={() => handleShipperKyc(s.id, "approved")} disabled={processingId === s.id}>
                        {processingId === s.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </>
      )}

      {/* Driver review dialog */}
      <Dialog open={!!viewingDriver} onOpenChange={(o) => !o && setViewingDriver(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Driver KYC — {viewingDriver?.profile?.full_name}</DialogTitle>
          </DialogHeader>
          {viewingDriver && (
            <div className="space-y-5">
              {/* Face match section — prominent */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 p-2 bg-amber-50 border border-amber-200 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <p className="text-xs text-amber-800 font-medium">
                    Verify the face in the selfie matches the photo on the ID document before approving.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Selfie (live)</div>
                    <DocImage url={viewingDriver.selfie_url} label="Selfie" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">ID Document</div>
                    <DocImage url={viewingDriver.id_document_url} label="ID Document" />
                  </div>
                </div>
              </div>

              {/* License */}
              {viewingDriver.license_url && (
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Driver&apos;s License — {viewingDriver.license_number}
                  </div>
                  <div className="max-w-xs">
                    <DocImage url={viewingDriver.license_url} label="License" />
                  </div>
                </div>
              )}

              {/* Truck photos */}
              {viewingDriver.truck_photo_urls && viewingDriver.truck_photo_urls.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Truck Photos ({viewingDriver.truck_photo_urls.length})
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {viewingDriver.truck_photo_urls.map((url, i) => (
                      <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="shrink-0">
                        <div className="w-28 h-28 rounded-lg overflow-hidden border hover:border-brand-300 transition-colors bg-gray-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt={`Truck ${i + 1}`} className="w-full h-full object-cover" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes + actions */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Review notes (optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full min-h-16 px-3 py-2 text-sm border rounded-md resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="Reason for rejection or approval notes..."
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 text-red-600 border-red-200"
                  onClick={() => handleDriverKyc(viewingDriver.id, "rejected")} disabled={!!processingId}>
                  {processingId === viewingDriver.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reject"}
                </Button>
                <Button variant="brand" className="flex-1"
                  onClick={() => handleDriverKyc(viewingDriver.id, "approved")} disabled={!!processingId}>
                  {processingId === viewingDriver.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Approve"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Shipper review dialog */}
      <Dialog open={!!viewingShipper} onOpenChange={(o) => !o && setViewingShipper(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Shipper KYC — {viewingShipper?.full_name}</DialogTitle>
          </DialogHeader>
          {viewingShipper && (
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Live Selfie</div>
                <DocImage url={viewingShipper.selfie_url} label="Selfie" />
              </div>
              <div className="text-xs text-muted-foreground">
                {viewingShipper.email} · {viewingShipper.phone}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Review notes (optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full min-h-16 px-3 py-2 text-sm border rounded-md resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="Reason for rejection..."
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 text-red-600 border-red-200"
                  onClick={() => handleShipperKyc(viewingShipper.id, "rejected")} disabled={!!processingId}>
                  {processingId === viewingShipper.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reject"}
                </Button>
                <Button variant="brand" className="flex-1"
                  onClick={() => handleShipperKyc(viewingShipper.id, "approved")} disabled={!!processingId}>
                  {processingId === viewingShipper.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Approve"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
