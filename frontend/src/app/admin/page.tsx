"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  LogOut,
  Plus,
  Trash2,
  FolderPlus,
  ImagePlus,
  Newspaper,
  HeartHandshake,
  MessageSquare,
  Sliders,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

interface CauseRow {
  id: number;
  title: string;
  category: string;
  short_summary: string;
  image_url: string;
  goal_amount: string | number;
  raised_amount: string | number;
}

interface PhotoRow {
  id: number;
  album_id: number;
  image_url: string;
  caption: string | null;
}

interface AlbumRow {
  id: number;
  event_year: number;
  title: string;
  description: string | null;
  cover_image_url: string;
  photos: PhotoRow[];
}

interface DonationRow {
  id: number;
  donor_name: string;
  donor_email: string;
  donor_phone: string;
  cause_slug: string | null;
  frequency: string;
  amount: string | number;
  currency: string;
  status: string;
  created_at: string;
}

interface InquiryRow {
  id: number;
  inquiry_type: string;
  full_name: string;
  email: string;
  phone: string | null;
  message: string;
  created_at: string;
}

export default function AdminPage() {
  const [token, setToken] = useState<string>("");
  const [loginEmail, setLoginEmail] = useState("admin@besindore.org");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [stats, setStats] = useState({ causes: 0, albums: 0, photos: 0, news: 0 });
  const [causes, setCauses] = useState<CauseRow[]>([]);
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [donations, setDonations] = useState<DonationRow[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [feedback, setFeedback] = useState("");

  // New Cause Form
  const [causeTitle, setCauseTitle] = useState("");
  const [causeCategory, setCauseCategory] = useState("Education");
  const [causeSummary, setCauseSummary] = useState("");
  const [causeImage, setCauseImage] = useState("/images/cause-education.jpg");
  const [causeGoal, setCauseGoal] = useState("150000");

  // New Album Form
  const [albumYear, setAlbumYear] = useState("2026");
  const [albumTitle, setAlbumTitle] = useState("");
  const [albumDesc, setAlbumDesc] = useState("");
  const [albumCover, setAlbumCover] = useState("/images/gallery-1.jpg");

  // Single Photo Form
  const [selectedAlbumId, setSelectedAlbumId] = useState("");
  const [photoUrl, setPhotoUrl] = useState("/images/gallery-1.jpg");
  const [photoCaption, setPhotoCaption] = useState("");

  // Bulk Photo Upload Form
  const [bulkFiles, setBulkFiles] = useState<File[]>([]);
  const [bulkCaptionPrefix, setBulkCaptionPrefix] = useState("");
  const [uploadingBulk, setUploadingBulk] = useState(false);

  // New News Form
  const [newsTitle, setNewsTitle] = useState("");
  const [newsExcerpt, setNewsExcerpt] = useState("");
  const [newsDate, setNewsDate] = useState("2026-12-18");

  // About & SEO Settings Form
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [aboutHeadline, setAboutHeadline] = useState("");
  const [aboutBody, setAboutBody] = useState("");

  useEffect(() => {
    const saved =
      typeof window !== "undefined" ? localStorage.getItem("bes_admin_token") : "";
    if (saved) {
      setToken(saved);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadAdminData(token);
    }
  }, [token]);

  async function loadAdminData(jwtToken: string) {
    try {
      const [overviewRes, causesRes, galleryRes, settingsRes] = await Promise.all([
        fetch(`${API_BASE}/api/admin/overview`, {
          headers: { Authorization: `Bearer ${jwtToken}` },
        }),
        fetch(`${API_BASE}/api/causes`),
        fetch(`${API_BASE}/api/gallery`),
        fetch(`${API_BASE}/api/site-settings`),
      ]);

      if (overviewRes.status === 401 || overviewRes.status === 403) {
        handleLogout();
        return;
      }

      const overviewJson = await overviewRes.json();
      const causesJson = await causesRes.json();
      const galleryJson = await galleryRes.json();
      const settingsJson = await settingsRes.json();

      if (overviewJson.success) {
        setStats(overviewJson.stats || { causes: 0, albums: 0, photos: 0, news: 0 });
        setDonations(overviewJson.donations || []);
        setInquiries(overviewJson.inquiries || []);
      }
      if (causesJson.success) {
        setCauses(causesJson.data || []);
      }
      if (galleryJson.success) {
        const list: AlbumRow[] = galleryJson.data || [];
        setAlbums(list);
        if (list.length === 0) {
          setSelectedAlbumId("");
        } else if (!list.some((a) => String(a.id) === selectedAlbumId)) {
          setSelectedAlbumId(String(list[0].id));
        }
      }
      if (settingsJson.success && settingsJson.data) {
        setSeoTitle(settingsJson.data.seo_title || "");
        setSeoDescription(settingsJson.data.seo_description || "");
        setAboutHeadline(settingsJson.data.about_headline || "");
        setAboutBody(settingsJson.data.about_body || "");
      }
    } catch {
      setFeedback(
        "Unable to connect to backend API. Ensure Express & MySQL are running."
      );
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setAuthError(data.message || "Login failed.");
        return;
      }
      localStorage.setItem("bes_admin_token", data.token);
      setToken(data.token);
      setLoginPassword("");
    } catch {
      setAuthError("Backend server unreachable.");
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("bes_admin_token");
    setToken("");
  }

  async function handleAddCause(e: React.FormEvent) {
    e.preventDefault();
    setFeedback("");
    const res = await fetch(`${API_BASE}/api/admin/causes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: causeTitle,
        category: causeCategory,
        short_summary: causeSummary,
        image_url: causeImage,
        goal_amount: Number(causeGoal) || 0,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setCauseTitle("");
      setCauseSummary("");
      setFeedback("New cause added successfully.");
      loadAdminData(token);
    } else {
      setFeedback(data.message || "Could not add cause.");
    }
  }

  async function handleDeleteCause(id: number) {
    await fetch(`${API_BASE}/api/admin/causes/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setFeedback("Cause removed.");
    loadAdminData(token);
  }

  async function handleAddAlbum(e: React.FormEvent) {
    e.preventDefault();
    setFeedback("");
    const res = await fetch(`${API_BASE}/api/admin/albums`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        event_year: Number(albumYear),
        title: albumTitle,
        description: albumDesc,
        cover_image_url: albumCover,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setAlbumTitle("");
      setAlbumDesc("");
      setSelectedAlbumId(String(data.id));
      setFeedback("Yearly event album created.");
      loadAdminData(token);
    } else {
      setFeedback(data.message || "Could not create album.");
    }
  }

  async function handleDeleteAlbum(id: number, title: string) {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Delete album "${title}" and all photos inside it?`)
    ) {
      return;
    }
    const res = await fetch(`${API_BASE}/api/admin/albums/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setFeedback(data.message || "Album deleted.");
    loadAdminData(token);
  }

  async function handleAddPhoto(e: React.FormEvent) {
    e.preventDefault();
    setFeedback("");
    const res = await fetch(`${API_BASE}/api/admin/photos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        album_id: Number(selectedAlbumId),
        image_url: photoUrl,
        caption: photoCaption,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setPhotoCaption("");
      setFeedback("Photo added to gallery album.");
      loadAdminData(token);
    } else {
      setFeedback(data.message || "Could not add photo.");
    }
  }

  async function handleBulkUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAlbumId || bulkFiles.length === 0) {
      setFeedback("Please select an event album and at least one photo.");
      return;
    }
    setFeedback("");
    setUploadingBulk(true);
    try {
      const formData = new FormData();
      formData.append("album_id", selectedAlbumId);
      formData.append("caption_prefix", bulkCaptionPrefix);
      bulkFiles.forEach((file) => formData.append("photos", file));

      const res = await fetch(`${API_BASE}/api/admin/photos/bulk-upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setBulkFiles([]);
        setBulkCaptionPrefix("");
        setFeedback(data.message || `${data.count} photos uploaded successfully.`);
        loadAdminData(token);
      } else {
        setFeedback(data.message || "Bulk upload failed.");
      }
    } catch {
      setFeedback("Network error while uploading photos.");
    } finally {
      setUploadingBulk(false);
    }
  }

  async function handleDeletePhoto(id: number) {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Delete this photo from the gallery?")
    ) {
      return;
    }
    await fetch(`${API_BASE}/api/admin/photos/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setFeedback("Photo removed.");
    loadAdminData(token);
  }

  async function handleAddNews(e: React.FormEvent) {
    e.preventDefault();
    setFeedback("");
    const res = await fetch(`${API_BASE}/api/admin/news`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: newsTitle,
        excerpt: newsExcerpt,
        published_at: newsDate,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setNewsTitle("");
      setNewsExcerpt("");
      setFeedback("News update published.");
      loadAdminData(token);
    } else {
      setFeedback(data.message || "Could not publish news.");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setFeedback("");
    const res = await fetch(`${API_BASE}/api/admin/site-settings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        seo_title: seoTitle,
        seo_description: seoDescription,
        about_headline: aboutHeadline,
        about_body: aboutBody,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setFeedback("About & SEO settings saved to MySQL.");
    } else {
      setFeedback(data.message || "Could not update settings.");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-12">
        {!token ? (
          <div className="max-w-md mx-auto rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                  Buniyad Admin Console
                </p>
                <h1 className="text-xl font-extrabold text-slate-950">Admin Sign In</h1>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              {authError && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-xl bg-slate-950 hover:bg-teal-700 text-white text-sm font-bold py-3 transition"
              >
                {loggingIn ? "Signing In..." : "Sign In to Admin Panel"}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-teal-700">
                  Buniyad Educational Society • Indore
                </span>
                <h1 className="text-3xl font-extrabold text-slate-950 mt-0.5">
                  Admin Control Panel
                </h1>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>

            {feedback && (
              <div className="rounded-2xl bg-teal-50 border border-teal-200 px-4 py-3 text-xs font-bold text-teal-900">
                {feedback}
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-semibold text-slate-500">Active Causes</p>
                <p className="text-2xl font-extrabold text-slate-950 mt-1">
                  {stats.causes}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-semibold text-slate-500">Event Albums</p>
                <p className="text-2xl font-extrabold text-teal-700 mt-1">
                  {stats.albums}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-semibold text-slate-500">Gallery Photos</p>
                <p className="text-2xl font-extrabold text-amber-600 mt-1">
                  {stats.photos}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-semibold text-slate-500">News Posts</p>
                <p className="text-2xl font-extrabold text-slate-950 mt-1">
                  {stats.news}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={handleAddCause}
                className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Plus className="h-4 w-4 text-teal-700" />
                  <h2 className="text-lg font-bold text-slate-950">Add New Cause</h2>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Cause Title"
                  value={causeTitle}
                  onChange={(e) => setCauseTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Category"
                    value={causeCategory}
                    onChange={(e) => setCauseCategory(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Goal Amount (INR)"
                    value={causeGoal}
                    onChange={(e) => setCauseGoal(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Image Path (/images/cause-education.jpg)"
                  value={causeImage}
                  onChange={(e) => setCauseImage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Short summary for donors..."
                  value={causeSummary}
                  onChange={(e) => setCauseSummary(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-slate-950 hover:bg-teal-700 text-white text-xs font-bold px-5 py-2.5 transition"
                >
                  Save Cause
                </button>
              </form>

              <form
                onSubmit={handleAddNews}
                className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Newspaper className="h-4 w-4 text-amber-600" />
                  <h2 className="text-lg font-bold text-slate-950">
                    Publish News / Update
                  </h2>
                </div>
                <input
                  type="text"
                  required
                  placeholder="News Headline"
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="date"
                  value={newsDate}
                  onChange={(e) => setNewsDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Write update summary..."
                  value={newsExcerpt}
                  onChange={(e) => setNewsExcerpt(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-5 py-2.5 transition"
                >
                  Publish Update
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleAddAlbum}
                className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <FolderPlus className="h-4 w-4 text-teal-700" />
                  <h2 className="text-lg font-bold text-slate-950">
                    Create Yearly Event Album
                  </h2>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="number"
                    required
                    placeholder="Year (2026)"
                    value={albumYear}
                    onChange={(e) => setAlbumYear(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Activity / Event Name"
                    value={albumTitle}
                    onChange={(e) => setAlbumTitle(e.target.value)}
                    className="col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Cover Image (/images/gallery-1.jpg)"
                  value={albumCover}
                  onChange={(e) => setAlbumCover(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Short album description (optional)"
                  value={albumDesc}
                  onChange={(e) => setAlbumDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold px-5 py-2.5 transition"
                >
                  Create Album
                </button>
              </form>

              <form
                onSubmit={handleBulkUpload}
                className="rounded-3xl border border-teal-200 bg-teal-50/50 p-6 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <ImagePlus className="h-4 w-4 text-teal-700" />
                  <h2 className="text-lg font-bold text-slate-950">
                    Bulk Upload Photos (Multiple)
                  </h2>
                </div>
                <select
                  required
                  value={selectedAlbumId}
                  onChange={(e) => setSelectedAlbumId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Select Event Album</option>
                  {albums.map((alb) => (
                    <option key={alb.id} value={String(alb.id)}>
                      {alb.event_year} — {alb.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Caption Prefix (e.g., Road Safety Drive)"
                  value={bulkCaptionPrefix}
                  onChange={(e) => setBulkCaptionPrefix(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setBulkFiles(Array.from(e.target.files || []))}
                  className="w-full rounded-xl border border-dashed border-teal-500 bg-white px-3 py-3 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-teal-700 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
                />
                {bulkFiles.length > 0 && (
                  <p className="text-xs font-semibold text-teal-800">
                    {bulkFiles.length} photo(s) selected for upload
                  </p>
                )}
                <button
                  type="submit"
                  disabled={uploadingBulk}
                  className="rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-xs font-bold px-5 py-2.5 transition"
                >
                  {uploadingBulk
                    ? "Uploading..."
                    : `Upload ${bulkFiles.length || ""} Photo(s)`}
                </button>
              </form>

              <form
                onSubmit={handleAddPhoto}
                className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <ImagePlus className="h-4 w-4 text-amber-600" />
                  <h2 className="text-lg font-bold text-slate-950">Add Photo by Path</h2>
                </div>
                <select
                  required
                  value={selectedAlbumId}
                  onChange={(e) => setSelectedAlbumId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Select Event Album</option>
                  {albums.map((alb) => (
                    <option key={alb.id} value={String(alb.id)}>
                      {alb.event_year} — {alb.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Image Path (/images/gallery-2.jpg)"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Photo Caption"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-slate-950 hover:bg-teal-700 text-white text-xs font-bold px-5 py-2.5 transition"
                >
                  Add Photo
                </button>
              </form>
            </div>

            <form
              onSubmit={handleSaveSettings}
              className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-teal-700" />
                <h2 className="text-lg font-bold text-slate-950">
                  About Page &amp; SEO Settings (MySQL)
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="SEO Meta Title"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="About Page Headline"
                  value={aboutHeadline}
                  onChange={(e) => setAboutHeadline(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="SEO Meta Description"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="About Page Description"
                value={aboutBody}
                onChange={(e) => setAboutBody(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold px-5 py-2.5 transition"
              >
                Save About &amp; SEO Settings
              </button>
            </form>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-950">
                Manage Causes ({causes.length})
              </h2>
              <div className="divide-y divide-slate-100">
                {causes.map((c) => (
                  <div key={c.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{c.title}</p>
                      <p className="text-xs text-slate-500">
                        {c.category} • Goal: ₹
                        {Number(c.goal_amount || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCause(c.id)}
                      className="rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 p-2 text-red-700"
                      title="Delete Cause"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-950">
                Manage Albums &amp; Photos ({albums.length})
              </h2>
              {albums.length === 0 ? (
                <p className="text-xs text-slate-500">No albums created yet.</p>
              ) : (
                <div className="space-y-4">
                  {albums.map((alb) => (
                    <div
                      key={alb.id}
                      className="rounded-2xl border border-slate-200/80 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-sm font-bold text-slate-950">
                          {alb.event_year} — {alb.title} ({alb.photos?.length || 0} photos)
                        </p>
                        <button
                          type="button"
                          onClick={() => handleDeleteAlbum(alb.id, alb.title)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Album</span>
                        </button>
                      </div>
                      {alb.photos && alb.photos.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {alb.photos.map((p) => (
                            <span
                              key={p.id}
                              className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                            >
                              <span>{p.caption || p.image_url}</span>
                              <button
                                type="button"
                                onClick={() => handleDeletePhoto(p.id)}
                                className="text-red-600 hover:text-red-800 font-bold"
                                title="Delete Photo"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <HeartHandshake className="h-4 w-4 text-teal-700" />
                  <h2 className="text-base font-bold text-slate-950">
                    Recent Initiated Donations
                  </h2>
                </div>
                {donations.length === 0 ? (
                  <p className="text-xs text-slate-500">No donation entries yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {donations.map((d) => (
                      <div key={d.id} className="py-2.5 flex justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">{d.donor_name}</p>
                          <p className="text-slate-500">
                            {d.donor_phone} • {d.frequency}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-teal-800">
                            ₹{Number(d.amount).toLocaleString("en-IN")}
                          </p>
                          <p className="text-slate-400 uppercase">{d.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-amber-600" />
                  <h2 className="text-base font-bold text-slate-950">
                    Recent Inquiries &amp; Volunteers
                  </h2>
                </div>
                {inquiries.length === 0 ? (
                  <p className="text-xs text-slate-500">No inquiries yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {inquiries.map((inq) => (
                      <div key={inq.id} className="py-2.5 space-y-1">
                        <div className="flex justify-between">
                          <span className="font-bold text-slate-900">{inq.full_name}</span>
                          <span className="uppercase font-semibold text-teal-700">
                            {inq.inquiry_type}
                          </span>
                        </div>
                        <p className="text-slate-600">{inq.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}