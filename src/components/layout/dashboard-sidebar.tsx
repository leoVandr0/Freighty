"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Truck, LayoutDashboard, Package, Plus, MapPin, MessageSquare, Star, CreditCard,
  Search, BarChart3, Settings, FileCheck, Users, AlertTriangle, Map, User,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: Record<"driver" | "shipper" | "admin", NavItem[]> = {
  shipper: [
    { href: "/shipper", label: "Dashboard", icon: LayoutDashboard },
    { href: "/shipper/post-load", label: "Post a Load", icon: Plus },
    { href: "/shipper/my-loads", label: "My Loads", icon: Package },
    { href: "/shipper/map", label: "Live Map", icon: Map },
    { href: "/shipper/tracking", label: "Tracking", icon: MapPin },
    { href: "/shipper/chat", label: "Messages", icon: MessageSquare },
    { href: "/shipper/payments", label: "Payments", icon: CreditCard },
    { href: "/shipper/reviews", label: "Reviews", icon: Star },
    { href: "/shipper/payment-methods", label: "Payment Methods", icon: CreditCard },
    { href: "/shipper/profile", label: "Profile", icon: User },
    { href: "/shipper/kyc", label: "Verification", icon: FileCheck },
  ],
  driver: [
    { href: "/driver", label: "Dashboard", icon: LayoutDashboard },
    { href: "/driver/marketplace", label: "Find Loads", icon: Search },
    { href: "/driver/my-bids", label: "My Bids", icon: FileCheck },
    { href: "/driver/kyc", label: "Verification", icon: FileCheck },
    { href: "/driver/active-trip", label: "Active Trip", icon: MapPin },
    { href: "/driver/map", label: "Live Map", icon: Map },
    { href: "/driver/trucks", label: "My Trucks", icon: Truck },
    { href: "/driver/earnings", label: "Earnings", icon: BarChart3 },
    { href: "/driver/chat", label: "Messages", icon: MessageSquare },
    { href: "/driver/payment-methods", label: "Payment Methods", icon: CreditCard },
    { href: "/driver/profile", label: "Profile", icon: User },
    { href: "/driver/settings", label: "Settings", icon: Settings },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/kyc", label: "KYC Review", icon: FileCheck },
    { href: "/admin/payment-verification", label: "Payments", icon: CreditCard },
    { href: "/admin/map", label: "Live Map", icon: Map },
    { href: "/admin/loads", label: "Loads", icon: Package },
    { href: "/admin/deliveries", label: "Deliveries", icon: Truck },
    { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/admin/disputes", label: "Disputes", icon: AlertTriangle },
    { href: "/admin/profile", label: "Profile", icon: User },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ],
};

interface DashboardSidebarProps {
  role: "driver" | "shipper" | "admin";
}

export function DashboardSidebar({ role }: DashboardSidebarProps) {
  const pathname = usePathname();
  const navItems = NAV_ITEMS[role];

  const roleColors: Record<string, string> = {
    driver: "from-brand-500 to-brand-700",
    shipper: "from-blue-500 to-blue-700",
    admin: "from-purple-500 to-purple-700",
  };

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-white border-r min-h-screen">
      <div className="p-5 border-b">
        <Link href="/" className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${roleColors[role]} flex items-center justify-center`}>
            <Truck className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm leading-none">FreightLoad</div>
            <div className="text-xs text-muted-foreground capitalize">{role} portal</div>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link key={href} href={href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-muted-foreground hover:bg-gray-50 hover:text-foreground"
                )}
              >
                <Icon className={cn("w-4 h-4", active ? "text-brand-600" : "")} />
                {label}
                {active && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="ml-auto w-1.5 h-1.5 bg-brand-500 rounded-full"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
