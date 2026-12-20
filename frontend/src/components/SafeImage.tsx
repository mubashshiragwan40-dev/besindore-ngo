"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  label?: string;
}

export default function SafeImage({
  src,
  alt,
  className = "h-48 w-full object-cover",
  label = "Buniyad Field Visual",
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-linear-to-br from-slate-100 via-teal-50/50 to-amber-50/40 border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-500 p-4 text-center`}
      >
        <ImageIcon className="h-6 w-6 text-teal-600 mb-1.5" />
        <p className="text-xs font-semibold text-slate-700">{label}</p>
        <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-full">
          {src}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}