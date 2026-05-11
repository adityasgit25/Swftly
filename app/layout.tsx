import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Swftly - Turn ideas into swipe-worthy carousels.",
  description:
    "Create beautiful AI-powered carousels for Instagram and LinkedIn. Generate, edit, and export swipe-worthy content in seconds.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/icon.svg"
  },
  keywords: [
    "AI carousel generator",
    "Instagram carousel maker",
    "LinkedIn carousel creator",
    "AI content design",
    "carousel storytelling",
    "creator tools",
    "swipe-worthy carousels"
  ],
  openGraph: {
    title: "Swftly",
    description: "Turn ideas into swipe-worthy carousels.",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Swftly",
    description: "Turn ideas into swipe-worthy carousels."
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
