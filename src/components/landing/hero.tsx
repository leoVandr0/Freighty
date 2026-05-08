"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Package, Truck, Shield, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-brand-950">
      {/* Animated background grid */}
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: "linear-gradient(rgba(249,115,22,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(249,115,22,0.3) 1px, transparent 1px)",
        backgroundSize: "60px 60px"
      }} />

      {/* Animated orbs */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 -right-32 w-96 h-96 bg-brand-500 rounded-full blur-3xl opacity-20"
      />
      <motion.div
        animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute -bottom-32 -left-32 w-96 h-96 bg-orange-400 rounded-full blur-3xl opacity-15"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — copy */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/20 rounded-full px-4 py-1.5 mb-6"
            >
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-brand-300 text-sm font-medium">500+ active drivers online</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.05] mb-6"
            >
              Ship anything.
              <br />
              <span className="text-brand-400">Anywhere.</span>
              <br />
              Anytime.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="text-lg text-gray-300 mb-10 max-w-lg"
            >
              Zimbabwe's most trusted freight marketplace. Post a load, get instant bids from verified drivers, and track your cargo live — all in one place.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button size="xl" variant="brand" asChild className="group shadow-lg shadow-brand-500/25">
                <Link href="/auth/register">
                  Post a load now
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" asChild className="border-white/20 text-white bg-white/5 hover:bg-white/10">
                <Link href="/auth/register?role=driver">
                  <Truck className="w-5 h-5" />
                  I&apos;m a driver
                </Link>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="flex items-center gap-6 mt-10"
            >
              <div className="flex -space-x-2">
                {["bg-brand-400", "bg-blue-400", "bg-green-400", "bg-purple-400"].map((c, i) => (
                  <div key={i} className={`w-8 h-8 rounded-full ${c} border-2 border-gray-900`} />
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}
                  <span className="text-yellow-400 text-sm font-semibold ml-1">4.9</span>
                </div>
                <p className="text-gray-400 text-xs">Trusted by 10,000+ shippers</p>
              </div>
            </motion.div>
          </div>

          {/* Right — floating UI mockup */}
          <div className="relative hidden lg:block">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="relative"
            >
              {/* Main card */}
              <div className="glass rounded-2xl p-6 shadow-2xl max-w-sm mx-auto">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg truck-gradient flex items-center justify-center">
                      <Package className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Electronics — 2.4t</div>
                      <div className="text-xs text-muted-foreground">Posted 2 min ago</div>
                    </div>
                  </div>
                  <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium">Open</span>
                </div>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-brand-500 shrink-0" />
                    <span className="text-muted-foreground">From:</span>
                    <span className="font-medium">Harare CBD, HR</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-blue-500 shrink-0" />
                    <span className="text-muted-foreground">To:</span>
                    <span className="font-medium">Bulawayo, BY</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-lg font-bold text-brand-600">$500</div>
                  <Button size="sm" variant="brand">Place bid</Button>
                </div>
              </div>

              {/* Floating bid notification */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1, duration: 0.4 }}
                className="absolute -right-8 top-6 glass rounded-xl p-3 shadow-lg max-w-48"
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                    <Truck className="w-3 h-3 text-green-600" />
                  </div>
                  <span className="text-xs font-semibold">New bid received!</span>
                </div>
                <p className="text-xs text-muted-foreground">Ahmed K. bid $450 · 4h ETA</p>
              </motion.div>

              {/* Floating live tracking */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.3, duration: 0.4 }}
                className="absolute -left-8 bottom-6 glass rounded-xl p-3 shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <motion.div
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-3 h-3 bg-green-400 rounded-full"
                  />
                  <div>
                    <div className="text-xs font-semibold">Live tracking</div>
                    <div className="text-xs text-muted-foreground">ETA: 2h 15min</div>
                  </div>
                </div>
              </motion.div>

              {/* Floating shield */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.6, duration: 0.4 }}
                className="absolute -top-6 left-1/2 -translate-x-1/2 glass rounded-xl px-3 py-2 shadow-lg flex items-center gap-2"
              >
                <Shield className="w-4 h-4 text-brand-500" />
                <span className="text-xs font-medium">Payment secured</span>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Wave divider */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" className="w-full" preserveAspectRatio="none">
          <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="white" />
        </svg>
      </div>
    </section>
  );
}
