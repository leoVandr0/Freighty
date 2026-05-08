"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Upload, CheckCircle2, Clock, XCircle, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { WebcamCapture } from "@/components/kyc/webcam-capture";
import { TruckPhotos } from "@/components/kyc/truck-photos";

interface KycFormProps {
  driver: { id: string; kyc_status: string; license_number: string | null; license_expiry: string | null; kyc_notes: string | null } | null;
  userId: string;
}

const STATUS_CONFIG = {
  not_submitted: { icon: Upload, label: "Not submitted", color: "text-gray-500 bg-gray-50 border-gray-200" },
  pending: { icon: Clock, label: "Under review", color: "text-yellow-700 bg-yellow-50 border-yellow-200" },
  approved: { icon: CheckCircle2, label: "Verified", color: "text-green-700 bg-green-50 border-green-200" },
  rejected: { icon: XCircle, label: "Rejected", color: "text-red-700 bg-red-50 border-red-200" },
};

export function KycForm({ driver, userId }: KycFormProps) {
  const [loading, setLoading] = useState(false);
  const [licenseNumber, setLicenseNumber] = useState(driver?.license_number ?? "");
  const [licenseExpiry, setLicenseExpiry] = useState(driver?.license_expiry ?? "");
  const [files, setFiles] = useState<Record<string, File>>({});
  const [selfieBlob, setSelfieBlob] = useState<Blob | null>(null);
  const [selfiePreviewUrl, setSelfiePreviewUrl] = useState<string | null>(null);
  const [truckPhotos, setTruckPhotos] = useState<{ file: File; url: string }[]>([]);

  const status = driver?.kyc_status ?? "not_submitted";
  const statusCfg = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.not_submitted;
  const StatusIcon = statusCfg.icon;

  const handleFileChange = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFiles((prev) => ({ ...prev, [key]: file }));
  };

  const uploadFile = async (fileOrBlob: File | Blob, path: string): Promise<string | null> => {
    const supabase = createClient();
    const { data, error } = await supabase.storage
      .from("kyc-documents")
      .upload(path, fileOrBlob, { upsert: true });
    if (error) return null;
    const { data: urlData } = supabase.storage.from("kyc-documents").getPublicUrl(data.path);
    return urlData.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driver?.id) return;
    if (!selfieBlob) {
      toast({ title: "Live selfie required", description: "Please take a live selfie before submitting.", variant: "destructive" });
      return;
    }
    setLoading(true);
    const supabase = createClient();

    const updates: Record<string, unknown> = {
      kyc_status: "pending",
      license_number: licenseNumber,
      license_expiry: licenseExpiry || null,
    };

    // Upload live selfie
    const selfieUrl = await uploadFile(selfieBlob, `${userId}/selfie-${Date.now()}`);
    if (selfieUrl) updates.selfie_url = selfieUrl;

    // Upload truck photos
    const truckUrls: string[] = [];
    for (let i = 0; i < truckPhotos.length; i++) {
      const url = await uploadFile(truckPhotos[i].file, `${userId}/truck-${i}-${Date.now()}`);
      if (url) truckUrls.push(url);
    }
    if (truckUrls.length) updates.truck_photo_urls = truckUrls;

    // Upload other documents (license, id_document)
    for (const [key, file] of Object.entries(files)) {
      const url = await uploadFile(file, `${userId}/${key}-${Date.now()}`);
      if (url) {
        const fieldMap: Record<string, string> = {
          license: "license_url",
          id_document: "id_document_url",
        };
        if (fieldMap[key]) updates[fieldMap[key]] = url;
      }
    }

    const { error } = await supabase.from("drivers").update(updates).eq("id", driver.id);
    if (!error) {
      toast({ title: "Documents submitted!", description: "We'll review your KYC within 24 hours." });
    } else {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Status banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn("flex items-center gap-3 p-4 rounded-xl border", statusCfg.color)}
      >
        <StatusIcon className="w-5 h-5 shrink-0" />
        <div>
          <div className="font-medium text-sm">Verification status: {statusCfg.label}</div>
          {driver?.kyc_notes && <div className="text-xs mt-0.5">{driver.kyc_notes}</div>}
        </div>
      </motion.div>

      {(status === "not_submitted" || status === "rejected") && (
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* 1. Live selfie */}
          <Card>
            <CardHeader><CardTitle className="text-base">Live Selfie</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Take a live photo right now — pre-existing photos or uploads are not accepted.
              </p>
              <WebcamCapture
                onCapture={(blob, url) => { setSelfieBlob(blob); setSelfiePreviewUrl(url); }}
                capturedUrl={selfiePreviewUrl}
                onRetake={() => { setSelfieBlob(null); setSelfiePreviewUrl(null); }}
              />
            </CardContent>
          </Card>

          {/* 2. ID document with face-match prompt */}
          <Card>
            <CardHeader><CardTitle className="text-base">Identity Document</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {selfiePreviewUrl && (
                <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={selfiePreviewUrl} alt="Your selfie" className="w-14 h-14 rounded-lg object-cover border border-amber-300 shrink-0" />
                  <p className="text-xs text-amber-800 leading-relaxed">
                    <strong>Face match required:</strong> Upload an ID document (national ID, passport, or voter card) that shows a photo of your face. The admin will verify it matches your selfie above.
                  </p>
                </div>
              )}
              <FileUploadField
                label="National ID, Passport, or Voter Card"
                fieldKey="id_document"
                onChange={handleFileChange("id_document")}
              />
            </CardContent>
          </Card>

          {/* 3. Truck photos */}
          <Card>
            <CardHeader><CardTitle className="text-base">Truck Photos</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Upload up to 5 photos of your truck from different angles.
              </p>
              <TruckPhotos photos={truckPhotos} onChange={setTruckPhotos} />
            </CardContent>
          </Card>

          {/* 4. Driver's license */}
          <Card>
            <CardHeader><CardTitle className="text-base">Driver&apos;s License</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>License number *</Label>
                  <Input
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="AAA-12345678-AA"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Expiry date</Label>
                  <Input
                    type="date"
                    value={licenseExpiry}
                    onChange={(e) => setLicenseExpiry(e.target.value)}
                  />
                </div>
              </div>
              <FileUploadField
                label="Upload license (front & back)"
                fieldKey="license"
                onChange={handleFileChange("license")}
              />
            </CardContent>
          </Card>

          <Button type="submit" variant="brand" className="w-full" disabled={loading || !selfieBlob}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit for Verification"}
          </Button>
        </form>
      )}

      {status === "pending" && (
        <Card>
          <CardContent className="py-10 text-center">
            <Clock className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
            <h3 className="font-semibold mb-1">Documents under review</h3>
            <p className="text-muted-foreground text-sm">Our team will verify your documents within 24 hours.</p>
          </CardContent>
        </Card>
      )}

      {status === "approved" && (
        <Card>
          <CardContent className="py-10 text-center">
            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
            <h3 className="font-semibold mb-1">You&apos;re verified!</h3>
            <p className="text-muted-foreground text-sm">You can now go online and accept loads.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function FileUploadField({
  label, fieldKey, onChange, accept = "image/*,application/pdf",
}: {
  label: string;
  fieldKey: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  accept?: string;
}) {
  return (
    <label className="flex flex-col items-center gap-2 border-2 border-dashed rounded-xl p-6 cursor-pointer hover:bg-gray-50 transition-colors text-center">
      <Upload className="w-8 h-8 text-muted-foreground" />
      <div className="text-sm font-medium">{label}</div>
      <div className="text-xs text-muted-foreground">JPG, PNG, or PDF · Max 5MB</div>
      <input type="file" accept={accept} onChange={onChange} className="sr-only" data-key={fieldKey} />
    </label>
  );
}
