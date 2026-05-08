"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Truck, Plus, CheckCircle2, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import type { Database } from "@/types/database";

type TruckRow = Database["public"]["Tables"]["trucks"]["Row"];

const schema = z.object({
  make: z.string().min(1),
  model: z.string().min(1),
  year: z.coerce.number().min(1990).max(new Date().getFullYear() + 1),
  plate_number: z.string().min(4),
  trailer_type: z.string(),
  max_weight_kg: z.coerce.number().positive(),
});
type FormData = z.infer<typeof schema>;

export function TrucksClient({ trucks: initial, driverId }: { trucks: TruckRow[]; driverId: string | null }) {
  const [trucks, setTrucks] = useState<TruckRow[]>(initial);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { trailer_type: "flatbed" },
  });

  const onSubmit = async (data: FormData) => {
    if (!driverId) return;
    setLoading(true);
    const supabase = createClient();
    const { data: truck, error } = await supabase
      .from("trucks")
      .insert({ ...data, driver_id: driverId, trailer_type: data.trailer_type as never })
      .select()
      .single();

    if (!error && truck) {
      setTrucks((prev) => [truck, ...prev]);
      toast({ title: "Truck added!" });
      setShowForm(false);
      reset();
    } else {
      toast({ title: "Error", description: error?.message, variant: "destructive" });
    }
    setLoading(false);
  };

  return (
    <main className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Your Fleet ({trucks.length})</h2>
        <Button variant="brand" size="sm" onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4" /> Add Truck
        </Button>
      </div>

      {trucks.length === 0 && !showForm ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
          <Truck className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">No trucks yet. Add your first truck to start receiving loads.</p>
          <Button variant="brand" onClick={() => setShowForm(true)}>Add a truck</Button>
        </motion.div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {trucks.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                layout
              >
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
                        <Truck className="w-5 h-5 text-brand-600" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        {t.is_verified && <Badge variant="success">Verified</Badge>}
                        <Badge variant={t.is_active ? "default" : "secondary"}>
                          {t.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                    <div className="font-semibold">{t.year} {t.make} {t.model}</div>
                    <div className="text-xs text-muted-foreground mt-1">{t.plate_number} · {t.trailer_type.replace("_", " ")} · {t.max_weight_kg.toLocaleString()}kg max</div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add truck dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add a Truck</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Make *</Label>
                <Input placeholder="Mercedes" {...register("make")} />
                {errors.make && <p className="text-destructive text-xs">{errors.make.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Model *</Label>
                <Input placeholder="Actros" {...register("model")} />
              </div>
              <div className="space-y-1.5">
                <Label>Year *</Label>
                <Input type="number" placeholder="2020" {...register("year")} />
                {errors.year && <p className="text-destructive text-xs">{errors.year.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Plate number *</Label>
                <Input placeholder="ABC-123-XY" {...register("plate_number")} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Trailer type *</Label>
                <Select defaultValue="flatbed" onValueChange={(v) => setValue("trailer_type", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["flatbed","enclosed","refrigerated","tanker","lowboy","step_deck","other"].map((t) => (
                      <SelectItem key={t} value={t} className="capitalize">{t.replace("_", " ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Max load (kg) *</Label>
                <Input type="number" placeholder="20000" {...register("max_weight_kg")} />
                {errors.max_weight_kg && <p className="text-destructive text-xs">{errors.max_weight_kg.message}</p>}
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="flex-1">Cancel</Button>
              <Button type="submit" variant="brand" className="flex-1" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Truck"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
