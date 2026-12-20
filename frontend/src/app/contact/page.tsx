"use client";

import { useState } from "react";
import { MapPin, Phone, Mail, Clock, Send, ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { RAZORPAY_URL } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

export default function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [inquiryType, setInquiryType] = useState<"contact" | "volunteer">("contact");
  const [message, setMessage] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg("");
    try {
      const res = await fetch(`${API_BASE}/api/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          inquiry_type: inquiryType,
          message,
        }),
      });
      const data = await res.json();
      setStatusMsg(data.message || "Message received.");
      if (data.success) {
        setFullName("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setStatusMsg("Could not reach backend API. Make sure Express server is running.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="border-b border-slate-200/80 bg-white">
          <div className="max-w-7xl mx-auto px-4 py-12 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700">
              Get In Touch
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950">
              Contact &amp; Volunteer Desk
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Connect with Buniyad Educational Society in Indore for volunteer support,
              community programs, partnerships, or donation assistance.
            </p>
          </div>
        </section>

        {/* Contact Info + Form */}
        <section className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Office Info Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xs">
              <h2 className="text-lg font-bold text-slate-950">Office Details</h2>

              <div className="flex items-start gap-3 text-sm">
                <MapPin className="h-4 w-4 text-teal-700 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-slate-900">Address</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    49, Zakariya Colony, Jhalariya Main Road, Khajrana, Dist.- Indore,
                    Madhya Pradesh 452016
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Phone className="h-4 w-4 text-amber-600 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-slate-900">Phone</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    +91 93298 68777 / 079749 22729
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Mail className="h-4 w-4 text-teal-700 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-slate-900">Email</p>
                  <p className="text-xs text-slate-600 mt-0.5 break-all">
                    buniyadeducationalsociety777@gmail.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-slate-900">Working Hours</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Mon–Sat: 08:00 AM – 06:00 PM (Sunday Closed)
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-950 text-white p-6 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Direct Contribution
              </p>
              <h3 className="text-base font-bold">Support Ongoing Drives Online</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Prefer contributing directly? Use our Razorpay payment page anytime.
              </p>
              <a
                href={RAZORPAY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2.5 transition"
              >
                <span>Open Razorpay Page</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs">
            <h2 className="text-xl font-extrabold text-slate-950 mb-1">
              Send a Message or Volunteer Request
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mb-6">
              Fill out the form below and our team will get back to you.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 XXXXX XXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Inquiry Type
                  </label>
                  <select
                    value={inquiryType}
                    onChange={(e) =>
                      setInquiryType(e.target.value as "contact" | "volunteer")
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  >
                    <option value="contact">General Inquiry</option>
                    <option value="volunteer">Volunteer Registration</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Write your message or how you would like to contribute..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              {statusMsg && (
                <p className="text-sm font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-xl px-4 py-2.5">
                  {statusMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-950 hover:bg-teal-700 text-white text-sm font-bold px-6 py-3 transition"
              >
                <Send className="h-4 w-4 text-amber-400" />
                <span>{submitting ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}