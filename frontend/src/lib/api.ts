const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
export const RAZORPAY_URL =
  process.env.NEXT_PUBLIC_RAZORPAY_URL ||
  "https://pages.razorpay.com/pl_HrPIKU6meXQiMP/view";

export interface CauseItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  short_summary: string;
  description: string;
  image_url: string;
  goal_amount: string | number;
  raised_amount: string | number;
  is_featured: number;
}

export interface NewsItem {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image_url: string | null;
  published_at: string;
}

export async function fetchCauses(): Promise<CauseItem[]> {
  try {
    const res = await fetch(`${API_BASE}/api/causes`);
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

export async function fetchNews(): Promise<NewsItem[]> {
  try {
    const res = await fetch(`${API_BASE}/api/news`);
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

export async function fetchSiteSettings(): Promise<Record<string, string>> {
  try {
    const res = await fetch(`${API_BASE}/api/site-settings`);
    if (!res.ok) return {};
    const json = await res.json();
    return json.data && typeof json.data === "object" ? json.data : {};
  } catch {
    return {};
  }
}

export async function initiateDonation(payload: {
  donor_name: string;
  donor_email: string;
  donor_phone: string;
  cause_slug?: string;
  frequency: "one_time" | "monthly";
  amount: number;
}) {
  const res = await fetch(`${API_BASE}/api/donations/initiate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}