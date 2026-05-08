"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Truck, Package, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/database";

const schema = z.object({
  full_name: z.string().min(2, "Enter your full name"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(10, "Enter a valid phone number"),
  password: z.string().min(8, "At least 8 characters"),
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: "Passwords don't match",
  path: ["confirm_password"],
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("shipper");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.full_name, phone: data.phone, role },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      },
    });

    if (error) {
      toast({ title: "Registration failed", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    toast({
      title: "Account created!",
      description: "Check your email to verify your account.",
      variant: "success" as never,
    });

    router.push(role === "driver" ? "/driver" : "/shipper");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gray-950 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-brand-900/30 via-gray-950 to-gray-950" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative text-white"
        >
          <div className="text-brand-400 flex items-center gap-3 mb-8">
            <Truck className="w-10 h-10" />
            <span className="text-2xl font-bold">FreightLoad</span>
          </div>
          <h1 className="text-4xl font-bold mb-4 leading-tight">
            Join Zimbabwe's largest freight network
          </h1>
          <p className="text-gray-400 mb-10">
            Whether you move goods or move trucks — FreightLoad connects you.
          </p>
          <div className="space-y-4">
            {["Free to join, no hidden fees", "Verified drivers and shippers", "Real-time load tracking", "Secure escrow payments"].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-brand-400 shrink-0" />
                <span className="text-gray-300">{item}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md py-8"
        >
          <h2 className="text-2xl font-bold mb-1">Create your account</h2>
          <p className="text-muted-foreground mb-6">Get started with FreightLoad today</p>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            {([
              { value: "shipper", icon: Package, label: "I need to ship", sub: "Post loads, track deliveries" },
              { value: "driver", icon: Truck, label: "I'm a driver", sub: "Find loads, earn money" },
            ] as const).map(({ value, icon: Icon, label, sub }) => (
              <motion.button
                key={value}
                type="button"
                onClick={() => setRole(value)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "relative p-4 rounded-xl border-2 text-left transition-colors",
                  role === value ? "border-brand-500 bg-brand-50" : "border-border hover:border-brand-200"
                )}
              >
                <AnimatePresence>
                  {role === value && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-2 right-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-brand-500" />
                    </motion.div>
                  )}
                </AnimatePresence>
                <Icon className={cn("w-6 h-6 mb-2", role === value ? "text-brand-500" : "text-muted-foreground")} />
                <div className={cn("font-semibold text-sm", role === value ? "text-brand-700" : "")}>{label}</div>
                <div className="text-xs text-muted-foreground">{sub}</div>
              </motion.button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Full name</Label>
              <Input placeholder="John Doe" {...register("full_name")} />
              {errors.full_name && <p className="text-destructive text-xs">{errors.full_name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email address</Label>
              <Input type="email" placeholder="you@example.com" {...register("email")} />
              {errors.email && <p className="text-destructive text-xs">{errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Phone number</Label>
              <Input placeholder="+263 77 000 0000" {...register("phone")} />
              {errors.phone && <p className="text-destructive text-xs">{errors.phone.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Password</Label>
                <div className="relative">
                  <Input type={showPassword ? "text" : "password"} placeholder="••••••••" {...register("password")} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-destructive text-xs">{errors.password.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Confirm</Label>
                <Input type="password" placeholder="••••••••" {...register("confirm_password")} />
                {errors.confirm_password && <p className="text-destructive text-xs">{errors.confirm_password.message}</p>}
              </div>
            </div>

            <Button type="submit" className="w-full mt-2" variant="brand" size="lg" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Create account <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
          </p>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            By creating an account you agree to our{" "}
            <Link href="/terms" className="underline">Terms</Link> &amp;{" "}
            <Link href="/privacy" className="underline">Privacy Policy</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
