import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Newspaper } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SafeImage from "@/components/SafeImage";
import { fetchNews, RAZORPAY_URL } from "@/lib/api";

export const metadata: Metadata = {
  title: "News & Field Updates | Buniyad Educational Society",
  description:
    "Latest announcements, health camps, education drives, and community updates from Buniyad Educational Society, Indore.",
};

const FALLBACK_NEWS = [
  {
    id: 1,
    published_at: "2026-12-01",
    title: "Education & Student Support Drives",
    excerpt:
      "Supporting underprivileged learners with educational guidance, study materials, and community programs in Indore.",
    content:
      "Buniyad Educational Society continues its education-focused outreach by supporting children with classroom teaching, study materials, and mentorship.",
    image_url: "/images/cause-education.jpg",
  },
  {
    id: 2,
    published_at: "2026-11-15",
    title: "Health Awareness & Senior Citizen Welfare Camps",
    excerpt:
      "Periodic health checkup camps, medicine support, and welfare initiatives for senior citizens.",
    content:
      "Our healthcare and elderly welfare teams organize awareness sessions, basic checkups, and essential medicine distribution drives across communities in Indore.",
    image_url: "/images/cause-health.jpg",
  },
  {
    id: 3,
    published_at: "2026-10-20",
    title: "Road Safety & Environmental Awareness",
    excerpt:
      "Volunteer-led awareness campaigns in Indore focusing on road safety and environmental care.",
    content:
      "Through community drives, banner outreach, and plantation efforts, volunteers encourage safer commuting habits and cleaner surroundings.",
    image_url: "/images/cause-safety.jpg",
  },
];

async function NewsList() {
  const apiNews = await fetchNews();
  const updates = apiNews.length > 0 ? apiNews : FALLBACK_NEWS;

  return (
    <div className="space-y-6">
      {updates.map((item: any) => (
        <article
          key={item.id}
          className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs grid grid-cols-1 md:grid-cols-12"
        >
          {item.image_url && (
            <div className="md:col-span-4">
              <SafeImage
                src={item.image_url}
                alt={item.title}
                label={item.title}
                className="h-52 md:h-full w-full object-cover"
              />
            </div>
          )}
          <div
            className={
              item.image_url
                ? "md:col-span-8 p-6 sm:p-7 flex flex-col justify-between space-y-4"
                : "md:col-span-12 p-6 sm:p-7 flex flex-col justify-between space-y-4"
            }
          >
            <div className="space-y-2">
              <span className="inline-block rounded-md bg-teal-50 text-teal-800 text-[11px] font-bold uppercase px-2.5 py-0.5">
                {String(item.published_at).slice(0, 10)}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
                {item.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{item.excerpt}</p>
              {item.content && item.content !== item.excerpt && (
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed pt-1">
                  {item.content}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <Link
                href="/gallery"
                className="font-bold text-teal-700 hover:text-amber-600 inline-flex items-center gap-1"
              >
                <span>View event photos</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={RAZORPAY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-slate-800 hover:text-teal-700"
              >
                Contribute Now →
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function NewsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-slate-200/80 bg-white">
          <div className="max-w-7xl mx-auto px-4 py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-700">
                <Newspaper className="h-3.5 w-3.5 text-amber-500" />
                Announcements &amp; Reports
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950">
                News &amp; Field Updates
              </h1>
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
                Recent outreach highlights, community awareness programs, and upcoming
                initiatives from Buniyad Educational Society.
              </p>
            </div>
            <a
              href={RAZORPAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold px-5 py-3 transition shrink-0 self-start sm:self-auto"
            >
              <span>Support Drives</span>
              <ArrowUpRight className="h-4 w-4 text-amber-400" />
            </a>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 py-12">
          <Suspense
            fallback={
              <div className="text-sm text-slate-500 py-8">Loading news updates...</div>
            }
          >
            <NewsList />
          </Suspense>
        </section>
      </main>

      <Footer />
    </div>
  );
}