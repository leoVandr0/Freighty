"use client";

import { useState } from "react";
import { Loader2, CheckCircle2, Clock, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { WebcamCapture } from "./webcam-capture";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";

interface KycShipperFormProps {
  profileId: string;
  kycStatus: string;
  kycNotes?: string | null;
}

export function KycShipperForm({ profileId, kycStatus, kycNotes }: KycShipperFormProps) {
  const [selfieBlob, setSelfieBlob] = useState<Blob | null>(null);
  const [selfieUrl, setSelfieUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const status = submitted ? "pending" : kycStatus;

  if (status === "pending") {
    return (
      <Card>
        <CardContent className="py-12 text-center space-y-3">
          <Clock className="w-12 h-12 text-yellow-500 mx-auto" />
          <h3 className="font-semibold">Under review</h3>
          <p className="text-sm text-muted-foreground">We&apos;ll verify your identity within 24 hours.</p>
        </CardContent>
      </Card>
    );
  }

  if (status === "approved") {
    return (
      <Card>
        <CardContent className="py-12 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
          <h3 className="font-semibold">Identity verified</h3>
          <p className="text-sm text-muted-foreground">Your account is fully verified.</p>
        </CardContent>
      </Card>
    );
  }

  const handleSubmit = async () => {
    if (!selfieBlob) {
      toast({ title: "Please take your selfie first", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const supabase = createClient();
      const path = `${profileId}/selfie-${Date.now()}.jpg`;
      const { data, error: uploadErr } = await supabase.storage
        .from("kyc-documents")
        .upload(path, selfieBlob, { upsert: true, contentType: "image/jpeg" });
      if (uploadErr) throw uploadErr;
      const { data: { publicUrl } } = supabase.storage.from("kyc-documents").getPublicUrl(data.path);

      const { error: updateErr } = await supabase
        .from("profiles")
        .update({ selfie_url: publicUrl, kyc_status: "pending" })
        .eq("id", profileId);
      if (updateErr) throw updateErr;

      setSubmitted(true);
      toast({ title: "Verification submitted!", description: "We'll review your selfie within 24 hours." });
    } catch (err: unknown) {
      toast({
        title: "Submission failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Identity Verification</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {status === "rejected" && kycNotes && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex gap-2 text-sm text-red-700">
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span><strong>Rejected:</strong> {kycNotes}</span>
          </div>
        )}
        <p className="text-sm text-muted-foreground">
          Take a live selfie to verify your identity. We need to confirm you are a real person before you can post loads.
        </p>
        <WebcamCapture
          onCapture={(blob, url) => { setSelfieBlob(blob); setSelfieUrl(url); }}
          capturedUrl={selfieUrl}
          onRetake={() => { setSelfieBlob(null); setSelfieUrl(null); }}
        />
        <Button
          type="button"
          variant="brand"
          className="w-full"
          disabled={!selfieBlob || submitting}
          onClick={handleSubmit}
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit for Verification"}
        </Button>
      </CardContent>
    </Card>
  );
}
