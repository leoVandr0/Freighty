"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Truck, Package } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="py-24 bg-gray-950 relative overflow-hidden">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-5"
      >
        <div className="w-full h-full rounded-full border-2 border-dashed border-brand-500" />
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid lg:grid-cols-2 gap-12">
          {[
            {
              icon: Package,
              tag: "For Shippers",
              title: "Ready to ship smarter?",
              body: "Post your first load for free. Get instant bids from verified drivers in minutes.",
              cta: "Post a load",
              href: "/auth/register",
              bg: "from-brand-600 to-brand-800",
            },
            {
              icon: Truck,
              tag: "For Drivers",
              title: "Find loads near you",
              body: "Join thousands of drivers already earning on FreightLoad. Set your schedule, pick your loads.",
              cta: "Join as driver",
              href: "/auth/register?role=driver",
              bg: "from-blue-600 to-blue-800",
            },
          ].map(({ icon: Icon, tag, title, body, cta, href, bg }, i) => (
            <motion.div
              key={tag}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className={`bg-gradient-to-br ${bg} rounded-2xl p-8 text-white relative overflow-hidden`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16" />
              <span className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-4 block">{tag}</span>
              <Icon className="w-10 h-10 mb-4 text-white/80" />
              <h3 className="text-2xl font-bold mb-3">{title}</h3>
              <p className="text-white/75 mb-6">{body}</p>
              <Button
                size="lg"
                className="bg-white text-gray-900 hover:bg-gray-100 font-semibold group"
                asChild
              >
                <Link href={href}>
                  {cta}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
