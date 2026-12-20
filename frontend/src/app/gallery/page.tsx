"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Camera,
  Calendar,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Images,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SafeImage from "@/components/SafeImage";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

interface GalleryPhoto {
  id: string | number;
  src: string;
  caption: string;
  year: number;
  activity: string;
}

interface ActivityAlbum {
  id: string | number;
  activity: string;
  year: number;
  summary: string;
  photos: GalleryPhoto[];
}

const FALLBACK_ALBUMS: ActivityAlbum[] = [
  {
    id: "academy-annual-functions",
    activity: "Academy & Annual Functions",
    year: 2025,
    summary:
      "Student stage performances, prize distribution, exhibitions, and annual gathering highlights.",
    photos: [
      {
        id: "acad-1",
        src: "/images/gallery-academy-1.jpg",
        caption: "Annual Function stage presentation & award distribution",
        year: 2025,
        activity: "Academy & Annual Functions",
      },
      {
        id: "acad-2",
        src: "/images/gallery-academy-2.jpg",
        caption: "Students presenting science & creative models",
        year: 2025,
        activity: "Academy & Annual Functions",
      },
      {
        id: "acad-3",
        src: "/images/gallery-academy-3.jpg",
        caption: "Outdoor sports & group activities with students",
        year: 2025,
        activity: "Academy & Annual Functions",
      },
      {
        id: "acad-4",
        src: "/images/gallery-academy-4.jpg",
        caption: "Cultural performances by young learners",
        year: 2025,
        activity: "Academy & Annual Functions",
      },
    ],
  },
  {
    id: "road-safety-awareness",
    activity: "Road Safety Awareness Program",
    year: 2024,
    summary:
      "Public road safety campaigns, helmet awareness, and traffic responsibility drives in Indore.",
    photos: [
      {
        id: "road-1",
        src: "/images/gallery-road-1.jpg",
        caption: "Road safety awareness banner & volunteer outreach",
        year: 2024,
        activity: "Road Safety Awareness Program",
      },
      {
        id: "road-2",
        src: "/images/gallery-road-2.jpg",
        caption: "Commuter awareness & safety guidance drive",
        year: 2024,
        activity: "Road Safety Awareness Program",
      },
      {
        id: "road-3",
        src: "/images/gallery-road-3.jpg",
        caption: "Community & local administration participation",
        year: 2024,
        activity: "Road Safety Awareness Program",
      },
    ],
  },
  {
    id: "education-classes",
    activity: "Education & Classroom Support",
    year: 2025,
    summary:
      "Regular classroom teaching, learning support, and educational guidance for students.",
    photos: [
      {
        id: "edu-1",
        src: "/images/gallery-edu-1.jpg",
        caption: "Classroom teaching session with students",
        year: 2025,
        activity: "Education & Classroom Support",
      },
      {
        id: "edu-2",
        src: "/images/gallery-edu-2.jpg",
        caption: "Interactive board lesson & student participation",
        year: 2025,
        activity: "Education & Classroom Support",
      },
    ],
  },
  {
    id: "health-medicine-camps",
    activity: "Health Awareness & Medicine Camps",
    year: 2024,
    summary:
      "Medical checkups, health awareness sessions, and essential medicine support for families.",
    photos: [
      {
        id: "health-1",
        src: "/images/gallery-health-1.jpg",
        caption: "Health checkup & medical guidance camp",
        year: 2024,
        activity: "Health Awareness & Medicine Camps",
      },
      {
        id: "health-2",
        src: "/images/gallery-health-2.jpg",
        caption: "Medicine distribution for community members",
        year: 2024,
        activity: "Health Awareness & Medicine Camps",
      },
    ],
  },
  {
    id: "ration-relief-drives",
    activity: "Ration Kit & Relief Work",
    year: 2023,
    summary:
      "Essential food grains, pulses, flour, and relief kits for vulnerable households.",
    photos: [
      {
        id: "relief-1",
        src: "/images/gallery-relief-1.jpg",
        caption: "Ration kit preparation & essential food items",
        year: 2023,
        activity: "Ration Kit & Relief Work",
      },
      {
        id: "relief-2",
        src: "/images/gallery-relief-2.jpg",
        caption: "Relief distribution to families in need",
        year: 2023,
        activity: "Ration Kit & Relief Work",
      },
    ],
  },
];

export default function GalleryPage() {
  const [albums, setAlbums] = useState<ActivityAlbum[]>(FALLBACK_ALBUMS);
  const [selectedActivity, setSelectedActivity] = useState<string>("ALL");
  const [selectedYear, setSelectedYear] = useState<string>("ALL");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;

    fetch(`${API_BASE}/api/gallery`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (
          !mounted ||
          !json?.success ||
          !Array.isArray(json.data) ||
          json.data.length === 0
        ) {
          return;
        }

        const mapped: ActivityAlbum[] = json.data.map((alb: any) => {
          const yr = Number(alb.event_year || 2026);
          const act = String(alb.title || "Event Album");
          const rawPhotos = Array.isArray(alb.photos) ? alb.photos : [];

          return {
            id: alb.id,
            activity: act,
            year: yr,
            summary:
              alb.description ||
              `Event photos and highlights from ${act} (${yr}).`,
            photos: rawPhotos.map((p: any, idx: number) => ({
              id: p.id ?? `${alb.id}-${idx}`,
              src: p.image_url || alb.cover_image_url || "/images/gallery-1.jpg",
              caption: p.caption || `${act} #${idx + 1}`,
              year: yr,
              activity: act,
            })),
          };
        });

        setAlbums(mapped);
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  const years = useMemo(() => {
    const uniqueYears = Array.from(new Set(albums.map((a) => a.year)));
    return uniqueYears.sort((a, b) => b - a);
  }, [albums]);

  const filteredAlbums = useMemo(() => {
    return albums.filter((album) => {
      const matchActivity =
        selectedActivity === "ALL" || album.activity === selectedActivity;
      const matchYear =
        selectedYear === "ALL" || album.year === Number(selectedYear);
      return matchActivity && matchYear;
    });
  }, [albums, selectedActivity, selectedYear]);

  const visiblePhotos = useMemo(() => {
    return filteredAlbums.flatMap((album) => album.photos);
  }, [filteredAlbums]);

  const activePhoto =
    lightboxIndex !== null && visiblePhotos[lightboxIndex]
      ? visiblePhotos[lightboxIndex]
      : null;

  function handlePrev() {
    if (lightboxIndex === null || visiblePhotos.length === 0) return;
    setLightboxIndex(
      (lightboxIndex - 1 + visiblePhotos.length) % visiblePhotos.length
    );
  }

  function handleNext() {
    if (lightboxIndex === null || visiblePhotos.length === 0) return;
    setLightboxIndex((lightboxIndex + 1) % visiblePhotos.length);
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-12 space-y-10">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-bold text-teal-800">
              <Camera className="h-3.5 w-3.5 text-amber-500" />
              <span>Activity-Wise &amp; Year-Wise Archive</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
              Event &amp; Activity Photo Gallery
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Browse photos grouped by each program and filter by activity or year.
              Click any photo to view in full screen.
            </p>
          </div>

          {/* Year Filter */}
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-2xs self-start lg:self-auto">
            <Calendar className="h-4 w-4 text-teal-700 ml-2" />
            <span className="text-xs font-semibold text-slate-500">Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setLightboxIndex(null);
              }}
              className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              <option value="ALL">All Years</option>
              {years.map((yr) => (
                <option key={yr} value={String(yr)}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Activity Filter Pills */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Filter className="h-3.5 w-3.5 text-amber-600" />
            <span>Filter by Activity</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedActivity("ALL");
                setLightboxIndex(null);
              }}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                selectedActivity === "ALL"
                  ? "bg-slate-950 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-teal-500"
              }`}
            >
              All Activities
            </button>

            {albums.map((album) => {
              const active = selectedActivity === album.activity;
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => {
                    setSelectedActivity(album.activity);
                    setLightboxIndex(null);
                  }}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-teal-700 text-white shadow-xs"
                      : "bg-white border border-slate-200 text-slate-700 hover:border-teal-500"
                  }`}
                >
                  {album.activity} ({album.photos.length})
                </button>
              );
            })}
          </div>
        </div>

        {/* Grouped Activity Sections with Multiple Photos */}
        {filteredAlbums.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center space-y-2">
            <p className="text-base font-bold text-slate-900">
              No photos found for the selected filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedActivity("ALL");
                setSelectedYear("ALL");
              }}
              className="mt-2 inline-flex items-center rounded-xl bg-teal-700 text-white text-xs font-bold px-4 py-2"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {filteredAlbums.map((album) => (
              <section
                key={album.id}
                className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-2xs space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold px-2.5 py-0.5">
                        Year {album.year}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 text-teal-800 text-[11px] font-bold px-2.5 py-0.5">
                        <Images className="h-3 w-3" />
                        {album.photos.length} Photos
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 pt-1">
                      {album.activity}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {album.summary}
                    </p>
                  </div>
                </div>

                {/* Activity Photos Grid */}
                {album.photos.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No photos uploaded in this album yet. Upload from Admin Panel.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                    {album.photos.map((photo) => {
                      const globalIdx = visiblePhotos.findIndex(
                        (p) => p.id === photo.id
                      );
                      return (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setLightboxIndex(globalIdx)}
                          className="group text-left rounded-2xl border border-slate-200/80 bg-slate-50/60 overflow-hidden hover:border-teal-600 hover:shadow-md transition"
                        >
                          <div className="overflow-hidden">
                            <SafeImage
                              src={photo.src}
                              alt={photo.caption}
                              label={photo.caption}
                              className="h-44 w-full object-cover group-hover:scale-105 transition duration-300"
                            />
                          </div>
                          <div className="p-3.5 bg-white">
                            <p className="text-xs font-semibold text-slate-800 line-clamp-2">
                              {photo.caption}
                            </p>
                            <p className="text-[11px] text-teal-700 font-semibold mt-1">
                              Click to preview →
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </main>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative max-w-4xl w-full rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 text-white">
              <div>
                <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  {activePhoto.activity} • {activePhoto.year}
                </p>
                <p className="text-sm font-semibold text-slate-100 mt-0.5">
                  {activePhoto.caption}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close Preview"
                className="rounded-xl bg-slate-800 hover:bg-slate-700 p-2 text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center min-h-72 max-h-[72vh]">
              <SafeImage
                src={activePhoto.src}
                alt={activePhoto.caption}
                label={activePhoto.caption}
                className="max-h-[70vh] w-auto object-contain"
              />

              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous Photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/75 hover:bg-slate-900 text-white p-2.5 border border-white/15 transition"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next Photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/75 hover:bg-slate-900 text-white p-2.5 border border-white/15 transition"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-3 bg-slate-950 text-[11px] text-slate-400 flex justify-between">
              <span>Buniyad Educational Society, Indore</span>
              <span>
                Photo {lightboxIndex + 1} of {visiblePhotos.length}
              </span>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}