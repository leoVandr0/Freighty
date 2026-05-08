"use client";

import { motion } from "framer-motion";
import { ClipboardList, Users, Truck, CheckCircle2 } from "lucide-react";

const steps = [
  {
    icon: ClipboardList,
    title: "Post your load",
    description: "Enter pickup & dropoff details, cargo specs, budget, and urgency. Takes under 2 minutes.",
    color: "bg-blue-500",
  },
  {
    icon: Users,
    title: "Receive instant bids",
    description: "Verified drivers near you see your load and place competitive bids with ETAs.",
    color: "bg-purple-500",
  },
  {
    icon: Truck,
    title: "Track live",
    description: "Accept the best bid, pay securely into escrow, and watch your cargo move on the live map.",
    color: "bg-brand-500",
  },
  {
    icon: CheckCircle2,
    title: "Confirm & pay",
    description: "When the load is delivered, confirm receipt and payment is released to the driver. Rate the trip.",
    color: "bg-green-500",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-brand-600 text-sm font-semibold uppercase tracking-wide">How it works</span>
          <h2 className="text-4xl font-extrabold mt-2 mb-4">From post to delivery in 4 steps</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            The simplest way to move cargo across Zimbabwe. No calls, no hassle — just post and track.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map(({ icon: Icon, title, description, color }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="relative bg-white rounded-2xl p-6 shadow-sm border hover:shadow-md transition-shadow"
            >
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 -right-4 w-8 h-0.5 bg-dashed border-t-2 border-dashed border-gray-200 z-10" />
              )}
              <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-3 -left-3 w-7 h-7 bg-brand-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow">
                {i + 1}
              </div>
              <h3 className="font-semibold text-lg mb-2">{title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
