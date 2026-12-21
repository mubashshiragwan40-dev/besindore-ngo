import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Layers,
  BookOpen,
  Stethoscope,
  Heart,
  Package,
  Leaf,
  Shield,
  Users,
  Calendar,
  Award,
  Camera,
  Newspaper,
  Phone,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DonateBox from "@/components/DonateBox";
import SafeImage from "@/components/SafeImage";
import { fetchCauses, fetchNews, RAZORPAY_URL } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

const FALLBACK_CAUSES = [
  {
    id: 1,
    title: "Education For Every Child",
    category: "Education",
    image_url: "/images/cause-education.jpg",
    short_summary:
      "Schooling support, books, uniforms, and learning resources for underprivileged children across Indore.",
    goal_amount: 250000,
    raised_amount: 85000,
  },
  {
    id: 2,
    title: "Health Awareness & Medicine Camps",
    category: "Healthcare",
    image_url: "/images/cause-health.jpg",
    short_summary:
      "Periodic health checkup camps and essential medicine distribution for rural and urban families.",
    goal_amount: 200000,
    raised_amount: 62000,
  },
  {
    id: 3,
    title: "Old Age Welfare Activities",
    category: "Elderly Care",
    image_url: "/images/cause-elderly.jpg",
    short_summary:
      "Dignified care, companionship, and community welfare initiatives for senior citizens in need.",
    goal_amount: 150000,
    raised_amount: 45000,
  },
  {
    id: 4,
    title: "Ration Kit & Relief Support",
    category: "Relief Work",
    image_url: "/images/cause-relief.jpg",
    short_summary:
      "Essential food grains, pulses, flour, and household kits distributed to vulnerable daily-wage families.",
    goal_amount: 180000,
    raised_amount: 74000,
  },
  {
    id: 5,
    title: "Environment Protection Awareness",
    category: "Environment",
    image_url: "/images/cause-environment.jpg",
    short_summary:
      "Tree plantation campaigns and community cleanliness drives dedicated to preserving our environment.",
    goal_amount: 100000,
    raised_amount: 38000,
  },
  {
    id: 6,
    title: "Road Safety Advocacy Program",
    category: "Public Safety",
    image_url: "/images/cause-safety.jpg",
    short_summary:
      "Public awareness initiatives in Indore promoting safe driving habits, helmet use, and responsible commuting.",
    goal_amount: 90000,
    raised_amount: 31000,
  },
];

const FALLBACK_NEWS = [
  {
    id: 1,
    published_at: "2026-12-01",
    title: "Education & Student Support Drives",
    excerpt:
      "Supporting underprivileged learners with educational guidance, study materials, and community programs in Indore.",
    image_url: "/images/cause-education.jpg",
  },
  {
    id: 2,
    published_at: "2026-11-15",
    title: "Health Awareness & Senior Citizen Welfare Camps",
    excerpt:
      "Periodic health checkup camps, medicine support, and welfare initiatives for senior citizens.",
    image_url: "/images/cause-health.jpg",
  },
  {
    id: 3,
    published_at: "2026-10-20",
    title: "Road Safety & Environmental Awareness",
    excerpt:
      "Volunteer-led awareness campaigns in Indore focusing on road safety and environmental care.",
    image_url: "/images/cause-safety.jpg",
  },
];

const IMPACT_TIERS = [
  {
    amount: "₹500",
    title: "Learning Essentials",
    desc: "Contributes toward notebooks, stationery, and study aids for young learners.",
  },
  {
    amount: "₹1,100",
    title: "Health & Medicine Aid",
    desc: "Supports basic checkups and essential medicine support during community health camps.",
  },
  {
    amount: "₹2,500",
    title: "Family Ration Support",
    desc: "Helps provide staple grains, pulses, and daily essentials for a family in need.",
  },
  {
    amount: "₹5,100",
    title: "Community Drive Sponsor",
    desc: "Supports awareness campaigns, educational programs, and elderly welfare outreach.",
  },
];

const GALLERY_PREVIEW_FALLBACKS = [
  {
    id: 1,
    title: "Academy & Annual Functions",
    tag: "Annual Events",
    src: "/images/gallery-academy-1.jpg",
  },
  {
    id: 2,
    title: "Road Safety Awareness",
    tag: "Indore Drive",
    src: "/images/gallery-4.jpg",
  },
  {
    id: 3,
    title: "Classroom & Learning",
    tag: "Education",
    src: "/images/gallery-1.jpg",
  },
  {
    id: 4,
    title: "Health & Medicine Camps",
    tag: "Healthcare",
    src: "/images/gallery-2.jpg",
  },
];

interface GalleryAlbumApi {
  id: number;
  event_year?: number;
  title?: string;
  cover_image_url?: string;
  photos?: Array<{ image_url?: string }>;
}

async function fetchHomeGalleryAlbums(): Promise<GalleryAlbumApi[]> {
  try {
    const res = await fetch(`${API_BASE}/api/gallery`, { cache: "no-store" });
    if (!res.ok) return [];
    const json = await res.json();
    return json?.success && Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

function getCauseIcon(category: string) {
  const key = category.toLowerCase();
  if (key.includes("edu")) return <BookOpen className="h-4 w-4" />;
  if (key.includes("health")) return <Stethoscope className="h-4 w-4" />;
  if (key.includes("elder")) return <Heart className="h-4 w-4" />;
  if (key.includes("relief")) return <Package className="h-4 w-4" />;
  if (key.includes("env")) return <Leaf className="h-4 w-4" />;
  return <Shield className="h-4 w-4" />;
}

async function HomeCausesSection() {
  const apiCauses = await fetchCauses();
  const causes = (apiCauses.length > 0 ? apiCauses : FALLBACK_CAUSES).slice(0, 6);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {causes.map((cause) => {
        const goal = Number(cause.goal_amount || 0);
        const raised = Number(cause.raised_amount || 0);
        const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;

        return (
          <article
            key={cause.id}
            className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <SafeImage
                src={cause.image_url || "/images/cause-education.jpg"}
                alt={cause.title}
                label={cause.title}
                className="h-48 w-full object-cover"
              />
              <div className="p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-teal-50 text-teal-800 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5">
                    {getCauseIcon(cause.category)}
                    {cause.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-950">{cause.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {cause.short_summary}
                </p>
              </div>
            </div>

            <div className="px-5 pb-5 pt-2 space-y-3">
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

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                  Active Drive
                </span>
                <a
                  href={RAZORPAY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-teal-700 hover:text-amber-600 inline-flex items-center gap-1"
                >
                  <span>Donate</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

async function HomeGallerySection() {
  const apiAlbums = await fetchHomeGalleryAlbums();

  const items = GALLERY_PREVIEW_FALLBACKS.map((slot, index) => {
    const album = apiAlbums[index];
    const firstPhotoSrc =
      album?.photos?.[0]?.image_url || album?.cover_image_url || slot.src;

    return {
      id: album?.id ?? slot.id,
      title: album?.title || slot.title,
      tag: album?.event_year ? `Year ${album.event_year}` : slot.tag,
      src: firstPhotoSrc,
    };
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {items.map((item) => (
        <Link
          key={item.id}
          href="/gallery"
          className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:shadow-md transition"
        >
          <div className="overflow-hidden">
            <SafeImage
              src={item.src}
              alt={item.title}
              label={item.title}
              className="h-44 w-full object-cover group-hover:scale-105 transition duration-300"
            />
          </div>
          <div className="p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              {item.tag}
            </span>
            <h3 className="text-sm font-bold text-slate-950 mt-0.5">
              {item.title}
            </h3>
          </div>
        </Link>
      ))}
    </div>
  );
}

async function HomeNewsSection() {
  const apiNews = await fetchNews();
  const newsList = (apiNews.length > 0 ? apiNews : FALLBACK_NEWS).slice(0, 3);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {newsList.map((item) => (
        <article
          key={item.id}
          className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs flex flex-col"
        >
          {item.image_url && (
            <SafeImage
              src={item.image_url}
              alt={item.title}
              label={item.title}
              className="h-40 w-full object-cover"
            />
          )}
          <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase text-teal-700">
                {String(item.published_at).slice(0, 10)}
              </span>
              <h3 className="text-base font-bold text-slate-950">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                {item.excerpt}
              </p>
            </div>
            <Link
              href="/news"
              className="text-xs font-bold text-teal-700 hover:text-amber-600 inline-flex items-center gap-1 pt-2"
            >
              <span>Read update</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* 1. Hero Section with Live Donate Box */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
          <div className="max-w-7xl mx-auto px-4 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50/70 px-3.5 py-1 text-xs font-semibold text-teal-800">
                <Layers className="h-3.5 w-3.5 text-amber-500" />
                <span>Buniyad Educational Society • Est. 2011 • Indore</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.12]">
                Modern Community Action for{" "}
                <span className="text-teal-700">Education, Health</span> &amp;{" "}
                <span className="text-amber-600">Dignity</span>
              </h1>

              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl">
                &ldquo;Save the poor and make the world happy.&rdquo; We run structured field
                initiatives across Indore supporting children&apos;s education, medical
                awareness camps, senior citizen care, road safety, and relief drives.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/causes"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-3 transition"
                >
                  <span>Explore All Causes</span>
                  <ArrowUpRight className="h-4 w-4 text-amber-400" />
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold px-5 py-3 transition"
                >
                  <span>View Event Gallery</span>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-5 border-t border-slate-100 max-w-xl">
                <div>
                  <p className="text-2xl font-extrabold text-slate-950">2011</p>
                  <p className="text-xs text-slate-500">Founded in Indore</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-teal-700">6+</p>
                  <p className="text-xs text-slate-500">Active Welfare Pillars</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-amber-600">15+ Yrs</p>
                  <p className="text-xs text-slate-500">Community Outreach</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <DonateBox />
            </div>
          </div>
        </section>

        {/* 2. Key Pillars & About Snapshot */}
        <section className="max-w-7xl mx-auto px-4 py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs flex gap-4">
              <div className="h-11 w-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-950">Program Methodology</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Need-based planning, community outreach, and structured field execution
                  across Indore.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs flex gap-4">
              <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-950">Monitoring &amp; Reporting</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Quarterly activity tracking, periodic reviews, and clear beneficiary
                  documentation.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs flex gap-4">
              <div className="h-11 w-11 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-950">Dedicated Volunteers</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Local volunteers, educators, and community members driving real
                  on-ground impact.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-700">
                About Buniyad Educational Society
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                Serving Communities in Indore With Compassion Since 2011
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Based in Khajrana, Indore, Buniyad Educational Society works to uplift
                underserved families through child education, health awareness &amp;
                medicine camps, elderly welfare, road safety advocacy, environmental
                protection, and timely relief support.
              </p>
            </div>
            <Link
              href="/about"
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-slate-300 hover:border-teal-600 hover:text-teal-700 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-900 transition"
            >
              <span>Read Our Story</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* 3. All 6 Core Causes Grid */}
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
                Core Programs
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mt-1">
                Our Active Causes &amp; Initiatives
              </h2>
            </div>
            <Link
              href="/causes"
              className="text-sm font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1"
            >
              <span>View all programs</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="text-sm text-slate-500 py-6">Loading causes...</div>
            }
          >
            <HomeCausesSection />
          </Suspense>
        </section>

        {/* 4. How Your Contribution Helps (Impact Tiers) */}
        <section className="border-y border-slate-200/80 bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-700">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Transparent Giving
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                How Your Donation Makes an Impact
              </h2>
              <p className="text-sm text-slate-600">
                Every contribution directly strengthens our education, healthcare, relief,
                and community awareness programs.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {IMPACT_TIERS.map((tier) => (
                <div
                  key={tier.amount}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-col justify-between hover:border-teal-500 transition"
                >
                  <div className="space-y-2">
                    <p className="text-3xl font-extrabold text-slate-950">{tier.amount}</p>
                    <h3 className="text-sm font-bold text-teal-800">{tier.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{tier.desc}</p>
                  </div>
                  <a
                    href={RAZORPAY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 hover:bg-teal-700 text-white text-xs font-bold py-2.5 transition"
                  >
                    <span>Give {tier.amount}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-amber-400" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Gallery Preview */}
        <section className="max-w-7xl mx-auto px-4 py-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-700">
                <Camera className="h-3.5 w-3.5 text-amber-500" />
                Field Archive
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mt-1">
                Moments From Our Drives &amp; Events
              </h2>
            </div>
            <Link
              href="/gallery"
              className="text-sm font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1"
            >
              <span>Open full gallery</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="text-sm text-slate-500 py-6">Loading gallery preview...</div>
            }
          >
            <HomeGallerySection />
          </Suspense>
        </section>

        {/* 6. Latest News & Updates */}
        <section className="max-w-7xl mx-auto px-4 pb-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-700">
                <Newspaper className="h-3.5 w-3.5 text-amber-500" />
                Announcements
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mt-1">
                Latest News &amp; Field Updates
              </h2>
            </div>
            <Link
              href="/news"
              className="text-sm font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1"
            >
              <span>All news updates</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="text-sm text-slate-500 py-6">Loading updates...</div>
            }
          >
            <HomeNewsSection />
          </Suspense>
        </section>

        {/* 7. Volunteer CTA Banner */}
        <section className="max-w-7xl mx-auto px-4 pb-16">
          <div className="rounded-3xl bg-slate-950 text-white p-8 sm:p-12 border border-slate-800 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-2.5 max-w-2xl text-center lg:text-left">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
                Get Involved
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Join as a Volunteer or Partner With Us in Indore
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Support our classroom sessions, medical awareness camps, road safety
                campaigns, and relief distribution drives.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <Link
                href="/contact"
                className="rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3.5 transition"
              >
                Register as Volunteer
              </Link>
              <a
                href="tel:+919329868777"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 hover:border-teal-400 text-white font-semibold text-sm px-5 py-3.5 transition"
              >
                <Phone className="h-4 w-4 text-teal-400" />
                <span>+91 93298 68777</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}