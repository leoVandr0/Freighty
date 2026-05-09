"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, Eye, Loader2, CreditCard } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { timeAgo, getStatusColor } from "@/lib/utils";

export interface PendingPaymentMethod {
  id: string;
  user_id: string;
  type: "ecocash" | "omari" | "cash_on_delivery";
  account_number: string | null;
  account_name: string | null;
  proof_url: string | null;
  verification_status: string;
  created_at: string;
  profile: { full_name: string | null; email: string; role: string; kyc_status: string } | null;
}

const METHOD_LABELS: Record<string, string> = {
  ecocash: "EcoCash",
  omari: "Omari",
  cash_on_delivery: "Cash in-person",
};

const METHOD_COLORS: Record<string, string> = {
  ecocash: "bg-green-100 text-green-700",
  omari: "bg-blue-100 text-blue-700",
  cash_on_delivery: "bg-orange-100 text-orange-700",
};

export function AdminPaymentVerificationClient({ methods: initialMethods }: { methods: PendingPaymentMethod[] }) {
  const [methods, setMethods] = useState<PendingPaymentMethod[]>(initialMethods);
  const [viewing, setViewing] = useState<PendingPaymentMethod | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const handleAction = async (methodId: string, userId: string, action: "verified" | "rejected") => {
    setProcessingId(methodId);
    const supabase = createClient();

    const { error } = await supabase
      .from("payment_methods")
      .update({
        verification_status: action,
        verification_notes: notes || null,
        verified_at: action === "verified" ? new Date().toISOString() : null,
      })
      .eq("id", methodId);

    if (!error) {
      if (action === "verified") {
        await supabase.from("profiles").update({ payment_verified: true }).eq("id", userId);
      }
      setMethods((prev) => prev.filter((m) => m.id !== methodId));
      setViewing(null);
      setNotes("");
      toast({ title: action === "verified" ? "Payment method verified" : "Payment method rejected" });
    } else {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
    setProcessingId(null);
  };

  return (
    <main className="p-6 space-y-4">
      <div className="text-sm text-muted-foreground">
        {methods.length} payment method{methods.length !== 1 ? "s" : ""} pending review
      </div>

      {methods.length === 0 && (
        <div className="text-center py-16">
          <CreditCard className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <p className="font-medium">All payment methods reviewed!</p>
          <p className="text-sm text-muted-foreground mt-1">No pending verifications</p>
        </div>
      )}

      <AnimatePresence>
        {methods.map((m, i) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ delay: i * 0.05 }}
            layout
          >
            <Card>
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-semibold">{m.profile?.full_name ?? "Unknown"}</div>
                  <div className="text-xs text-muted-foreground">
                    {m.profile?.email} · <span className="capitalize">{m.profile?.role}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <Badge className={METHOD_COLORS[m.type] ?? "bg-gray-100 text-gray-600"}>
                      {METHOD_LABELS[m.type] ?? m.type}
                    </Badge>
                    {m.account_number && (
                      <span className="text-xs text-muted-foreground">{m.account_number}</span>
                    )}
                    <span className="text-xs text-muted-foreground">{timeAgo(m.created_at)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { setNotes(""); setViewing(m); }}
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" /> Review
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => handleAction(m.id, m.user_id, "rejected")}
                    disabled={processingId === m.id}
                  >
                    {processingId === m.id
                      ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      : <XCircle className="w-3.5 h-3.5" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-green-600 border-green-200 hover:bg-green-50"
                    onClick={() => handleAction(m.id, m.user_id, "verified")}
                    disabled={processingId === m.id}
                  >
                    {processingId === m.id
                      ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      : <CheckCircle2 className="w-3.5 h-3.5" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Review dialog */}
      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Payment Method — {viewing?.profile?.full_name}</DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4">
              {/* Method details */}
              <div className="p-3 bg-gray-50 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Type</span>
                  <Badge className={METHOD_COLORS[viewing.type] ?? "bg-gray-100 text-gray-600"}>
                    {METHOD_LABELS[viewing.type] ?? viewing.type}
                  </Badge>
                </div>
                {viewing.account_number && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Number</span>
                    <span className="font-medium">{viewing.account_number}</span>
                  </div>
                )}
                {viewing.account_name && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Account name</span>
                    <span className="font-medium">{viewing.account_name}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium truncate max-w-[180px]">{viewing.profile?.email}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Role</span>
                  <span className="font-medium capitalize">{viewing.profile?.role}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">KYC status</span>
                  <Badge className={getStatusColor(viewing.profile?.kyc_status ?? "")}>
                    {viewing.profile?.kyc_status}
                  </Badge>
                </div>
              </div>

              {/* Proof image */}
              <div className="space-y-1">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Proof screenshot
                </div>
                {viewing.proof_url ? (
                  <a href={viewing.proof_url} target="_blank" rel="noopener noreferrer">
                    <div className="aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden border hover:border-brand-300 transition-colors">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={viewing.proof_url} alt="Proof" className="w-full h-full object-cover" />
                    </div>
                  </a>
                ) : (
                  <div className="aspect-[4/3] bg-gray-100 rounded-lg flex items-center justify-center text-xs text-muted-foreground border">
                    No proof uploaded
                  </div>
                )}
              </div>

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
                <Button
                  variant="outline"
                  className="flex-1 text-red-600 border-red-200"
                  onClick={() => handleAction(viewing.id, viewing.user_id, "rejected")}
                  disabled={!!processingId}
                >
                  {processingId === viewing.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reject"}
                </Button>
                <Button
                  variant="brand"
                  className="flex-1"
                  onClick={() => handleAction(viewing.id, viewing.user_id, "verified")}
                  disabled={!!processingId}
                >
                  {processingId === viewing.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
