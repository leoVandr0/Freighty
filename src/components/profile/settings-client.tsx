"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import type { Database } from "@/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

const schema = z.object({
  full_name: z.string().min(2),
  phone: z.string().min(10).optional().or(z.literal("")),
});
type FormData = z.infer<typeof schema>;

export function ProfileSettingsClient({ profile }: { profile: Profile | null }) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: profile?.full_name ?? "", phone: profile?.phone ?? "" },
  });

  const onSubmit = async (data: FormData) => {
    if (!profile?.id) return;
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("profiles").update(data).eq("id", profile.id);
    if (!error) toast({ title: "Profile updated!" });
    else toast({ title: "Error", description: error.message, variant: "destructive" });
    setLoading(false);
  };

  return (
    <main className="p-6 max-w-xl space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-base">Profile Information</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Full name</Label>
              <Input {...register("full_name")} />
              {errors.full_name && <p className="text-destructive text-xs">{errors.full_name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input value={profile?.email ?? ""} disabled className="bg-gray-50" />
            </div>
            <div className="space-y-1.5">
              <Label>Phone number</Label>
              <Input {...register("phone")} placeholder="+263 77 000 0000" />
            </div>
            <Button type="submit" variant="brand" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Save Changes</>}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
