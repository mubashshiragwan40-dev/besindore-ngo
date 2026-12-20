"use client";

import { useState } from "react";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { initiateDonation, RAZORPAY_URL } from "@/lib/api";

const PRESET_AMOUNTS = [500, 1100, 2500, 5100];
const CAUSES = [
  { slug: "general-fund", label: "Where Most Needed (General Fund)" },
  { slug: "education-for-every-child", label: "Education For Every Child" },
  { slug: "health-awareness-medicine-camps", label: "Health Awareness & Medicine Camps" },
  { slug: "old-age-welfare-care", label: "Old Age Welfare Activities" },
  { slug: "ration-kit-relief-support", label: "Ration Kit & Relief Support" },
  { slug: "environment-road-safety-drives", label: "Environment & Road Safety Drives" },
];

export default function DonateBox() {
  const [frequency, setFrequency] = useState<"one_time" | "monthly">("one_time");
  const [amount, setAmount] = useState<number>(1100);
  const [causeSlug, setCauseSlug] = useState<string>("general-fund");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await initiateDonation({
        donor_name: donorName,
        donor_email: donorEmail,
        donor_phone: donorPhone,
        cause_slug: causeSlug,
        frequency,
        amount,
      });
      const targetUrl = result?.razorpay_url || RAZORPAY_URL;
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    } catch {
      window.open(RAZORPAY_URL, "_blank", "noopener,noreferrer");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleDonate}
      className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xl shadow-slate-900/5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-teal-700">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Direct Contribution
          </span>
          <h2 className="text-xl font-bold text-slate-950 mt-0.5">
            Fund a Cause Today
          </h2>
        </div>
        <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-semibold text-amber-800">
          INR • Razorpay
        </span>
      </div>

      {/* Frequency */}
      <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setFrequency("one_time")}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            frequency === "one_time"
              ? "bg-slate-950 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          One-Time Gift
        </button>
        <button
          type="button"
          onClick={() => setFrequency("monthly")}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            frequency === "monthly"
              ? "bg-slate-950 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Monthly Recurring
        </button>
      </div>

      {/* Cause */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Program / Cause
        </label>
        <select
          value={causeSlug}
          onChange={(e) => setCauseSlug(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
        >
          {CAUSES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Amounts */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Select Amount (₹)
        </label>
        <div className="grid grid-cols-4 gap-2 mb-2">
          {PRESET_AMOUNTS.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setAmount(val)}
              className={`rounded-xl border py-2 text-xs font-bold transition ${
                amount === val
                  ? "border-teal-700 bg-teal-50 text-teal-900"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              ₹{val.toLocaleString("en-IN")}
            </button>
          ))}
        </div>
        <input
          type="number"
          min={1}
          required
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          placeholder="Custom amount in INR"
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
        />
      </div>

      {/* Donor Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input
          type="text"
          required
          placeholder="Full Name"
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
        />
        <input
          type="email"
          required
          placeholder="Email"
          value={donorEmail}
          onChange={(e) => setDonorEmail(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
        />
        <input
          type="tel"
          required
          placeholder="Phone"
          value={donorPhone}
          onChange={(e) => setDonorPhone(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 text-sm transition shadow-sm"
      >
        <span>
          {loading
            ? "Opening Checkout..."
            : `Continue with ₹${Number(amount || 0).toLocaleString("en-IN")}`}
        </span>
        <ArrowRight className="h-4 w-4" />
      </button>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
        <span>Encrypted checkout via Razorpay Payment Page</span>
      </div>
    </form>
  );
}