"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Package, DollarSign, Loader2, ChevronRight, ChevronLeft, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const schema = z.object({
  title: z.string().min(3, "Enter a descriptive title"),
  cargo_type: z.string(),
  trailer_type: z.string().optional(),
  weight_kg: z.coerce.number().positive("Enter valid weight"),
  urgency: z.string(),
  pickup_address: z.string().min(5),
  pickup_city: z.string().min(2),
  pickup_state: z.string().optional(),
  pickup_lat: z.coerce.number(),
  pickup_lng: z.coerce.number(),
  pickup_date: z.string(),
  pickup_instructions: z.string().optional(),
  dropoff_address: z.string().min(5),
  dropoff_city: z.string().min(2),
  dropoff_state: z.string().optional(),
  dropoff_lat: z.coerce.number(),
  dropoff_lng: z.coerce.number(),
  budget_min: z.coerce.number().optional(),
  budget_max: z.coerce.number().optional(),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const STEPS = [
  { id: 1, label: "Cargo details", icon: Package },
  { id: 2, label: "Route", icon: MapPin },
  { id: 3, label: "Pricing", icon: DollarSign },
];

export function PostLoadForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      cargo_type: "general",
      urgency: "standard",
      pickup_lat: 6.5244, pickup_lng: 3.3792,
      dropoff_lat: 4.8156, dropoff_lng: 7.0498,
    },
  });

  const { register, handleSubmit, formState: { errors }, watch, setValue } = form;

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("loads").insert({
      ...data,
      shipper_id: user.id,
      pickup_country: "ZW",
      dropoff_country: "ZW",
      trailer_type: data.trailer_type as never,
      cargo_type: data.cargo_type as never,
      urgency: data.urgency as never,
      status: "open",
    });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    toast({ title: "Load posted!", description: "Drivers will start bidding shortly." });
    router.push("/shipper/my-loads");
  };

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map(({ id, label, icon: Icon }, i) => (
          <div key={id} className="flex items-center gap-2">
            <motion.div
              animate={{ scale: step === id ? 1.05 : 1 }}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors",
                step === id ? "bg-brand-500 text-white" :
                step > id ? "bg-green-100 text-green-700" : "bg-gray-100 text-muted-foreground"
              )}
            >
              {step > id ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              <span className="hidden sm:block">{label}</span>
            </motion.div>
            {i < STEPS.length - 1 && <div className="w-6 h-px bg-gray-200" />}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <AnimatePresence mode="wait">
          {/* Step 1: Cargo */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Card>
                <CardHeader><CardTitle>Cargo Details</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>Load title *</Label>
                    <Input placeholder="e.g. Electronics shipment to Bulawayo" {...register("title")} />
                    {errors.title && <p className="text-destructive text-xs">{errors.title.message}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Cargo type *</Label>
                      <Select defaultValue="general" onValueChange={(v) => setValue("cargo_type", v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {["general", "refrigerated", "hazardous", "oversized", "livestock", "vehicles", "construction", "electronics", "furniture", "other"].map((t) => (
                            <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Trailer type</Label>
                      <Select onValueChange={(v) => setValue("trailer_type", v)}>
                        <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
                        <SelectContent>
                          {["flatbed", "enclosed", "refrigerated", "tanker", "lowboy", "step_deck", "other"].map((t) => (
                            <SelectItem key={t} value={t} className="capitalize">{t.replace("_", " ")}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Weight (kg) *</Label>
                      <Input type="number" placeholder="2500" {...register("weight_kg")} />
                      {errors.weight_kg && <p className="text-destructive text-xs">{errors.weight_kg.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label>Urgency *</Label>
                      <Select defaultValue="standard" onValueChange={(v) => setValue("urgency", v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="express">Express (+15%)</SelectItem>
                          <SelectItem value="urgent">Urgent (+30%)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Description</Label>
                    <textarea
                      className="w-full min-h-20 px-3 py-2 text-sm border rounded-md resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      placeholder="Any special handling instructions or details..."
                      {...register("description")}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Route */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Card>
                <CardHeader><CardTitle>Pickup & Dropoff</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h4 className="font-medium text-sm flex items-center gap-2">
                      <span className="w-5 h-5 bg-brand-500 rounded-full text-white text-xs flex items-center justify-center">A</span>
                      Pickup location
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2 space-y-1.5">
                        <Label>Address *</Label>
                        <Input placeholder="23 Marina Street" {...register("pickup_address")} />
                        {errors.pickup_address && <p className="text-destructive text-xs">{errors.pickup_address.message}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <Label>City *</Label>
                        <Input placeholder="Harare" {...register("pickup_city")} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>State</Label>
                        <Input placeholder="Harare Province" {...register("pickup_state")} />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Pickup date & time *</Label>
                      <Input type="datetime-local" {...register("pickup_date")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Pickup instructions</Label>
                      <Input placeholder="Ask for John at gate 3..." {...register("pickup_instructions")} />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium text-sm flex items-center gap-2">
                      <span className="w-5 h-5 bg-blue-500 rounded-full text-white text-xs flex items-center justify-center">B</span>
                      Dropoff location
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2 space-y-1.5">
                        <Label>Address *</Label>
                        <Input placeholder="15 Aba Road" {...register("dropoff_address")} />
                        {errors.dropoff_address && <p className="text-destructive text-xs">{errors.dropoff_address.message}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <Label>City *</Label>
                        <Input placeholder="Bulawayo" {...register("dropoff_city")} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>State</Label>
                        <Input placeholder="Bulawayo Province" {...register("dropoff_state")} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Pricing */}
          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Card>
                <CardHeader><CardTitle>Budget & Pricing</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground text-sm">Set a budget range. Drivers will bid within or below your max budget.</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Minimum budget ($)</Label>
                      <Input type="number" placeholder="100000" {...register("budget_min")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Maximum budget ($)</Label>
                      <Input type="number" placeholder="200000" {...register("budget_max")} />
                    </div>
                  </div>
                  <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 text-sm">
                    <div className="font-medium text-brand-700 mb-1">💡 Pricing tip</div>
                    <p className="text-brand-600 text-xs">
                      Based on similar loads, drivers typically charge $0.50–$1.50 per km. A Harare–Bulawayo route (~440km) usually fetches $400–$600.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </Button>

          {step < 3 ? (
            <Button
              type="button"
              variant="brand"
              onClick={() => setStep((s) => Math.min(3, s + 1))}
            >
              Continue <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button type="submit" variant="brand" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post Load"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
