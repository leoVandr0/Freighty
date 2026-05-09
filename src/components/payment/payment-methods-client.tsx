"use client";

import { useState } from "react";
import { CreditCard, Plus, Trash2, Star, CheckCircle2, Clock, XCircle, Loader2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export interface PaymentMethod {
  id: string;
  user_id: string;
  type: "ecocash" | "omari" | "cash_on_delivery";
  account_number: string | null;
  account_name: string | null;
  proof_url: string | null;
  verification_status: "pending" | "verified" | "rejected";
  verification_notes: string | null;
  is_default: boolean;
  created_at: string;
}

const METHOD_CONFIG = {
  ecocash: { label: "EcoCash", color: "bg-green-100 text-green-700" },
  omari: { label: "Omari", color: "bg-blue-100 text-blue-700" },
  cash_on_delivery: { label: "Cash in-person", color: "bg-orange-100 text-orange-700" },
};

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.FC<{ className?: string }> }> = {
  pending: { label: "Under review", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  verified: { label: "Verified", color: "bg-green-100 text-green-700", icon: CheckCircle2 },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-700", icon: XCircle },
};

export function PaymentMethodsClient({ methods: initialMethods, userId }: { methods: PaymentMethod[]; userId: string }) {
  const [methods, setMethods] = useState<PaymentMethod[]>(initialMethods);
  const [showAdd, setShowAdd] = useState(false);
  const [type, setType] = useState<"ecocash" | "omari" | "cash_on_delivery">("ecocash");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [settingDefaultId, setSettingDefaultId] = useState<string | null>(null);

  const resetForm = () => {
    setType("ecocash");
    setAccountNumber("");
    setAccountName("");
    setProofFile(null);
  };

  const handleAdd = async () => {
    if (type !== "cash_on_delivery" && !accountNumber.trim()) {
      toast({ title: "Mobile number required", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const supabase = createClient();

    let proof_url: string | null = null;
    if (proofFile) {
      const ext = proofFile.name.split(".").pop();
      const path = `${userId}/${Date.now()}.${ext}`;
      const { data, error } = await supabase.storage.from("payment-proofs").upload(path, proofFile, { upsert: true });
      if (!error && data) {
        const { data: urlData } = supabase.storage.from("payment-proofs").getPublicUrl(data.path);
        proof_url = urlData.publicUrl;
      }
    }

    const { data, error } = await supabase
      .from("payment_methods")
      .insert({
        user_id: userId,
        type,
        account_number: type === "cash_on_delivery" ? null : accountNumber.trim() || null,
        account_name: type === "cash_on_delivery" ? null : accountName.trim() || null,
        proof_url,
        verification_status: "pending",
        is_default: methods.length === 0,
      })
      .select()
      .single();

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setMethods((prev) => [...prev, data as PaymentMethod]);
      setShowAdd(false);
      resetForm();
      toast({ title: "Payment method added", description: "Our team will review it shortly." });
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const supabase = createClient();
    const { error } = await supabase.from("payment_methods").delete().eq("id", id);
    if (!error) {
      setMethods((prev) => prev.filter((m) => m.id !== id));
      toast({ title: "Payment method removed" });
    } else {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
    setDeletingId(null);
  };

  const handleSetDefault = async (id: string) => {
    setSettingDefaultId(id);
    const supabase = createClient();
    await supabase.from("payment_methods").update({ is_default: false }).eq("user_id", userId);
    const { error } = await supabase.from("payment_methods").update({ is_default: true }).eq("id", id);
    if (!error) {
      setMethods((prev) => prev.map((m) => ({ ...m, is_default: m.id === id })));
      toast({ title: "Default payment method updated" });
    }
    setSettingDefaultId(null);
  };

  return (
    <main className="p-6 max-w-2xl space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Payment Methods</CardTitle>
          <Button variant="brand" size="sm" onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-1" /> Add method
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {methods.length === 0 && (
            <div className="text-center py-10">
              <CreditCard className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-600">No payment methods added yet</p>
              <p className="text-xs text-muted-foreground mt-1">Add EcoCash, Omari, or cash in-person</p>
            </div>
          )}
          {methods.map((m) => {
            const method = METHOD_CONFIG[m.type];
            const status = STATUS_CONFIG[m.verification_status] ?? STATUS_CONFIG.pending;
            const StatusIcon = status.icon;
            return (
              <div key={m.id} className="flex items-center gap-3 p-3 border rounded-xl bg-white">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={method.color}>{method.label}</Badge>
                    {m.is_default && <Badge className="bg-brand-100 text-brand-700">Default</Badge>}
                    <Badge className={status.color}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {status.label}
                    </Badge>
                  </div>
                  {m.account_number && <p className="text-sm font-medium mt-1">{m.account_number}</p>}
                  {m.account_name && <p className="text-xs text-muted-foreground">{m.account_name}</p>}
                  {m.verification_notes && m.verification_status === "rejected" && (
                    <p className="text-xs text-red-600 mt-1">{m.verification_notes}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!m.is_default && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-brand-600"
                      onClick={() => handleSetDefault(m.id)}
                      disabled={settingDefaultId === m.id}
                      title="Set as default"
                    >
                      {settingDefaultId === m.id
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : <Star className="w-4 h-4" />}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-400 hover:text-red-600"
                    onClick={() => handleDelete(m.id)}
                    disabled={deletingId === m.id}
                  >
                    {deletingId === m.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* How it works */}
      <Card>
        <CardContent className="p-4 space-y-2">
          <p className="text-sm font-medium">How payment verification works</p>
          <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Add your EcoCash or Omari number and upload a screenshot of your account</li>
            <li>Our admin team reviews and verifies within 24 hours</li>
            <li>Once verified, you receive a Payment Verified badge on your profile</li>
            <li>Verified payment methods are used for escrow-protected transactions</li>
          </ol>
        </CardContent>
      </Card>

      {/* Add dialog */}
      <Dialog open={showAdd} onOpenChange={(o) => { setShowAdd(o); if (!o) resetForm(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add payment method</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Method type</Label>
              <div className="grid grid-cols-3 gap-2">
                {(["ecocash", "omari", "cash_on_delivery"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={cn(
                      "p-2.5 rounded-lg border text-sm font-medium transition-colors text-center",
                      type === t
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-gray-200 hover:bg-gray-50 text-gray-700"
                    )}
                  >
                    {METHOD_CONFIG[t].label}
                  </button>
                ))}
              </div>
            </div>

            {type !== "cash_on_delivery" ? (
              <>
                <div className="space-y-1.5">
                  <Label>Mobile number *</Label>
                  <Input
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder={type === "ecocash" ? "077XXXXXXX" : "Enter number"}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Account name</Label>
                  <Input
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    placeholder="Name registered on account"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Proof of account (screenshot)</Label>
                  <label className="flex flex-col items-center gap-2 border-2 border-dashed rounded-xl p-5 cursor-pointer hover:bg-gray-50 transition-colors text-center">
                    <Upload className="w-6 h-6 text-muted-foreground" />
                    <div className="text-sm font-medium">
                      {proofFile ? proofFile.name : "Upload screenshot"}
                    </div>
                    <div className="text-xs text-muted-foreground">JPG or PNG · Max 5MB</div>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>
              </>
            ) : (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-800">
                Cash in-person means you and the other party agree to exchange payment directly.
                The platform records the transaction but cannot provide escrow protection for cash payments.
              </div>
            )}

            <Button variant="brand" className="w-full" onClick={handleAdd} disabled={submitting}>
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add payment method"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
