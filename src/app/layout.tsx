import type { Metadata } from "next";
import { Overpass } from "next/font/google";
import "./globals.css";

// Drawn from highway signs, to go with the map.
const overpass = Overpass({ variable: "--font-overpass", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Task Agent, built with LangGraph",
  description: "An AI task assistant that shows each step of its LangGraph graph while it works.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${overpass.variable} antialiased`}>
      {/* Some browser extensions add attributes to <body> before React starts. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
