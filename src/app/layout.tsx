import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { profile } from "@/lib/profile";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: `${profile.name} | Wall`,
  description: `Write on ${profile.name}'s wall. A Facebook-style wall built with Next.js and Supabase.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
