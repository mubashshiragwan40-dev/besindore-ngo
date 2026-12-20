"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight, Phone } from "lucide-react";
import { RAZORPAY_URL } from "@/lib/api";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/causes", label: "Causes" },
  { href: "/gallery", label: "Gallery" },
  { href: "/news", label: "News" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoSrc, setLogoSrc] = useState("/images/logo.jpg");

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80">
      {/* Slim Top Utility Strip */}
      <div className="bg-slate-950 text-slate-300 text-[11px] py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            Buniyad Educational Society • 49, Zakariya Colony, Khajrana, Indore, MP 452016
          </span>
          <div className="flex items-center gap-4">
            <a
              href="tel:+919329868777"
              className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 font-medium"
            >
              <Phone className="h-3 w-3" />
              +91 93298 68777
            </a>
            <span className="hidden sm:inline text-slate-500">|</span>
            <span className="hidden sm:inline">Mon–Sat: 08:00 AM – 06:00 PM</span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 h-18 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img
            src={logoSrc}
            alt="Buniyad Educational Society Logo"
            onError={() => setLogoSrc("/images/logo.png")}
            className="h-11 w-auto max-w-47.5 object-contain"
          />
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`py-1.5 transition relative ${
                  active
                    ? "text-teal-700 font-semibold"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-amber-500" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <a
            href={RAZORPAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 hover:bg-teal-700 text-white text-xs font-semibold px-5 py-2.5 transition shadow-sm"
          >
            <span>Donate Now</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-amber-400" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Menu"
          className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                pathname === item.href
                  ? "bg-teal-50 text-teal-800 font-semibold"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <a
            href={RAZORPAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 text-white text-sm font-semibold py-2.5"
          >
            <span>Donate Now</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      )}
    </header>
  );
}