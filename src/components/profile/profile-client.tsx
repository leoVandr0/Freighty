"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, Loader2, CheckCircle2, Star, ShieldCheck, CreditCard } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { getInitials } from "@/lib/utils";

const schema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Enter a valid phone number"),
});

type FormData = z.infer<typeof schema>;

export interface ProfileData {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: string;
  is_verified: boolean;
  payment_verified?: boolean;
  created_at: string;
}

export interface DriverStats {
  kyc_status: string;
  rating: number;
  total_trips: number;
  total_earnings: number;
}

const KYC_CONFIG: Record<string, { label: string; color: string }> = {
  not_submitted: { label: "Not submitted", color: "bg-gray-100 text-gray-600" },
  pending: { label: "Under review", color: "bg-yellow-100 text-yellow-700" },
  approved: { label: "Verified", color: "bg-green-100 text-green-700" },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-700" },
};

const ROLE_COLOR: Record<string, string> = {
  shipper: "bg-blue-100 text-blue-700",
  driver: "bg-orange-100 text-orange-700",
  admin: "bg-purple-100 text-purple-700",
};

export function ProfileClient({
  profile,
  driverStats,
}: {
  profile: ProfileData;
  driverStats?: DriverStats | null;
}) {
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: profile.full_name ?? "",
      phone: profile.phone ?? "",
    },
  });

  const onSave = async (data: FormData) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: data.full_name, phone: data.phone })
      .eq("id", profile.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Profile updated!" });
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 2MB", variant: "destructive" });
      return;
    }
    setUploading(true);
    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `${profile.id}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true });
    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
    } else {
      const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(path);
      await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("id", profile.id);
      setAvatarUrl(publicUrl);
      toast({ title: "Avatar updated!" });
    }
    setUploading(false);
  };

  return (
    <main className="p-6 max-w-2xl space-y-6">
      {/* Avatar + identity */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-brand-100 flex items-center justify-center overflow-hidden border-2 border-brand-200">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold text-brand-600">
                    {getInitials(profile.full_name)}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-brand-500 rounded-full flex items-center justify-center text-white hover:bg-brand-600 transition-colors"
              >
                {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h2 className="text-xl font-bold truncate">{profile.full_name ?? "No name set"}</h2>
                {profile.is_verified && (
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                )}
              </div>
              <p className="text-muted-foreground text-sm mb-2">{profile.email}</p>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className={ROLE_COLOR[profile.role] ?? "bg-gray-100 text-gray-600"}>
                  {profile.role}
                </Badge>
                {profile.is_verified && (
                  <Badge className="bg-green-100 text-green-700">
                    <ShieldCheck className="w-3 h-3 mr-1" /> KYC Verified
                  </Badge>
                )}
                {profile.payment_verified && (
                  <Badge className="bg-blue-100 text-blue-700">
                    <CreditCard className="w-3 h-3 mr-1" /> Payment Verified
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground">
                  Member since {new Date(profile.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Driver stats */}
      {driverStats && (
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="text-xl font-bold">{Number(driverStats.rating).toFixed(1)}</span>
              </div>
              <p className="text-xs text-muted-foreground">Rating</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-xl font-bold mb-1">{driverStats.total_trips}</div>
              <p className="text-xs text-muted-foreground">Trips</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Badge className={KYC_CONFIG[driverStats.kyc_status]?.color ?? "bg-gray-100 text-gray-600"}>
                {KYC_CONFIG[driverStats.kyc_status]?.label ?? driverStats.kyc_status}
              </Badge>
              <p className="text-xs text-muted-foreground mt-1">KYC</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit form */}
      <Card>
        <CardHeader><CardTitle className="text-base">Edit Profile</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSave)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Full name</Label>
              <Input {...register("full_name")} placeholder="Your full name" />
              {errors.full_name && <p className="text-destructive text-xs">{errors.full_name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Phone number</Label>
              <Input {...register("phone")} placeholder="+263 77 000 0000" />
              {errors.phone && <p className="text-destructive text-xs">{errors.phone.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email address</Label>
              <Input value={profile.email} disabled className="bg-gray-50" />
              <p className="text-xs text-muted-foreground">Email cannot be changed here.</p>
            </div>
            <Button type="submit" variant="brand" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
