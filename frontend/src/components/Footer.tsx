import { Suspense } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, ArrowUpRight } from "lucide-react";
import CopyrightYear from "@/components/CopyrightYear";
import { RAZORPAY_URL } from "@/lib/api";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-4 gap-10 text-sm">
        <div className="md:col-span-2 space-y-3">
          <p className="text-lg font-bold text-white tracking-tight">
            Buniyad Educational Society
          </p>
          <p className="text-slate-400 text-xs leading-relaxed max-w-md">
            &ldquo;Save the poor and make the world happy.&rdquo; Empowering children,
            supporting elderly welfare, conducting health &amp; medicine camps, and
            organizing community relief programs in Indore since 2011.
          </p>
          <div className="pt-2">
            <a
              href={RAZORPAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2 transition"
            >
              <span>Contribute via Razorpay</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          <p className="font-semibold text-white uppercase tracking-wider mb-3">
            Navigation
          </p>
          <div className="flex flex-col gap-2 text-slate-400">
            <Link href="/about" className="hover:text-white transition">About Us</Link>
            <Link href="/causes" className="hover:text-white transition">Causes &amp; Projects</Link>
            <Link href="/gallery" className="hover:text-white transition">Event Gallery</Link>
            <Link href="/news" className="hover:text-white transition">News &amp; Updates</Link>
            <Link href="/contact" className="hover:text-white transition">Contact &amp; Volunteer</Link>
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          <p className="font-semibold text-white uppercase tracking-wider mb-3">
            Indore Office
          </p>
          <p className="flex items-start gap-2 text-slate-400">
            <MapPin className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
            <span>49, Zakariya Colony, Jhalariya Main Road, Khajrana, Indore, MP 452016</span>
          </p>
          <p className="flex items-center gap-2 text-slate-400">
            <Phone className="h-4 w-4 text-teal-400 shrink-0" />
            <span>+91 93298 68777 / 079749 22729</span>
          </p>
          <p className="flex items-center gap-2 text-slate-400">
            <Mail className="h-4 w-4 text-teal-400 shrink-0" />
            <span>buniyadeducationalsociety777@gmail.com</span>
          </p>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-5 px-4 text-center text-[11px] text-slate-500">
        ©{" "}
        <Suspense fallback="2026">
          <CopyrightYear />
        </Suspense>{" "}
        Buniyad Educational Society, Indore. All rights reserved.
      </div>
    </footer>
  );
}