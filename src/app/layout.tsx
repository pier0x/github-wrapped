import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GitHub Wrapped",
  description: "Your GitHub year in review - Spotify Wrapped style. See your coding stats, top languages, and activity patterns.",
  keywords: ["github", "wrapped", "stats", "developer", "coding", "year in review"],
  authors: [{ name: "GitHub Wrapped" }],
  openGraph: {
    title: "GitHub Wrapped",
    description: "Your GitHub year in review - Spotify Wrapped style",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GitHub Wrapped",
    description: "Your GitHub year in review - Spotify Wrapped style",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
