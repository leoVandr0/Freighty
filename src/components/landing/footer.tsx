import Link from "next/link";
import { Truck } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="bg-gray-950 border-t border-white/5 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg truck-gradient flex items-center justify-center">
                <Truck className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">FreightLoad</span>
            </div>
            <p className="text-gray-400 text-sm">Zimbabwe's most trusted freight marketplace.</p>
          </div>
          {[
            { title: "Product", links: [["Load marketplace", "/marketplace"], ["Driver dashboard", "/driver"], ["Live tracking", "/track"], ["Pricing", "/pricing"]] },
            { title: "Company", links: [["About", "/about"], ["Blog", "/blog"], ["Careers", "/careers"], ["Contact", "/contact"]] },
            { title: "Legal", links: [["Terms", "/terms"], ["Privacy", "/privacy"], ["Cookie policy", "/cookies"]] },
          ].map(({ title, links }) => (
            <div key={title}>
              <h4 className="text-white font-medium mb-4 text-sm">{title}</h4>
              <ul className="space-y-2">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-gray-400 hover:text-white text-sm transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-xs">© {new Date().getFullYear()} FreightLoad. All rights reserved.</p>
          <p className="text-gray-500 text-xs">Made with ❤️ in Zimbabwe</p>
        </div>
      </div>
    </footer>
  );
}
