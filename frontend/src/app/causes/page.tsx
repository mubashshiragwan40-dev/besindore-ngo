import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Stethoscope,
  Heart,
  Package,
  Leaf,
  Shield,
  CheckCircle2,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SafeImage from "@/components/SafeImage";
import { fetchCauses, RAZORPAY_URL } from "@/lib/api";

export const metadata: Metadata = {
  title: "Causes & Initiatives | Buniyad Educational Society",
  description:
    "Explore child education, health awareness & medicine camps, elderly welfare, ration relief, environment, and road safety drives by Buniyad Educational Society.",
};

const ALL_CAUSES = [
  {
    id: 1,
    title: "Education For Every Child",
    category: "Education",
    image_url: "/images/cause-education.jpg",
    short_summary:
      "Supporting children with learning materials, schooling aid, and mentorship.",
    description:
      "Helping underprivileged children access educational support, study resources, and guidance so they can continue learning.",
    goal_amount: 250000,
    raised_amount: 85000,
  },
  {
    id: 2,
    title: "Health Awareness & Medicine Camps",
    category: "Healthcare",
    image_url: "/images/cause-health.jpg",
    short_summary:
      "Organizing health checkups and essential medicine distribution drives.",
    description:
      "Conducting periodic health camps and medicine support for families who need accessible healthcare.",
    goal_amount: 200000,
    raised_amount: 62000,
  },
  {
    id: 3,
    title: "Old Age Welfare Activities",
    category: "Elderly Care",
    image_url: "/images/cause-elderly.jpg",
    short_summary: "Welfare support and care programs for elderly citizens.",
    description:
      "Supporting senior citizens with respectful care, community engagement, and assistance.",
    goal_amount: 150000,
    raised_amount: 45000,
  },
  {
    id: 4,
    title: "Ration Kit & Relief Support",
    category: "Relief Work",
    image_url: "/images/cause-relief.jpg",
    short_summary:
      "Essential ration kits for families facing economic or emergency hardship.",
    description:
      "Distributing food grains, pulses, flour, and essential household kits to vulnerable families.",
    goal_amount: 180000,
    raised_amount: 74000,
  },
  {
    id: 5,
    title: "Environment Protection Awareness",
    category: "Environment",
    image_url: "/images/cause-environment.jpg",
    short_summary:
      "Plantation and environmental awareness programs across local communities.",
    description:
      "Promoting tree plantation and eco-friendly practices with volunteers and local residents.",
    goal_amount: 100000,
    raised_amount: 38000,
  },
  {
    id: 6,
    title: "Road Safety Advocacy Program",
    category: "Public Safety",
    image_url: "/images/cause-safety.jpg",
    short_summary:
      "Public awareness drives promoting safer roads and responsible habits.",
    description:
      "Raising awareness in Indore on helmet safety, traffic discipline, and accident prevention.",
    goal_amount: 90000,
    raised_amount: 31000,
  },
];

function getCategoryIcon(category: string) {
  const key = category.toLowerCase();
  if (key.includes("edu")) return <BookOpen className="h-3.5 w-3.5" />;
  if (key.includes("health")) return <Stethoscope className="h-3.5 w-3.5" />;
  if (key.includes("elder")) return <Heart className="h-3.5 w-3.5" />;
  if (key.includes("relief")) return <Package className="h-3.5 w-3.5" />;
  if (key.includes("env")) return <Leaf className="h-3.5 w-3.5" />;
  return <Shield className="h-3.5 w-3.5" />;
}

async function CausesGrid() {
  const apiCauses = await fetchCauses();
  const causes = apiCauses.length > 0 ? apiCauses : ALL_CAUSES;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {causes.map((cause: any) => {
        const goal = Number(cause.goal_amount || 0);
        const raised = Number(cause.raised_amount || 0);
        const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;

        return (
          <article
            key={cause.id}
            className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <SafeImage
                src={cause.image_url || "/images/cause-education.jpg"}
                alt={cause.title}
                label={cause.title}
                className="h-48 w-full object-cover"
              />
              <div className="p-5 space-y-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-bold uppercase px-2.5 py-0.5">
                  {getCategoryIcon(cause.category)}
                  {cause.category}
                </span>
                <h2 className="text-lg font-bold text-slate-950">{cause.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {cause.short_summary}
                </p>
                {cause.description && cause.description !== cause.short_summary && (
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {cause.description}
                  </p>
                )}
              </div>
            </div>

            <div className="p-5 pt-2 space-y-3">
              {goal > 0 && (
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-teal-800">
                      ₹{raised.toLocaleString("en-IN")} raised
                    </span>
                    <span className="text-slate-500">
                      Goal: ₹{goal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-linear-to-r from-teal-600 to-amber-500 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                  Open for Support
                </span>
                <a
                  href={RAZORPAY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 hover:bg-teal-700 text-white text-xs font-bold px-4 py-2.5 transition"
                >
                  <span>Support Cause</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-amber-400" />
                </a>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default function CausesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-slate-200/80 bg-white">
          <div className="max-w-7xl mx-auto px-4 py-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-700">
                Programs &amp; Campaigns
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950">
                All Causes &amp; Community Initiatives
              </h1>
              <p className="text-sm sm:text-base text-slate-600">
                Direct support for education, health &amp; medicine camps, senior citizen
                welfare, relief kits, environmental drives, and road safety in Indore.
              </p>
            </div>
            <a
              href={RAZORPAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold px-5 py-3 transition shrink-0 self-start lg:self-auto"
            >
              <span>Donate General Fund</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 py-12">
          <Suspense
            fallback={
              <div className="text-sm text-slate-500 py-8">Loading causes...</div>
            }
          >
            <CausesGrid />
          </Suspense>
        </section>

        <section className="max-w-7xl mx-auto px-4 pb-14">
          <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center sm:text-left">
              <h2 className="text-xl font-extrabold text-slate-950">
                See Our Field Activities in Action
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Browse event photos by activity and year or contact us to volunteer.
              </p>
            </div>
            <div className="flex gap-3 shrink-0">
              <Link
                href="/gallery"
                className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-bold px-5 py-3 transition"
              >
                View Gallery
              </Link>
              <Link
                href="/contact"
                className="rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold px-5 py-3 transition"
              >
                Volunteer
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}