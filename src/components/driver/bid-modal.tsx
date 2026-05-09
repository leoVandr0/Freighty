"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Loader2, MapPin, DollarSign, Truck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";

const schema = z.object({
  amount: z.coerce.number().positive("Enter a valid bid amount"),
  truck_id: z.string().min(1, "Select a truck"),
  eta_hours: z.coerce.number().optional(),
  message: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface BidModalProps {
  load: { id: string; title: string; pickup_city: string; dropoff_city: string; budget_max: number | null };
  driverId: string;
  onClose: () => void;
}

export function BidModal({ load, driverId, onClose }: BidModalProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const { data: trucks, isLoading: trucksLoading } = useQuery({
    queryKey: ["driver-trucks", driverId],
    queryFn: async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("trucks")
        .select("id, make, model, year, plate_number, trailer_type")
        .eq("driver_id", driverId)
        .eq("is_active", true);
      return data ?? [];
    },
  });

  const { register, handleSubmit, formState: { errors }, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { amount: load.budget_max ?? undefined },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("bids").insert({
      load_id: load.id,
      driver_id: driverId,
      truck_id: data.truck_id,
      amount: data.amount,
      eta_hours: data.eta_hours,
      message: data.message,
    });

    if (error) {
      toast({ title: "Bid failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Bid placed!", description: "The shipper will review your bid." });
      router.refresh();
      onClose();
    }
    setLoading(false);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Place a Bid</DialogTitle>
        </DialogHeader>

        <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
          <div className="font-medium mb-1 truncate">{load.title}</div>
          <div className="flex items-center gap-1 text-muted-foreground text-xs">
            <MapPin className="w-3 h-3 text-brand-500" />
            {load.pickup_city} → {load.dropoff_city}
          </div>
          {load.budget_max && (
            <div className="mt-1 text-brand-600 font-semibold text-xs flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              Shipper budget: {formatCurrency(load.budget_max)}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Select truck *</Label>
            <Select onValueChange={(v) => setValue("truck_id", v)} disabled={trucksLoading}>
              <SelectTrigger>
                <SelectValue placeholder={trucksLoading ? "Loading trucks…" : "Choose your truck"} />
              </SelectTrigger>
              <SelectContent>
                {!trucksLoading && trucks?.length === 0 ? (
                  <div className="flex flex-col items-center gap-1.5 py-4 px-3 text-center text-sm text-muted-foreground">
                    <Truck className="w-5 h-5" />
                    <span>No active trucks.</span>
                    <Link href="/driver/trucks" className="text-brand-600 underline font-medium text-xs" onClick={onClose}>
                      Add a truck in My Trucks →
                    </Link>
                  </div>
                ) : (
                  trucks?.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.year} {t.make} {t.model} · {t.plate_number}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {errors.truck_id && <p className="text-destructive text-xs">{errors.truck_id.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Your bid ($) *</Label>
              <Input type="number" placeholder="150000" {...register("amount")} />
              {errors.amount && <p className="text-destructive text-xs">{errors.amount.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>ETA (hours)</Label>
              <Input type="number" placeholder="8" {...register("eta_hours")} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Message to shipper</Label>
            <textarea
              className="w-full min-h-16 px-3 py-2 text-sm border rounded-md resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="I can pick up tomorrow morning..."
              {...register("message")}
            />
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <motion.div className="flex-1" whileTap={{ scale: 0.98 }}>
              <Button type="submit" variant="brand" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Bid"}
              </Button>
            </motion.div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
