import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  MapPin,
  ShieldCheck,
  Target,
  Users,
  CheckCircle2,
  Phone,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { fetchSiteSettings, RAZORPAY_URL } from "@/lib/api";

export const metadata: Metadata = {
  title: "About Us | Buniyad Educational Society — Indore",
  description:
    "Learn about Buniyad Educational Society's mission, program methodology, monitoring systems, and community welfare work in Indore since 2011.",
};

const FOCUS_AREAS = [
  "Child education & classroom support for underprivileged learners",
  "Free health awareness & essential medicine distribution camps",
  "Welfare, dignity, and community support for senior citizens",
  "Ration kit & emergency relief support for vulnerable families",
  "Environmental protection, tree plantation & cleanliness drives",
  "Road safety advocacy & public awareness campaigns in Indore",
];

async function AboutContent() {
  const s = await fetchSiteSettings();

  const tagline = s.about_tagline || "About Buniyad Educational Society";
  const headline = s.about_headline || "Serving Communities Since 2011 in Indore";
  const body =
    s.about_body ||
    "Buniyad Educational Society is a non-profit organization based in Khajrana, Indore, Madhya Pradesh. Since 2011, we have worked alongside volunteers and educators across child education, health awareness & medicine camps, elderly welfare, road safety advocacy, environmental protection, and essential relief work.";

  const methodology =
    s.about_methodology ||
    "Need-based planning, community outreach, and structured field execution across underserved areas of Indore.";
  const monitoring =
    s.about_monitoring ||
    "Quarterly activity tracking, periodic reviews, and clear beneficiary documentation for every program.";
  const volunteers =
    s.about_volunteers ||
    "Dedicated local volunteers, educators, and community members driving real on-ground impact.";

  return (
    <>
      {/* Hero Banner */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-block rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-teal-800">
              {tagline}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.12]">
              {headline}
            </h1>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-3xl">
              {body}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={RAZORPAY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold px-5 py-3 transition"
              >
                <span>Support Our Mission</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link
                href="/causes"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold px-5 py-3 transition"
              >
                <span>Explore Causes</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-3xl border border-slate-200 bg-slate-50 p-6 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-teal-800">
              Organization Snapshot
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="h-4 w-4 text-amber-600 shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-slate-950">Established 2011</p>
                  <p className="text-xs text-slate-600">Over 15 years of community work</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-teal-700 shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-slate-950">Khajrana, Indore (MP)</p>
                  <p className="text-xs text-slate-600">
                    49, Zakariya Colony, Jhalariya Main Road, 452016
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-slate-950">Structured Governance</p>
                  <p className="text-xs text-slate-600">
                    Planned activities &amp; periodic reporting
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Methodology, Monitoring & Volunteers */}
      <section className="max-w-7xl mx-auto px-4 py-14 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2 shadow-2xs">
            <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-slate-950">Program Methodology</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {methodology}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2 shadow-2xs">
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-slate-950">
              Monitoring &amp; Reporting
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {monitoring}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2 shadow-2xs">
            <div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-slate-950">Volunteer Network</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {volunteers}
            </p>
          </div>
        </div>

        {/* Core Objectives Checklist */}
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700">
              Goals &amp; Objectives
            </span>
            <h2 className="text-2xl font-extrabold text-slate-950 mt-1">
              Key Areas of Community Service
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {FOCUS_AREAS.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 text-sm text-slate-700"
              >
                <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Strip */}
        <div className="rounded-3xl bg-slate-950 text-white p-7 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-xl sm:text-2xl font-extrabold">
              Want to Partner, Donate, or Volunteer?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Reach out to our Indore office for programs, drives, and community support.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/contact"
              className="rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm px-5 py-3 transition"
            >
              Contact Team
            </Link>
            <a
              href="tel:+919329868777"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 hover:border-teal-400 text-white font-semibold text-xs sm:text-sm px-4 py-3 transition"
            >
              <Phone className="h-4 w-4 text-teal-400" />
              <span>+91 93298 68777</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 py-16 text-sm text-slate-500">
              Loading organization details...
            </div>
          }
        >
          <AboutContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}