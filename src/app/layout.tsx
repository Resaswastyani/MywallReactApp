import type { Metadata } from "next";
import { profile } from "@/lib/profile";
import "./globals.css";

export const metadata: Metadata = {
  title: `${profile.name} | Wall`,
  description: `Write on ${profile.name}'s wall. A 2008 Facebook-style wall built with Next.js and Supabase.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
