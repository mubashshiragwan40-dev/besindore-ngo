import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const SITE_TITLE =
  "Buniyad Educational Society | Serving Humanity Since 2011 — Indore";
const SITE_DESCRIPTION =
  "Buniyad Educational Society (Indore, MP) empowers underprivileged communities through child education, health awareness & medicine camps, elderly welfare, road safety, and relief work.";

export const metadata: Metadata = {
  metadataBase: new URL("https://besindore.org"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    icon: [
      { url: "/images/favicon.png", type: "image/png" },
    ],
    shortcut: "/images/favicon.png",
    apple: "/images/favicon.png",
  },
  keywords: [
    "Buniyad Educational Society",
    "NGO in Indore",
    "Education NGO India",
    "Khajrana Indore NGO",
    "Health Camp NGO",
    "Donate Education India",
  ],
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "https://besindore.org",
    siteName: "Buniyad Educational Society",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${playfair.variable} scroll-smooth`}
    >
      <body className="font-sans antialiased bg-slate-50 text-slate-900 overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}