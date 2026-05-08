"use client";

import { motion } from "framer-motion";
import { MapPin, MessageSquare, Shield, BarChart3, Bell, Star, Zap, Globe } from "lucide-react";

const features = [
  { icon: MapPin, title: "Live GPS Tracking", description: "Watch your cargo on a real-time map. Know exactly where your shipment is at all times.", color: "text-brand-500 bg-brand-50" },
  { icon: MessageSquare, title: "In-app Chat", description: "Communicate directly with your driver. No need for phone calls or external apps.", color: "text-blue-500 bg-blue-50" },
  { icon: Shield, title: "Escrow Payments", description: "Your money is held securely until delivery is confirmed. 100% protected.", color: "text-green-500 bg-green-50" },
  { icon: BarChart3, title: "Driver Analytics", description: "Drivers get rich earnings dashboards, trip history, and performance metrics.", color: "text-purple-500 bg-purple-50" },
  { icon: Bell, title: "Smart Notifications", description: "Get instant alerts at every step — driver assigned, en route, arrived, delivered.", color: "text-yellow-500 bg-yellow-50" },
  { icon: Star, title: "Verified Reviews", description: "All ratings are from completed trips. Choose drivers with proven track records.", color: "text-orange-500 bg-orange-50" },
  { icon: Zap, title: "Instant Bidding", description: "Drivers bid in real time. You get market-competitive prices within minutes.", color: "text-red-500 bg-red-50" },
  { icon: Globe, title: "Nationwide Coverage", description: "Serving all 10 provinces. Urban, rural, and intercity routes covered.", color: "text-teal-500 bg-teal-50" },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-brand-600 text-sm font-semibold uppercase tracking-wide">Features</span>
          <h2 className="text-4xl font-extrabold mt-2 mb-4">Everything you need to ship smart</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Built for Zimbabwean roads, designed for modern logistics.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, description, color }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.45, delay: i * 0.07 }}
              whileHover={{ y: -4, scale: 1.01, transition: { duration: 0.2 } }}
              className="p-6 rounded-2xl border hover:shadow-md transition-all cursor-default"
            >
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-4`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
